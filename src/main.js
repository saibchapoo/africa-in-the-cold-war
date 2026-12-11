import { STEPS, STATUS, REL, PLACES, PLACE_NAMES, territories, statusAt, nameAt } from './data/atlas.js';
import { actors, links } from './data/content.js';
import { citeNums, esc } from './cite.js';
import { initNetwork } from './network.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const press = (group, btn) => $$('button', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));

// ---------- Navigation: Fortschritt und aktives Kapitel ----------
{
  const prog = $('#prog');
  const onScroll = () => { const h = document.documentElement; prog.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = $$('.toc a'), secs = links.map(a => $(a.getAttribute('href')));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && io.observe(s));
}

// ---------- Zeitleiste ----------
{
  const tl = $('#tl');
  tl.addEventListener('click', e => {
    const b = e.target.closest('.tl-dot'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    $$('.tl-dot', tl).forEach(x => { x.setAttribute('aria-expanded', 'false'); $('#' + x.getAttribute('aria-controls')).hidden = true; });
    if (open) { b.setAttribute('aria-expanded', 'true'); $('#' + b.getAttribute('aria-controls')).hidden = false; }
  });
  const f = $('.tl-filter');
  f.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; press(f, b);
    $$('li', tl).forEach(li => li.classList.toggle('off', b.dataset.k !== 'alle' && li.dataset.k !== b.dataset.k));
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
  // Sprung zu einer Quelle zeigt immer alle Kategorien
  addEventListener('hashchange', () => { if (location.hash.startsWith('#q-')) { press(f, $('button', f)); $$('.arch-cat').forEach(s => (s.hidden = false)); } });
}

// ---------- Akteursnetz ----------
initNetwork({ el: $('#net'), panel: $('#net-panel'), legend: $('#net-legend'), filter: $('.net-filter'), actors, links, REL });

// ---------- Atlas: Panel, Legende, Zeitpunkte (ohne WebGL nutzbar) ----------
const stepsEl = $('#atlas-steps'), panel = $('#atlas-panel'), statusEl = $('#atlas-status');
let cur = 0, globe = null, pinList = [];
stepsEl.innerHTML = STEPS.map((s, i) => `<button type="button" role="tab" id="st-${s.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><b>${esc(s.label)}</b><span>${esc(s.title)}</span></button>`).join('');
$('#atlas-legend').innerHTML =
  `<div><p class="lab">Status der Gebiete</p><ul>${Object.entries(STATUS).map(([, v]) => `<li><i style="background:${v.c}"></i>${esc(v.l)}</li>`).join('')}<li><i class="hatch"></i>Abgespaltenes Gebiet (Katanga 1960–1963)</li><li><i class="ring"></i>Fallbeispiele Kongo und Angola</li></ul></div>` +
  `<div><p class="lab">Beziehungen</p><ul class="rel">${Object.entries(REL).map(([k, v]) => `<li class="${k}"><svg viewBox="0 0 60 10" aria-hidden="true"><line x1="2" y1="5" x2="58" y2="5"/></svg>${esc(v.l)}</li>`).join('')}</ul><p class="lab">Markierungen</p><ul><li><i class="pin"></i>Ereignis (antippen für Details)</li><li><i class="pin cap"></i>Hauptstadt der eingreifenden Macht</li></ul></div>`;

function showStep(i, focus) {
  cur = i;
  const s = STEPS[i];
  $$('[role=tab]', stepsEl).forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
  if (focus) $$('[role=tab]', stepsEl)[i].focus();
  pinList = [
    ...s.events.map(e => ({ ...e, ll: PLACES[e.at], kind: 'event' })),
    ...[...new Set(s.rel.map(r => r.from))].filter(k => PLACE_NAMES[k]).map(k => ({ at: k, ll: PLACES[k], kind: 'capital', ti: PLACE_NAMES[k] })),
  ];
  panel.innerHTML = `<p class="when">${esc(s.label)}</p><h3>${esc(s.title)}</h3><p>${esc(s.text)}${citeNums(s.src)}</p>
    <h4>Ereignisse</h4><ol class="ev">${s.events.map((e, j) => `<li><button type="button" data-p="${j}"><b>${esc(e.ti)}</b><span>${esc(e.d)}</span></button><p hidden id="ev-${j}">${esc(e.tx)}${citeNums(e.src)}</p></li>`).join('')}</ol>
    ${s.rel.length ? `<h4>Eingreifende Mächte</h4><ul class="rels">${s.rel.map(r => `<li class="${r.k}"><span class="k">${esc(REL[r.k].l)}</span>${esc(r.l)}${citeNums(r.src)}</li>`).join('')}</ul>` : '<p class="note">Noch keine Intervention: Die Kolonialmächte kontrollieren die Gebiete selbst.</p>'}
    <div id="terr" class="terr" hidden></div>`;
  statusEl.textContent = `Zeitpunkt ${s.label}: ${s.title}`;
  if (globe) {
    globe.draw({ fill: f => fillAt(f, s.t), regions: s.region, highlight: ['180', '024'] });
    globe.setArcs(s.rel, PLACES);
    globe.setPins(pinList);
    globe.setLabels([
      { t: nameAt('180', s.t), ll: [23.5, -2.5], cls: 'case' },
      { t: nameAt('024', s.t), ll: [17.5, -12.5], cls: 'case' },
      ...pinList.filter(p => p.kind === 'capital').map(p => ({ t: p.ti, ll: p.ll, cls: 'cap' })),
    ]);
  }
}
function openEvent(j) {
  $$('.ev li', panel).forEach((li, k) => { $('p', li).hidden = k !== j; $('button', li).classList.toggle('on', k === j); });
  globe?.selectPin(j);
  const e = STEPS[cur].events[j];
  if (e) { globe?.view(PLACES[e.at][0], PLACES[e.at][1] - 2, 2.6); statusEl.textContent = `${e.ti}, ${e.d}`; }
}
function showTerritory(id, region) {
  const s = STEPS[cur], box = $('#terr', panel); if (!box) return;
  const t = territories[id];
  if (!t) { box.hidden = true; return; }
  const st = statusAt(id, s.t);
  const sec = region === 'Katanga' && s.region?.Katanga === 'sec';
  box.hidden = false;
  box.innerHTML = `<p class="lab">Ausgewähltes Gebiet · ${esc(s.label)}</p><p><b>${esc(nameAt(id, s.t))}</b>${sec ? ' – Provinz Katanga, abgespalten unter Moïse Tshombe' : ''}</p><p>${esc(STATUS[st].l)}${t.ind < '9999' && t.ind > '1800' ? ` · unabhängig seit ${esc(t.ind.slice(0, 4))}` : ''}</p>${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}<p class="note">Status vereinfacht${citeNums(['cia1962', 'ne'])}</p>`;
  statusEl.textContent = `${nameAt(id, s.t)}: ${STATUS[st].l}`;
}
function fillAt(f, t) {
  if (!f.properties.af) return null;
  const st = statusAt(f.id, t);
  return st ? STATUS[st].c : '#3a4246';
}

stepsEl.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) showStep(+b.dataset.i); });
stepsEl.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); showStep((cur + d + STEPS.length) % STEPS.length, true); }
});
panel.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) openEvent(+b.dataset.p); });
showStep(0);

// ---------- 3D: erst laden, wenn gebraucht ----------
const heroEl = $('#hero-globe'), atlasEl = $('#atlas-globe');
function webglOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

async function boot() {
  if (!webglOk()) {
    heroEl.classList.add('no3d'); atlasEl.classList.add('no3d');
    atlasEl.innerHTML = '<p class="fallback">Dieses Gerät kann den 3D-Globus nicht darstellen. Alle Inhalte des Atlas stehen in der Spalte daneben.</p>';
    return;
  }
  atlasEl.classList.add('loading'); heroEl.classList.add('loading');
  try {
    const [{ Globe }, geo] = await Promise.all([import('./atlas/globe.js'), import('./data/geo.json').then(m => m.default)]);
    globe = new Globe({ geo, reduced: reducedMQ.matches });
    reducedMQ.addEventListener('change', e => { globe.reduced = e.matches; globe.spin = e.matches ? 0 : (globe.mode === 'hero' ? 6 : 0); });
    atlasEl.classList.remove('loading'); heroEl.classList.remove('loading');

    // Titel: alle Beziehungen beider Fälle
    const heroRel = []; const seen = new Set();
    for (const s of STEPS) for (const r of s.rel) { const k = r.from + r.to + r.k; if (!seen.has(k)) { seen.add(k); heroRel.push(r); } }
    const heroMode = () => {
      globe.mount(heroEl, 'hero');
      globe.draw({ fill: f => f.properties.af ? (f.id === '180' || f.id === '024' ? '#c8372b' : '#d9cfbd') : '#2b3438', highlight: ['180', '024'] });
      globe.setArcs(heroRel, PLACES); globe.setPins([]); globe.setLabels([]);
      globe.view(-28, 12, 4.2, true); globe.spin = reducedMQ.matches ? 0 : 6;
    };
    const atlasMode = () => {
      globe.spin = 0;
      globe.mount(atlasEl, 'atlas');
      globe.view(18, -6, 3.1, true);
      showStep(cur);
    };
    let mode = null;
    const io = new IntersectionObserver(es => {
      const vis = Object.fromEntries(es.map(e => [e.target.id, e.isIntersecting]));
      if (vis['atlas-globe']) { if (mode !== 'atlas') { mode = 'atlas'; atlasMode(); } globe.setActive(true); }
      else if (vis['hero-globe']) { if (mode !== 'hero') { mode = 'hero'; heroMode(); } globe.setActive(true); }
      else if (es.some(e => e.target.id === (mode === 'atlas' ? 'atlas-globe' : 'hero-globe') && !e.isIntersecting)) globe.setActive(false);
    }, { threshold: 0.05 });
    io.observe(heroEl); io.observe(atlasEl);

    // Bedienung des Atlas
    $('.atlas-ctrl').addEventListener('click', e => {
      const a = e.target.closest('button')?.dataset.a; if (!a || mode !== 'atlas') return;
      if (a === 'reset') return globe.view(18, -6, 3.1);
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
      if (hit.pin != null) { const p = pinList[hit.pin]; if (p.kind === 'event') openEvent(hit.pin); else statusEl.textContent = p.ti; }
      else if (hit.country) showTerritory(hit.country, hit.region);
    });
  } catch (err) {
    console.error(err);
    atlasEl.classList.remove('loading'); heroEl.classList.remove('loading');
    atlasEl.innerHTML = '<p class="fallback">Der 3D-Globus konnte nicht geladen werden. Alle Inhalte des Atlas stehen in der Spalte daneben.</p>';
  }
}
if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 800 }); else setTimeout(boot, 200);
