import '@fontsource-variable/big-shoulders-display';
import '@fontsource-variable/literata/opsz.css';
import '@fontsource-variable/literata/opsz-italic.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STEPS, STATUS, REL, PLACE_NAMES, territories, statusAt, nameAt } from './data/atlas.js';
import { actors, links } from './data/content.js';
import { images } from './data/images.js';
import { EVENTS, VPLACES, VNAMES, epochAt } from './data/voyage.js';
import { citeNums, esc } from './cite.js';
import { initNetwork } from './network.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedMQ.matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const press = (group, btn) => $$('button', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
const LANE = { welt: 'Weltpolitik', kongo: 'Kongo', angola: 'Angola' };
document.documentElement.classList.add('js');

// ---------- Navigation ----------
{
  const prog = $('#prog');
  const onScroll = () => { const h = document.documentElement; prog.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; document.body.classList.toggle('scrolled', h.scrollTop > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const navLinks = $$('.toc a'), secs = navLinks.map(a => $(a.getAttribute('href')));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && io.observe(s));
  const btn = $('.menu-btn'), toc = $('#toc');
  const setMenu = open => { btn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('menu-open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  toc.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
}

// ---------- Ereignisliste (Textfassung der Zeitreise) ----------
{
  const tl = $('#tl');
  tl?.addEventListener('click', e => {
    const b = e.target.closest('.tl-dot'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    $$('.tl-dot', tl).forEach(x => { x.setAttribute('aria-expanded', 'false'); $('#' + x.getAttribute('aria-controls')).hidden = true; });
    if (open) { b.setAttribute('aria-expanded', 'true'); $('#' + b.getAttribute('aria-controls')).hidden = false; }
  });
}

// ---------- Vergleich ----------
{
  const f = $('.cmp-filter');
  f.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; press(f, b);
    $$('.cmp-row:not(.cmp-h)').forEach(r => r.classList.toggle('off', b.dataset.f !== 'alle' && !r.classList.contains(b.dataset.f)));
  });
}

// ---------- Quellenarchiv ----------
{
  const f = $('.arch-filter');
  f.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; press(f, b);
    $$('.arch-cat').forEach(s => (s.hidden = b.dataset.c !== '0' && s.dataset.c !== b.dataset.c));
  });
  addEventListener('hashchange', () => { if (location.hash.startsWith('#q-')) { press(f, $('button', f)); $$('.arch-cat').forEach(s => (s.hidden = false)); } });
}

// ---------- Akteursnetz ----------
initNetwork({ el: $('#net'), panel: $('#net-panel'), legend: $('#net-legend'), filter: $('.net-filter'), actors, links, REL });

// ---------- Bildbetrachter ----------
const lb = document.createElement('dialog');
lb.className = 'lightbox';
lb.innerHTML = '<button type="button" class="lb-x" aria-label="Schließen">Schließen</button><figure><img alt=""><figcaption></figcaption></figure>';
document.body.appendChild(lb);
lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lb-x')) lb.close(); });
function openImage(src, alt, capHTML) {
  $('img', lb).src = src; $('img', lb).alt = alt; $('figcaption', lb).innerHTML = capHTML;
  lb.showModal();
  if (!reduced()) gsap.fromTo($('figure', lb), { scale: 0.86, opacity: 0, rotationX: 8, transformPerspective: 1200 }, { scale: 1, opacity: 1, rotationX: 0, duration: 0.55, ease: 'power3.out' });
}
$$('.fig img').forEach(img => {
  img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Foto vergrößern: ' + img.alt);
  const go = () => openImage(img.currentSrc || img.src, img.alt, img.closest('figure').querySelector('figcaption')?.innerHTML || '');
  img.addEventListener('click', go);
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

// ---------- Neigung bei Mauszeiger: Elemente heben sich ----------
function tilt(el, max = 6) {
  if (!finePointer.matches) return;
  el.classList.add('tilt');
  el.addEventListener('pointermove', e => {
    if (reduced()) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', (x * max).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * max).toFixed(2) + 'deg');
    el.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%'); el.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
  });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
}
$$('.fig, .mv, .source, .steps li, .teaser, .q, .box.thesis').forEach(el => tilt(el, el.matches('.fig, .teaser') ? 7 : 3.5));

// ---------- Auftritte beim Scrollen ----------
function reveals() {
  if (reduced()) return;
  gsap.from('.hero .kicker, .hero h1 .l, .hero .sub, .hero .question, .hero .hero-cta', { y: 40, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: 0.09, delay: 0.1 });
  $$('.ch-head').forEach(h => {
    gsap.from(h.querySelectorAll('.ch-no, h2, .ch-lede'), { y: 50, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 82%' } });
    const n = h.querySelector('.ch-num');
    if (n) gsap.fromTo(n, { yPercent: 18 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.band-img').forEach(img => gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.fig, .source, .mv, .steps li, .box, .q, .verdict, .teaser, .cmp-row').forEach(el => gsap.from(el, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
}
reveals();

// =====================================================================
// Zeitreise: Zeitstrahl steuert den Globus
// =====================================================================
const stage = $('#stage'), card = $('#ev-card'), track = $('#rail-track'), cursorEl = $('#rail-cursor'), yearEl = $('#stage-year');
const stepsEl = $('#atlas-steps'), panel = $('#atlas-panel'), statusEl = $('#atlas-status');
const T0 = 1945, T1 = 1992;
const num = t => +t.slice(0, 4) + (+t.slice(5, 7) - 1) / 12;
const pct = t => ((num(t) - T0) / (T1 - T0)) * 100;
const fromPct = p => { const v = T0 + Math.max(0, Math.min(0.9999, p)) * (T1 - T0); const y = Math.floor(v), m = Math.floor((v - y) * 12) + 1; return `${y}-${String(m).padStart(2, '0')}`; };
const atlasOn = () => globe && globe.mode === 'atlas';
let date = EVENTS[0].when, sel = 0, epoch = -1, globe = null, pinList = [], drawn = '';

// Zeitstrahl aufbauen
$('.rail-years', track).innerHTML = Array.from({ length: 10 }, (_, k) => 1945 + k * 5).map(y => `<span style="left:${pct(y + '-01')}%">${y}</span>`).join('');
EVENTS.forEach((e, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'mk ' + e.k; b.dataset.i = i; b.tabIndex = i === 0 ? 0 : -1;
  b.style.left = pct(e.when) + '%';
  b.setAttribute('aria-label', `${e.d}: ${e.t}`);
  b.innerHTML = `<span class="mk-tip"><b>${esc(e.d)}</b>${esc(e.t)}</span>`;
  $(`.lane[data-k="${e.k}"]`, track).appendChild(b);
});
const marks = $$('.mk', track).sort((a, b) => a.dataset.i - b.dataset.i);
// Dicht beieinanderliegende Ereignisse auseinanderziehen, damit jede Marke antippbar bleibt.
// Der weiße Zeiger zeigt weiterhin das genaue Datum.
function spreadMarks() {
  const g = (20 / Math.max(600, track.clientWidth)) * 100;
  for (const lane of $$('.lane', track)) {
    const ms = $$('.mk', lane).map(m => ({ m, t: pct(EVENTS[+m.dataset.i].when) })).sort((a, b) => a.t - b.t);
    // Gruppen bilden und so lange zusammenlegen, bis sich keine Marken mehr überlappen
    let cl = ms.map(x => ({ items: [x] }));
    const place = c => { const mid = c.items.reduce((s, x) => s + x.t, 0) / c.items.length, n = c.items.length; c.a = mid - (n - 1) * g / 2; c.b = c.a + (n - 1) * g; };
    cl.forEach(place);
    for (let merged = true; merged;) {
      merged = false;
      for (let k = 0; k < cl.length - 1; k++) {
        if (cl[k].b + g > cl[k + 1].a + 1e-6) { cl[k].items.push(...cl[k + 1].items); cl.splice(k + 1, 1); place(cl[k]); merged = true; break; }
      }
    }
    cl.forEach(c => c.items.forEach((x, k) => (x.m.style.left = Math.max(0, Math.min(100, c.a + k * g)).toFixed(3) + '%')));
  }
}
spreadMarks();
new ResizeObserver(spreadMarks).observe(track);

// Zeitabschnitte und Legende
stepsEl.innerHTML = STEPS.map((s, i) => `<button type="button" role="tab" id="st-${s.id}" aria-selected="false" tabindex="-1" data-i="${i}"><b>${esc(s.label)}</b><span>${esc(s.title)}</span></button>`).join('');
$('#atlas-legend').innerHTML =
  `<div><p class="lab">Status der Gebiete</p><ul>${Object.entries(STATUS).map(([, v]) => `<li><i style="background:${v.c}"></i>${esc(v.l)}</li>`).join('')}<li><i class="hatch"></i>Abgespaltenes Gebiet (Katanga 1960–1963)</li><li><i class="ring"></i>Fallbeispiele Kongo und Angola</li></ul></div>` +
  `<div><p class="lab">Beziehungen</p><ul class="rel">${Object.entries(REL).map(([k, v]) => `<li class="${k}"><svg viewBox="0 0 60 10" aria-hidden="true"><line x1="2" y1="5" x2="58" y2="5"/></svg>${esc(v.l)}</li>`).join('')}</ul><p class="lab">Markierungen</p><ul><li><i class="pin sel"></i>Ausgewähltes Ereignis</li><li><i class="pin"></i>Schauplatz im Zeitabschnitt</li><li><i class="pin cap"></i>Hauptstadt der eingreifenden Macht</li></ul></div>`;

function fillAt(f, t) {
  if (!f.properties.af) return null;
  const st = statusAt(f.id, t);
  return st ? STATUS[st].c : '#3a4246';
}
const katanga = t => (t >= '1960-07' && t < '1963-01' ? { Katanga: 'sec' } : {});

// Jahreszahl im Hintergrund
const yearObj = { v: 1945 };
function showYear(y) {
  if (reduced()) { yearEl.textContent = y; return; }
  gsap.to(yearObj, { v: y, duration: 0.9, ease: 'power2.out', overwrite: true, onUpdate: () => (yearEl.textContent = Math.round(yearObj.v)) });
}

function setDate(t) {
  date = t;
  cursorEl.style.left = pct(t) + '%';
  showYear(+t.slice(0, 4));
  const ep = epochAt(t);
  if (ep !== epoch) { epoch = ep; renderEpoch(); }
  if (atlasOn() && drawn !== t) {
    drawn = t;
    globe.draw({ fill: f => fillAt(f, t), regions: katanga(t), highlight: ['180', '024'] });
  }
  updateLabels();
}

function updateLabels() {
  if (!atlasOn()) return;
  const e = EVENTS[sel];
  globe.setLabels([
    { t: nameAt('180', date), ll: [23.5, -2.5], cls: 'case' },
    { t: nameAt('024', date), ll: [17.5, -12.5], cls: 'case' },
    { t: VNAMES[e.at] || e.at, ll: e.ll, cls: 'here' },
    ...pinList.filter(p => p.kind === 'capital').map(p => ({ t: p.ti, ll: p.ll, cls: 'cap' })),
  ]);
}

function epochRelVisible() { return date >= STEPS[1].t ? STEPS[epoch].rel : []; }

function renderEpoch() {
  const s = STEPS[epoch];
  $$('[role=tab]', stepsEl).forEach((b, j) => { b.setAttribute('aria-selected', String(j === epoch)); b.tabIndex = j === epoch ? 0 : -1; });
  const until = STEPS[epoch + 1]?.label;
  panel.innerHTML = `<p class="when">${esc(s.label)}${until ? ` <small>bis ${esc(until)}</small>` : ''}</p><h3>${esc(s.title)}</h3><p>${esc(s.text)}${citeNums(s.src)}</p>
    <h4>Schauplätze</h4><ol class="ev">${s.events.map((e, j) => `<li><button type="button" data-p="${j}"><b>${esc(e.ti)}</b><span>${esc(e.d)}</span></button><p hidden>${esc(e.tx)}${citeNums(e.src)}</p></li>`).join('')}</ol>
    ${s.rel.length ? `<h4>Eingreifende Mächte (Stand ${esc(s.label)})</h4><ul class="rels">${s.rel.map(r => `<li class="${r.k}"><span class="k">${esc(REL[r.k].l)}</span>${esc(r.l)}${citeNums(r.src)}</li>`).join('')}</ul>` : '<p class="note">Noch keine Intervention: Die Kolonialmächte kontrollieren die Gebiete selbst.</p>'}
    <div id="terr" class="terr" hidden></div>`;
  if (atlasOn()) { globe.setArcs(epochRelVisible(), VPLACES); setPins(); }
}

function setPins() {
  const s = STEPS[epoch], e = EVENTS[sel];
  pinList = [
    { ...e, ti: e.t, kind: 'current' },
    ...s.events.filter(x => x.at !== e.at).map(x => ({ ...x, ll: VPLACES[x.at], kind: 'event' })),
    ...[...new Set(epochRelVisible().map(r => r.from))].filter(k => PLACE_NAMES[k]).map(k => ({ at: k, ll: VPLACES[k], kind: 'capital', ti: PLACE_NAMES[k] })),
  ];
  globe.setPins(pinList);
  globe.selectPin(0);
  updateLabels();
}

function renderCard(e, dir) {
  const img = e.img && images[e.img];
  const place = VNAMES[e.at] || '';
  card.innerHTML = `<div class="ev-inner">
    <div class="ev-media${img ? '' : ' ev-type'}">${img
      ? `<button type="button" class="ev-zoom" aria-label="Foto vergrößern: ${esc(img.alt)}"><img src="img/${img.f}" alt="${esc(img.alt)}"></button><p class="ev-credit">${esc(img.cap)} Foto: ${esc(img.by)} · ${esc(img.lic)} · <a href="#bild-${e.img}">Nachweis</a></p>`
      : `<span class="ev-yr" aria-hidden="true">${e.when.slice(0, 4)}</span><span class="ev-pl">${esc(place)}</span>`}</div>
    <div class="ev-body">
     <p class="ev-meta"><time>${esc(e.d)}</time><span class="ev-k ${e.k}">${LANE[e.k]}</span></p>
     <h3>${esc(e.t)}</h3>
     <p class="ev-place">${esc(place)}</p>
     <p class="ev-x">${esc(e.x)}${citeNums(e.src)}</p>
     <div class="ev-nav"><button type="button" data-go="-1" ${e.i === 0 ? 'disabled' : ''}>Früher</button><span>${e.i + 1} / ${EVENTS.length}</span><button type="button" data-go="1" ${e.i === EVENTS.length - 1 ? 'disabled' : ''}>Später</button></div>
    </div></div>`;
  const z = $('.ev-zoom', card);
  if (z) z.addEventListener('click', () => openImage($('img', z).src, img.alt, `${esc(img.cap)}<span class="credit">Foto: ${esc(img.by)} · ${esc(img.lic)}</span>`));
  tilt($('.ev-inner', card), 5);
  if (!reduced()) {
    gsap.fromTo($('.ev-inner', card), { opacity: 0, rotationY: dir * -22, x: dir * 50, z: -160, transformPerspective: 1100 }, { opacity: 1, rotationY: 0, x: 0, z: 0, duration: 0.8, ease: 'power3.out' });
    if ($('.ev-media img', card)) gsap.fromTo($('.ev-media img', card), { scale: 1.18 }, { scale: 1.02, duration: 7, ease: 'none' });
  }
}

function selectEvent(i, { focus = false, user = true } = {}) {
  i = Math.max(0, Math.min(EVENTS.length - 1, i));
  const dir = i >= sel ? 1 : -1;
  if (user) stopPlay();
  sel = i;
  const e = EVENTS[i];
  marks.forEach((m, j) => { m.classList.toggle('on', j === i); m.setAttribute('aria-pressed', String(j === i)); m.tabIndex = j === i ? 0 : -1; });
  if (focus) marks[i].focus();
  // Markierung im sichtbaren Bereich des Zeitstrahls halten (Smartphone)
  const rail = $('#rail'); if (getComputedStyle(rail).overflowX === 'auto' && rail.scrollWidth > rail.clientWidth) { const x = rail.scrollLeft + marks[i].getBoundingClientRect().left - rail.getBoundingClientRect().left - rail.clientWidth / 2; rail.scrollTo({ left: x, behavior: reduced() ? 'auto' : 'smooth' }); }
  setDate(e.when);
  renderCard(e, dir);
  statusEl.textContent = `${e.d}: ${e.t}, ${VNAMES[e.at] || ''}`;
  if (atlasOn()) {
    setPins();
    const inAfrica = e.ll[0] > -20 && e.ll[0] < 55 && e.ll[1] > -36 && e.ll[1] < 38;
    globe.view(e.ll[0], e.ll[1] - (inAfrica ? 3 : 0), inAfrica ? 2.55 : 3.6);
  }
}

// Bedienung des Zeitstrahls
track.addEventListener('click', e => { const m = e.target.closest('.mk'); if (m) selectEvent(+m.dataset.i); });
track.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1, Home: -999, End: 999 }[e.key];
  if (d == null) return; e.preventDefault();
  selectEvent(Math.abs(d) === 999 ? (d < 0 ? 0 : EVENTS.length - 1) : sel + d, { focus: true });
});
// Ziehen über den Zeitstrahl: Karte folgt dem Datum, beim Loslassen rastet das nächste Ereignis ein
{
  let drag = null, raf = 0, pending = null;
  const at = x => { const r = track.getBoundingClientRect(); return fromPct((x - r.left) / r.width); };
  const flush = () => { raf = 0; if (pending) setDate(pending); };
  track.addEventListener('pointerdown', e => {
    if (e.target.closest('.mk') || e.button !== 0) return;
    drag = { x: e.clientX, moved: false }; track.setPointerCapture(e.pointerId); stopPlay();
  });
  track.addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) > 4) drag.moved = true;
    if (!drag.moved) return;
    pending = at(e.clientX); stage.classList.add('scrubbing'); if (!raf) raf = requestAnimationFrame(flush);
  });
  const end = e => {
    if (!drag) return;
    const t = at(e.clientX); drag = null; stage.classList.remove('scrubbing');
    let best = 0; EVENTS.forEach((ev, j) => { if (Math.abs(num(ev.when) - num(t)) < Math.abs(num(EVENTS[best].when) - num(t))) best = j; });
    selectEvent(best);
  };
  track.addEventListener('pointerup', end); track.addEventListener('pointercancel', () => { drag = null; stage.classList.remove('scrubbing'); });
}
card.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) selectEvent(sel + +b.dataset.go); });

// Abspielen
let playT = 0;
const playBtn = $('#play');
function stopPlay() { if (!playT) return; clearInterval(playT); playT = 0; playBtn.setAttribute('aria-pressed', 'false'); $('span', playBtn).textContent = 'Abspielen'; }
playBtn.addEventListener('click', () => {
  if (playT) return stopPlay();
  if (sel >= EVENTS.length - 1) selectEvent(0, { user: false });
  playBtn.setAttribute('aria-pressed', 'true'); $('span', playBtn).textContent = 'Anhalten';
  playT = setInterval(() => { if (sel >= EVENTS.length - 1) return stopPlay(); selectEvent(sel + 1, { user: false }); }, 6500);
});

// Zeitabschnitte
function nearestEvent(t) { let best = 0; EVENTS.forEach((ev, j) => { if (Math.abs(num(ev.when) - num(t)) < Math.abs(num(EVENTS[best].when) - num(t))) best = j; }); return best; }
stepsEl.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) selectEvent(nearestEvent(STEPS[+b.dataset.i].t)); });
stepsEl.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return; e.preventDefault();
  const j = (epoch + d + STEPS.length) % STEPS.length;
  selectEvent(nearestEvent(STEPS[j].t)); $$('[role=tab]', stepsEl)[epoch].focus();
});
function openPlace(j) {
  $$('.ev li', panel).forEach((li, k) => { $('p', li).hidden = k !== j; $('button', li).classList.toggle('on', k === j); });
  const x = STEPS[epoch].events[j]; if (!x) return;
  const k = pinList.findIndex(p => p.kind === 'event' && p.at === x.at);
  if (atlasOn()) globe.selectPin(k >= 0 ? k : 0);
  if (atlasOn()) { globe.view(VPLACES[x.at][0], VPLACES[x.at][1] - 2, 2.6); }
  statusEl.textContent = `${x.ti}, ${x.d}`;
}
panel.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) openPlace(+b.dataset.p); });
function showTerritory(id, region) {
  const box = $('#terr', panel); if (!box) return;
  const t = territories[id];
  if (!t) { box.hidden = true; return; }
  const st = statusAt(id, date), y = date.slice(0, 4);
  const sec = region === 'Katanga' && katanga(date).Katanga;
  box.hidden = false;
  box.innerHTML = `<p class="lab">Ausgewähltes Gebiet · ${y}</p><p><b>${esc(nameAt(id, date))}</b>${sec ? ' – Provinz Katanga, abgespalten unter Moïse Tshombe' : ''}</p><p>${esc(STATUS[st].l)}${t.ind < '9999' && t.ind > '1800' ? ` · unabhängig seit ${esc(t.ind.slice(0, 4))}` : ''}</p>${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}<p class="note">Status vereinfacht${citeNums(['cia1962', 'ne'])}</p>`;
  statusEl.textContent = `${nameAt(id, date)} ${y}: ${STATUS[st].l}`;
}

selectEvent(0, { user: false });

// ---------- 3D: erst laden, wenn gebraucht ----------
const heroEl = $('#hero-globe'), atlasEl = $('#atlas-globe');
function webglOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
const wide = () => innerWidth > 900;

async function boot() {
  if (!webglOk()) {
    heroEl.classList.add('no3d'); atlasEl.classList.add('no3d'); stage.classList.add('no3d');
    atlasEl.innerHTML = '<p class="fallback">Dieses Gerät kann den 3D-Globus nicht darstellen. Die Ereignisse stehen auf der Karte daneben und in der Liste darunter.</p>';
    return;
  }
  atlasEl.classList.add('loading'); heroEl.classList.add('loading');
  try {
    const [{ Globe }, geo] = await Promise.all([import('./atlas/globe.js'), import('./data/geo.json').then(m => m.default)]);
    globe = new Globe({ geo, reduced: reduced() });
    reducedMQ.addEventListener('change', e => { globe.reduced = e.matches; globe.spin = e.matches ? 0 : (mode === 'hero' ? 5 : 0); });
    atlasEl.classList.remove('loading'); heroEl.classList.remove('loading');

    const heroRel = []; const seen = new Set();
    for (const s of STEPS) for (const r of s.rel) { const k = r.from + r.to + r.k; if (!seen.has(k)) { seen.add(k); heroRel.push(r); } }
    const heroMode = () => {
      globe.mount(heroEl, 'hero');
      globe.setShift(wide() ? 0.2 : 0, wide() ? 0 : 0.12);
      globe.draw({ fill: f => f.properties.af ? (f.id === '180' || f.id === '024' ? '#b8291f' : '#d8ccb4') : '#26302f', highlight: ['180', '024'] });
      drawn = '';
      globe.setArcs(heroRel, VPLACES); globe.setPins([]); globe.setLabels([]);
      globe.view(-22, 8, wide() ? 3.6 : 3.9, true); globe.spin = reduced() ? 0 : 5;
    };
    const atlasMode = () => {
      globe.spin = 0;
      globe.mount(atlasEl, 'atlas');
      globe.setShift(wide() ? 0.17 : 0);
      drawn = ''; epoch = -1; setDate(date);
      const e = EVENTS[sel];
      globe.view(e.ll[0], e.ll[1] - 3, 2.8, true);
    };
    let mode = null;
    const io = new IntersectionObserver(es => {
      const vis = Object.fromEntries(es.map(e => [e.target.id, e.isIntersecting]));
      if (vis['atlas-globe']) { if (mode !== 'atlas') { mode = 'atlas'; atlasMode(); } globe.setActive(true); }
      else if (vis['hero-globe']) { if (mode !== 'hero') { mode = 'hero'; heroMode(); } globe.setActive(true); }
      else if (es.some(e => e.target.id === (mode === 'atlas' ? 'atlas-globe' : 'hero-globe') && !e.isIntersecting)) globe.setActive(false);
    }, { threshold: 0.05 });
    io.observe(heroEl); io.observe(atlasEl);
    addEventListener('resize', () => { if (mode === 'hero') globe.setShift(wide() ? 0.2 : 0, wide() ? 0 : 0.12); else if (mode === 'atlas') globe.setShift(wide() ? 0.17 : 0); });

    $('.atlas-ctrl').addEventListener('click', e => {
      const a = e.target.closest('button')?.dataset.a; if (!a || mode !== 'atlas') return;
      if (a === 'reset') return globe.view(20, -8, 2.9);
      const m = { left: [-15, 0, 1], right: [15, 0, 1], up: [0, 10, 1], down: [0, -10, 1], in: [0, 0, 0.82], out: [0, 0, 1.22] }[a];
      globe.nudge(...m);
    });
    atlasEl.tabIndex = 0;
    atlasEl.addEventListener('keydown', e => {
      const m = { ArrowLeft: [-10, 0, 1], ArrowRight: [10, 0, 1], ArrowUp: [0, 8, 1], ArrowDown: [0, -8, 1], '+': [0, 0, 0.85], '-': [0, 0, 1.18] }[e.key];
      if (m) { e.preventDefault(); globe.nudge(...m); }
    });
    let down = null;
    atlasEl.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
    atlasEl.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const hit = globe.pick(e.clientX, e.clientY); if (!hit) return;
      if (hit.pin != null) {
        const p = pinList[hit.pin];
        if (p.kind === 'current') card.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
        else if (p.kind === 'event') openPlace(STEPS[epoch].events.findIndex(x => x.at === p.at));
        else statusEl.textContent = p.ti;
      } else if (hit.country) showTerritory(hit.country, hit.region);
    });
  } catch (err) {
    console.error(err);
    atlasEl.classList.remove('loading'); heroEl.classList.remove('loading');
    atlasEl.innerHTML = '<p class="fallback">Der 3D-Globus konnte nicht geladen werden. Die Ereignisse stehen auf der Karte daneben und in der Liste darunter.</p>';
  }
}
if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 800 }); else setTimeout(boot, 200);
