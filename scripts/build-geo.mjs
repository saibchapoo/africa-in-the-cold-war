// Erzeugt src/data/geo.json aus Natural-Earth-Daten (gemeinfrei):
// - afrikanische Länder (world-atlas 50m), übrige Welt (110m), jeweils vereinfacht
// - Provinz Katanga und Cabinda (Natural Earth admin-1, Stand vor 2015)
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, simplify, quantile } from 'topojson-simplify';
const AFRICA = new Set('012 024 072 108 120 132 140 148 174 178 180 204 226 231 232 262 266 270 288 324 384 404 426 430 434 450 454 466 478 480 504 508 516 562 566 624 646 678 686 690 694 706 710 716 728 729 732 748 768 788 800 818 834 854 894 SOL'.split(' '));
const round = g => JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const simp = (t, q) => { const p = presimplify(t); return simplify(p, quantile(p, q)); };
const t50 = simp(JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json')), 0.35);
const t110 = JSON.parse(readFileSync('node_modules/world-atlas/countries-110m.json'));
const fid = f => f.id ?? (f.properties.name === 'Somaliland' ? 'SOL' : 'X');
const af = feature(t50, t50.objects.countries).features.filter(f => AFRICA.has(fid(f)));
const rest = feature(t110, t110.objects.countries).features.filter(f => !AFRICA.has(fid(f)) && fid(f) !== '010');
const countries = [...af, ...rest].map(f => ({ type: 'Feature', id: fid(f), properties: { n: f.properties.name, af: AFRICA.has(fid(f)) ? 1 : 0 }, geometry: round(f.geometry) }));
const adm = JSON.parse(readFileSync('vendor/ne-admin1-katanga-cabinda.geojson'));
const ta = simp(topology({ r: adm }), 0.08);
const regions = feature(ta, ta.objects.r).features.map(f => ({ type: 'Feature', id: f.properties.name, properties: { n: f.properties.name }, geometry: round(f.geometry) }));
const out = JSON.stringify({ countries, regions });
writeFileSync('src/data/geo.json', out);
console.log('geo.json', (out.length / 1024).toFixed(0), 'KB', countries.length, 'Länder');
