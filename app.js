'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js');

/* menu */
const nav = $('#nav'), menu = $('.menu');
const setMenu = open => {
  nav.hidden = !open;
  root.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Zavřít navigaci' : 'Otevřít navigaci');
};
menu.addEventListener('click', () => setMenu(nav.hidden));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) { setMenu(false); menu.focus(); } });
document.addEventListener('click', e => { if (!nav.hidden && !$('.header').contains(e.target)) setMenu(false); });

/* tečky kapitol a menu, které při čtení dolů ustoupí */
const chapters = $$('.chapter'), dots = $('.chapter-nav');
chapters.forEach(s => {
  const a = document.createElement('a');
  a.href = '#' + s.id;
  a.setAttribute('aria-label', $('h1,h2', s).innerHTML.replace(/<br>/g, ' '));
  dots.append(a);
});
let active = null;
if ('IntersectionObserver' in window) {
  const middle = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    if (active) active.removeAttribute('aria-current');
    active = $(`a[href="#${e.target.id}"]`, dots);
    active.setAttribute('aria-current', 'true');
  }), { rootMargin: '-50% 0px -50% 0px' });
  chapters.forEach(s => middle.observe(s));
}
let last = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - last) < 6) return;
  root.classList.toggle('away', y > last && y > 120 && nav.hidden);
  last = y;
}, { passive: true });
menu.addEventListener('focus', () => root.classList.remove('away'));

/* postupné objevení kapitol */
if (!reduce && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px 15% 0px' });
  $$('.reveal').forEach(e => seen.observe(e));
} else $$('.reveal').forEach(e => e.classList.add('visible'));

/* čísla: témata jsou celá v HTML, skript je jen přepíná */
const data = $('#data'), tabs = $$('[data-stat]'), pause = $('#pause-stat');
let index = 0, paused = reduce, onscreen = false, cycle = 0, run = 0;
function countUp(panel) {
  if (reduce) return;
  const id = ++run, t0 = performance.now();
  const nums = $$('.count', panel).map(el => {
    el.dataset.v ??= el.textContent;
    return [el, parseFloat(el.dataset.v.replace(',', '.')), el.dataset.v.includes(',') ? 1 : 0];
  });
  (function frame(now) {
    const t = id === run ? Math.min(1, Math.max(0, now - t0) / 1050) : 1, k = 1 - (1 - t) ** 3;
    nums.forEach(([el, v, d]) => { el.textContent = t < 1 ? (v * k).toFixed(d).replace('.', ',') : el.dataset.v; });
    if (t < 1) requestAnimationFrame(frame);
  })(t0);
}
function showStat(i, user) {
  index = (i + tabs.length) % tabs.length;
  tabs.forEach((t, n) => {
    t.setAttribute('aria-pressed', n === index);
    $('#stat-' + t.dataset.stat).classList.toggle('on', n === index);
  });
  countUp($('.stat.on'));
  if (user) { paused = true; syncPause(); }
}
function syncPause() {
  pause.setAttribute('aria-label', paused ? 'Spustit střídání statistik' : 'Pozastavit střídání statistik');
  pause.textContent = paused ? '▶' : 'Ⅱ';
  clearInterval(cycle);
  if (!paused && onscreen) cycle = setInterval(() => {
    if (!document.hidden && !data.matches(':hover') && !data.contains(document.activeElement)) showStat(index + 1);
  }, 12000);
}
tabs.forEach((t, n) => t.addEventListener('click', () => showStat(n, true)));
$('#prev-stat').addEventListener('click', () => showStat(index - 1, true));
$('#next-stat').addEventListener('click', () => showStat(index + 1, true));
pause.addEventListener('click', () => { paused = !paused; syncPause(); });
if ('IntersectionObserver' in window) {
  let first = true;
  new IntersectionObserver(([e]) => {
    onscreen = e.isIntersecting;
    if (onscreen && first) { first = false; countUp($('.stat.on')); }
    syncPause();
  }, { threshold: .35 }).observe(data);
} else syncPause();
/* na telefonu jde čísly listovat prstem */
let x0 = 0, y0 = 0;
const metrics = $('#metrics');
metrics.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
metrics.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dx) > 45 && Math.abs(dx) > 2 * Math.abs(dy)) showStat(index + (dx < 0 ? 1 : -1), true);
}, { passive: true });

/* mapa okresů */
const maps = $$('[data-map]'), districts = $$('.cz path'), okres = $('.okres');
const levels = ['nižší počet řešených případů', 'střední počet řešených případů', 'vyšší počet řešených případů', 'vysoký počet řešených případů', 'nejvíc řešených případů'];
let kind = 'zs', selected = null;
if (matchMedia('(hover: hover)').matches) $('.tap').textContent = 'Najeďte na okres a uvidíte jeho název.';
function describe(p) {
  if (selected) selected.classList.remove('sel');
  selected = p;
  p.classList.add('sel');
  p.parentNode.append(p);
  const name = document.createElement('strong');
  name.textContent = $('title', p).textContent;
  okres.replaceChildren(name, ': ' + levels[p.dataset[kind]]);
}
const pick = e => { const p = e.target.closest('path'); if (p && p !== selected) describe(p); };
$('.cz').addEventListener('click', pick);
$('.cz').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') pick(e); });
maps.forEach(b => b.addEventListener('click', () => {
  kind = b.dataset.map;
  maps.forEach(o => o.setAttribute('aria-pressed', o === b));
  districts.forEach(p => p.setAttribute('class', 'm' + p.dataset[kind]));
  if (selected) describe(selected);
}));

/* filmy */
const cinema = $('.cinema'), video = $('video', cinema);
$$('[data-film]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.film;
  video.src = f + '.mp4';
  video.poster = 'film-' + f + '.jpg';
  $('track', video).src = f + '.vtt';
  cinema.showModal();
  video.play().catch(() => {});
}));
$('button', cinema).addEventListener('click', () => cinema.close());
cinema.addEventListener('click', e => { if (e.target === cinema) cinema.close(); });
cinema.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
