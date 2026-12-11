import { sources } from './data/sources.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Nummerierung in der Reihenfolge des Archivs (Kategorie 1–5)
const ordered = [1, 2, 3, 4, 5].flatMap(c => sources.filter(s => s.cat === c));
const num = Object.fromEntries(ordered.map((s, i) => [s.id, i + 1]));
const byId = Object.fromEntries(sources.map(s => [s.id, s]));
export const cite = { num, byId };

// Fußnoten als hochgestellte Links ins Archiv
export function citeNums(ids = []) {
  return ids.map(id => {
    const s = byId[id];
    if (!s) throw new Error('Unbekannte Quelle: ' + id);
    return `<sup class="fn"><a href="#q-${id}" title="${esc(s.a + ': ' + s.ti)}">${num[id]}</a></sup>`;
  }).join('');
}
