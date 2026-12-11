// Qualitätsprüfung im echten Browser: Desktop, Tablet, Smartphone.
// Aufruf: npm run build && npx vite preview --port 4173 & node scripts/check.mjs [url] [outdir]
import { chromium } from 'playwright';
import fs from 'node:fs';

const url = process.argv[2] || 'http://localhost:4173/';
const out = process.argv[3] || 'shots';
fs.mkdirSync(out, { recursive: true });
const exe = fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined;
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const sizes = [['desktop', 1440, 900], ['tablet', 820, 1180], ['phone', 390, 844]];
let fail = 0;
const bad = (m) => { fail++; console.log('  FEHLER:', m); };

for (const [name, w, h] of sizes) {
  console.log(`\n== ${name} ${w}×${h}`);
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push(String(e)));
  page.on('requestfailed', r => errs.push('request failed ' + r.url()));
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load' });
  console.log('  geladen in', Date.now() - t0, 'ms');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${name}-hero.png` });

  // Horizontaler Überlauf
  const over = await page.evaluate(() => {
    const W = document.documentElement.clientWidth; const res = [];
    document.querySelectorAll('body *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.right > W + 1 && !el.closest('.atlas-steps,.top nav,.g-labels')) res.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right)); });
    return { W, sw: document.documentElement.scrollWidth, res: res.slice(0, 8) };
  });
  if (over.sw > over.W) bad(`Überlauf ${over.sw} > ${over.W}: ${over.res.join(' | ')}`);

  // Anker
  const anchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.getElementById(decodeURIComponent(h.slice(1)))));
  if (anchors.length) bad('Tote Anker: ' + [...new Set(anchors)].join(', '));
  // Bilder
  const broken = await page.evaluate(async () => { const imgs = [...document.images]; for (const i of imgs) { i.loading = 'eager'; } await new Promise(r => setTimeout(r, 1500)); return imgs.filter(i => i.complete && !i.naturalWidth).map(i => i.src); });
  if (broken.length) bad('Kaputte Bilder: ' + broken.join(', '));

  // Zeitleiste
  await page.click('.tl-filter [data-k="angola"]');
  const vis = await page.$$eval('#tl li', l => l.filter(x => getComputedStyle(x).display !== 'none').map(x => x.dataset.k));
  if (!vis.length || vis.some(k => k !== 'angola')) bad('Zeitleistenfilter');
  await page.click('.tl-filter [data-k="alle"]');
  await page.locator('#tl li:nth-child(5) .tl-dot').click();
  if (await page.locator('#tl-4').isHidden()) bad('Zeitleiste klappt nicht auf');

  // Atlas
  await page.locator('#k4').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('atlas').scrollIntoView());
  await page.waitForTimeout(2500);
  const canvas = await page.$('#atlas-globe canvas');
  if (!canvas) bad('Atlas: kein Canvas (' + (await page.textContent('#atlas-globe')) + ')');
  const tabs = await page.$$('#atlas-steps [role=tab]');
  if (tabs.length < 6) bad('Atlas: Zeitpunkte fehlen');
  await page.screenshot({ path: `${out}/${name}-atlas-1945.png` });
  await tabs[4]?.click(); await page.waitForTimeout(1800);
  const ptitle = await page.textContent('#atlas-panel h3');
  console.log('  Atlas 1975:', ptitle?.trim());
  await page.locator('#atlas-panel .ev button').first().click(); await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${name}-atlas-1975.png` });
  // Tastatur im Tablist
  await page.focus('#atlas-steps [aria-selected=true]'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
  const sel = await page.$eval('#atlas-steps [aria-selected=true]', b => b.dataset.i);
  if (sel !== '5') bad('Atlas: Pfeiltaste im Tablist ' + sel);
  // Klick auf den Globus (Gebiet)
  if (canvas) {
    await tabs[1].click(); await page.waitForTimeout(1500);
    await page.click('[data-a="reset"]'); await page.waitForTimeout(1500);
    const b = await canvas.boundingBox();
    await page.mouse.click(b.x + b.width * 0.5, b.y + b.height * 0.5); await page.waitForTimeout(500);
    console.log('  Klick Globusmitte:', (await page.textContent('#atlas-panel .terr, #atlas-status'))?.slice(0, 120));
    await page.screenshot({ path: `${out}/${name}-atlas-1960.png` });
  }

  // Netzwerk
  await page.evaluate(() => document.getElementById('k5').scrollIntoView());
  await page.click('#net .n[data-id="cu"]');
  const prof = await page.textContent('#net-panel h3');
  if (!prof) bad('Netz: Profil fehlt');
  await page.click('.net-filter [data-s="kongo"]');
  await page.screenshot({ path: `${out}/${name}-netz.png` });

  // Vergleich, Archiv
  await page.click('.cmp-filter [data-f="anders"]');
  const cmpVis = await page.$$eval('.cmp-row:not(.cmp-h)', r => r.filter(x => getComputedStyle(x).display !== 'none').length);
  console.log('  Vergleich (Unterschiede):', cmpVis);
  await page.click('.arch-filter [data-c="1"]');
  const archVis = await page.$$eval('.arch-cat', s => s.filter(x => !x.hidden).length);
  if (archVis !== 1) bad('Archivfilter');
  await page.click('.arch-filter [data-c="0"]');
  // Fußnote springt ins Archiv
  await page.evaluate(() => document.getElementById('k2').scrollIntoView());
  await page.locator('#k2 sup.fn a').first().click(); await page.waitForTimeout(400);
  const hash = await page.evaluate(() => location.hash);
  if (!hash.startsWith('#q-')) bad('Fußnote: ' + hash);

  for (const id of ['k1', 'k2', 'k3', 'k6', 'k7', 'k8']) {
    await page.evaluate(i => { document.getElementById(i).scrollIntoView(); }, id); await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${name}-${id}.png` });
  }
  if (errs.length) bad('Konsole: ' + errs.join(' | '));
  await page.close();
}

// Ohne WebGL und mit reduzierter Bewegung
const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
const p2 = await ctx.newPage();
await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
await p2.goto(url); await p2.waitForTimeout(1500);
const fb = await p2.textContent('#atlas-globe');
console.log('\n== ohne WebGL:', fb.trim().slice(0, 90));
if (!/nicht darstellen/.test(fb)) bad('Kein WebGL-Ersatztext');
await browser.close();
console.log(fail ? `\n${fail} Fehler` : '\nAlle Prüfungen bestanden');
process.exit(fail ? 1 : 0);
