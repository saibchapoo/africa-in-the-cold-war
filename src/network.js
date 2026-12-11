// Akteursnetz als SVG: Knoten an festen Positionen (lesbarer als ein Kräftelayout), Kanten nach Beziehungstyp.
import { citeNums, esc } from './cite.js';

const KIND = { usa: 'super', su: 'super', be: 'ext', pt: 'ext', cu: 'ext', za: 'ext', cn: 'ext', un: 'org' };
const LINK = { geg: { l: 'Gegnerschaft oder Gewalt' } };

export function initNetwork({ el, panel, legend, filter, actors, links, REL }) {
  const W = 1000, H = 640;
  const pos = Object.fromEntries(actors.map(a => [a.id, [40 + a.x / 100 * (W - 80), 30 + a.y / 100 * (H - 60)]]));
  const types = { ...REL, ...LINK };
  // gleiche Knotenpaare auffächern
  const pairCount = {};
  const edges = links.map(([a, b, k, l, src], i) => {
    const key = [a, b].sort().join('|'); const n = (pairCount[key] = (pairCount[key] || 0) + 1);
    const [x1, y1] = pos[a], [x2, y2] = pos[b];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const bend = (n % 2 ? 1 : -1) * (24 + 22 * Math.floor((n - 1) / 2)) * (a < b ? 1 : -1);
    const cx = mx - dy / len * bend, cy = my + dx / len * bend;
    return { i, a, b, k, l, src, d: `M${x1.toFixed(0)},${y1.toFixed(0)} Q${cx.toFixed(0)},${cy.toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}` };
  });
  const sideOf = id => actors.find(a => a.id === id).side;

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Netzwerk der Akteure. Wähle einen Akteur, um seine Beziehungen zu sehen.">
    <defs>${['mil', 'geg'].map(k => `<marker id="ar-${k}" viewBox="0 0 10 10" refX="17" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mk-${k}"/></marker>`).join('')}</defs>
    <g class="zones" aria-hidden="true"><text x="40" y="${H - 8}">Kongo</text><text x="${W - 40}" y="${H - 8}" text-anchor="end">Angola</text></g>
    <g class="edges">${edges.map(e => `<path class="e ${e.k}" data-a="${e.a}" data-b="${e.b}" d="${e.d}"${e.k === 'mil' || e.k === 'geg' ? ` marker-end="url(#ar-${e.k})"` : ''}><title>${esc(e.l)}</title></path>`).join('')}</g>
    <g class="nodes">${actors.map(a => { const [x, y] = pos[a.id]; const k = KIND[a.id] || 'af'; const r = k === 'super' ? 30 : k === 'af' ? 21 : 23; const below = y < H / 2 ? false : true;
      return `<g class="n ${k}" data-id="${a.id}" data-side="${a.side}" tabindex="0" role="button" aria-label="${esc(a.n)}, ${esc(a.g)}" transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><circle r="${r}"/><text class="nl" y="${below ? r + 18 : -r - 9}" text-anchor="middle">${esc(a.n)}</text></g>`; }).join('')}</g>
  </svg>`;
  const svg = el.querySelector('svg');

  legend.innerHTML = `<ul>${Object.entries(types).map(([k, v]) => `<li class="${k}"><svg viewBox="0 0 60 10" aria-hidden="true"><line x1="2" y1="5" x2="58" y2="5"/></svg>${esc(v.l)}</li>`).join('')}
    <li><i class="dot super"></i>Supermacht</li><li><i class="dot ext"></i>Andere Staaten</li><li><i class="dot org"></i>Vereinte Nationen</li><li><i class="dot af"></i>Afrikanische Akteure</li></ul>`;

  let side = 'alle', sel = null;
  const visibleNode = id => side === 'alle' || sideOf(id) === side || sideOf(id) === 'beide';
  const visibleEdge = e => visibleNode(e.a) && visibleNode(e.b) && (side === 'alle' || sideOf(e.a) === side || sideOf(e.b) === side);

  function render() {
    svg.querySelectorAll('.n').forEach(g => {
      const id = g.dataset.id, on = visibleNode(id);
      const linked = sel && (id === sel || edges.some(e => visibleEdge(e) && ((e.a === sel && e.b === id) || (e.b === sel && e.a === id))));
      g.classList.toggle('hide', !on); g.classList.toggle('dim', !!sel && !linked); g.classList.toggle('sel', id === sel);
      g.setAttribute('aria-pressed', String(id === sel));
    });
    svg.querySelectorAll('.e').forEach((p, i) => {
      const e = edges[i], on = visibleEdge(e);
      p.classList.toggle('hide', !on); p.classList.toggle('dim', !!sel && e.a !== sel && e.b !== sel);
    });
    if (!sel) { panel.innerHTML = `<p class="lab">Akteursprofil</p><p>Wähle im Netz einen Akteur. Die Linien zeigen nur Beziehungen, die in den Quellen belegt sind.</p><p class="note">${edges.filter(visibleEdge).length} belegte Beziehungen in dieser Ansicht.</p>`; return; }
    const a = actors.find(x => x.id === sel);
    const rel = edges.filter(e => visibleEdge(e) && (e.a === sel || e.b === sel));
    const nm = id => actors.find(x => x.id === id).n;
    panel.innerHTML = `<p class="lab">${esc(a.g)}</p><h3>${esc(a.n)}</h3>
      <dl class="prof"><dt>Politische Interessen</dt><dd>${esc(a.pol)}</dd><dt>Wirtschaftliche Interessen</dt><dd>${esc(a.eco)}</dd><dt>Ideologische Ziele</dt><dd>${esc(a.ide)}</dd><dt>Konkrete Handlungen</dt><dd>${esc(a.act)}</dd><dt>Auswirkungen</dt><dd>${esc(a.eff)}${citeNums(a.src)}</dd></dl>
      ${rel.length ? `<h4>Beziehungen</h4><ul class="rels">${rel.map(e => `<li class="${e.k}"><span class="k">${esc(types[e.k].l)}</span>${esc(nm(e.a))} → ${esc(nm(e.b))}: ${esc(e.l)}${citeNums(e.src)}</li>`).join('')}</ul>` : ''}
      <button type="button" class="link" data-clear>Auswahl aufheben</button>`;
  }
  const choose = id => { sel = sel === id ? null : id; render(); };
  svg.addEventListener('click', e => { const g = e.target.closest('.n'); if (g) choose(g.dataset.id); else if (sel) { sel = null; render(); } });
  svg.addEventListener('keydown', e => { const g = e.target.closest('.n'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(g.dataset.id); } });
  panel.addEventListener('click', e => { if (e.target.closest('[data-clear]')) { sel = null; render(); } });
  filter.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filter.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    side = b.dataset.s; if (sel && !visibleNode(sel)) sel = null; render();
  });
  render();
}
