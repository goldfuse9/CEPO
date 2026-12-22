const ODESILATEL = { address: 'web@cepocampus.cz', name: 'Web CEPO Campus' };
const MAX_ZPRAVA = 3000;

const odpoved = (status, data) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const chyba = (status, text) => odpoved(status, { ok: false, chyba: text });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    return chyba(403, 'Požadavek z jiné stránky.');
  }

  let data;
  try {
    data = await request.formData();
  } catch {
    return chyba(400, 'Neplatný formulář.');
  }
  const pole = (nazev) => {
    const hodnota = data.get(nazev);
    return typeof hodnota === 'string' ? hodnota.trim() : '';
  };

  // Skryté pole vyplní jen roboti. Odpovíme jako při úspěchu, ale nic neposíláme.
  if (pole('web')) return odpoved(200, { ok: true });

  const email = pole('email');
  const zprava = pole('zprava');
  const oblast = pole('oblast').replace(/\s+/g, ' ').slice(0, 80);
  if (email.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) {
    return chyba(400, 'Zkontrolujte prosím svůj e-mail.');
  }
  if (!zprava) return chyba(400, 'Napište prosím zprávu.');
  // Prohlížeč posílá konce řádků jako CRLF, ale maxlength je počítá jako jeden znak.
  if (zprava.replace(/\r\n/g, '\n').length > MAX_ZPRAVA) {
    return chyba(400, 'Zpráva je příliš dlouhá.');
  }

  if (!env.KONTAKT_EMAIL || !env.CF_ACCOUNT_ID || !env.CF_EMAIL_TOKEN) {
    console.error('Kontaktní formulář není nastavený: chybí proměnné v Cloudflare.');
    return chyba(503, 'Odesílání zatím není dostupné.');
  }

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID.trim()}/email/sending/send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CF_EMAIL_TOKEN.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: ODESILATEL,
          to: env.KONTAKT_EMAIL.trim(),
          reply_to: email,
          subject: oblast ? `Zpráva z webu: ${oblast}` : 'Zpráva z webu CEPO Campus',
          text: `Od: ${email}\n${oblast ? `Oblast: ${oblast}\n` : ''}\n${zprava}\n`,
        }),
      },
    );
    const vysledek = await res.json().catch(() => null);
    const prijato = [...(vysledek?.result?.delivered ?? []), ...(vysledek?.result?.queued ?? [])];
    if (!res.ok || !vysledek?.success || !prijato.length) {
      // Jen kódy chyb, aby se do logu nedostala adresa ani obsah zprávy.
      console.error('E-mail se nepodařilo odeslat.', res.status, (vysledek?.errors ?? []).map((e) => e.code));
      return chyba(502, 'Zprávu se nepodařilo odeslat.');
    }
  } catch (e) {
    console.error('E-mail se nepodařilo odeslat.', e?.name);
    return chyba(502, 'Zprávu se nepodařilo odeslat.');
  }
  return odpoved(200, { ok: true });
}
