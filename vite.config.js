import { defineConfig } from 'vite';
import { sources, checked } from './src/data/sources.js';
import { images } from './src/data/images.js';
import { timeline, actors, compare } from './src/data/content.js';
import { cite, citeNums, esc } from './src/cite.js';

const CATS = ['', 'Primärquellen', 'Wissenschaftliche Literatur', 'Historische Dokumente und Archive', 'Karten und Bildmaterial', 'Weiterführende Literatur'];

// Statische Teile der Seite werden beim Bauen erzeugt: Fußnoten, Bilder, Zeitleiste, Vergleich, Archiv.
function documentary() {
  return {
    name: 'documentary-html',
    transformIndexHtml(html) {
      const figure = (k, band) => {
        const i = images[k]; if (!i) throw new Error('Bild fehlt: ' + k);
        const credit = `Foto: ${esc(i.by)} · ${esc(i.lic)} · <a href="#bild-${k}">Nachweis</a>`;
        if (band) return `<img class="band-img" src="img/${i.f}" alt="${esc(i.alt)}" decoding="async"><p class="band-credit">${esc(i.cap)} ${credit}</p>`;
        return `<img src="img/${i.f}" alt="${esc(i.alt)}" loading="lazy" decoding="async"><figcaption>${esc(i.cap)}<span class="credit">${credit}</span></figcaption>`;
      };
      const tl = `<ol class="tl" id="tl">` + timeline.map((e, i) => `<li class="${e.k}" data-k="${e.k}" style="--y:${((e.y - 1945) / 47).toFixed(4)}"><button type="button" class="tl-dot" aria-expanded="${i === 0}" aria-controls="tl-${i}"><span class="tl-d">${esc(e.d)}</span><span class="tl-t">${esc(e.t)}</span></button><div class="tl-x" id="tl-${i}"${i === 0 ? '' : ' hidden'}><p>${esc(e.x)}${citeNums(e.src)}</p></div></li>`).join('') + `</ol>`;
      const cmp = `<div class="cmp-table" role="table" aria-label="Vergleich Kongo und Angola"><div class="cmp-row cmp-h" role="row"><span role="columnheader">Kriterium</span><span role="columnheader">Kongo 1960–1965</span><span role="columnheader">Angola 1975–2002</span><span role="columnheader">Befund</span></div>` +
        compare.map(r => `<div class="cmp-row ${r.s ? 'gleich' : 'anders'}" role="row"><span role="rowheader" class="cmp-k">${esc(r.k)}<em>${r.s ? 'Gemeinsamkeit' : 'Unterschied'}</em></span><span role="cell" data-l="Kongo">${esc(r.c)}</span><span role="cell" data-l="Angola">${esc(r.a)}</span><span role="cell" data-l="Befund" class="cmp-z">${esc(r.z)}${citeNums(r.src)}</span></div>`).join('') + `</div>`;
      const act = `<dl class="act-list">` + actors.map(a => `<dt>${esc(a.n)} <small>${esc(a.g)}</small></dt><dd><b>Politisch:</b> ${esc(a.pol)} <b>Wirtschaftlich:</b> ${esc(a.eco)} <b>Ideologisch:</b> ${esc(a.ide)} <b>Handlungen:</b> ${esc(a.act)} <b>Auswirkungen:</b> ${esc(a.eff)}${citeNums(a.src)}</dd>`).join('') + `</dl>`;
      const arch = [1, 2, 3, 4, 5].map(c => `<section class="arch-cat" data-c="${c}"><h3>${c}. ${CATS[c]}</h3><ol class="arch">` + sources.filter(s => s.cat === c).map(s =>
        `<li id="q-${s.id}"><span class="no">${cite.num[s.id]}</span><div><p class="ti"><b>${esc(s.a)}</b>: <i>${esc(s.ti)}</i></p><p class="meta"><span>${esc(s.d)}</span><span>${esc(s.typ)}</span></p><p class="zw">Verwendung: ${esc(s.zw)}</p>${s.u ? `<a href="${esc(s.u)}" rel="noopener" target="_blank">${esc(s.u.replace(/^https?:\/\//, ''))}</a>` : '<span class="nolink">Gedruckte Monografie, ohne frei zugängliche Online-Fassung</span>'}</div></li>`).join('') + `</ol></section>`).join('');
      const imgs = `<ol class="imglist">` + Object.entries(images).map(([k, i]) => `<li id="bild-${k}"><img src="img/${i.f}" alt="" loading="lazy" width="96" height="72"><div><p><b>${esc(i.cap)}</b></p><p class="meta"><span>Urheber: ${esc(i.by)}</span><span>Datum: ${esc(i.d)}</span><span>Lizenz: ${esc(i.lic)}</span></p><p class="meta"><span>Herkunft: ${esc(i.src)}</span></p><a href="${esc(i.u)}" rel="noopener" target="_blank">Datei auf Wikimedia Commons</a></div></li>`).join('') + `</ol>`;
      const chk = `<ul class="checked">` + checked.map(c => `<li><a href="${esc(c.u)}" rel="noopener" target="_blank">${esc(c.u.replace(/^https?:\/\//, ''))}</a> – ${esc(c.note)}</li>`).join('') + `</ul>`;
      let out = html
        .replace(/\{\{bandimg:([\w-]+)\}\}/g, (_, k) => figure(k, true))
        .replace(/\{\{img:([\w-]+)\}\}/g, (_, k) => figure(k, false))
        .replace('{{TIMELINE}}', tl).replace('{{COMPARE}}', cmp).replace('{{ACTORS}}', act)
        .replace('{{ARCHIVE}}', arch).replace('{{IMAGELIST}}', imgs).replace('{{CHECKED}}', chk);
      out = out.replace(/<sup>\[\[([\w-]+)\]\]<\/sup>/g, (_, id) => citeNums([id]));
      const left = out.match(/\{\{[\w:-]+\}\}|\[\[[\w-]+\]\]/);
      if (left) throw new Error('Platzhalter übrig: ' + left[0]);
      return out;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [documentary()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
