// Zeitreise: Ort und Bild je Ereignis der Zeitleiste, Ortsnamen in zeitgenössischer Form.
import { timeline } from './content.js';
import { PLACES, STEPS } from './atlas.js';

export const VPLACES = {
  ...PLACES,
  sanfrancisco: [-122.42, 37.77], bandung: [107.61, -6.91], accra: [-0.19, 5.56], conakry: [-13.68, 9.64],
  belgrad: [20.46, 44.82], addis: [38.75, 9.03], berlin: [13.4, 52.52], angola: [17.6, -12.3], bicesse: [-9.38, 38.74],
};
export const VNAMES = {
  sanfrancisco: 'San Francisco', washington: 'Washington', bandung: 'Bandung', luanda: 'Luanda', accra: 'Accra', conakry: 'Conakry',
  leopoldville: 'Léopoldville', thysville: 'Thysville', elisabethville: 'Elisabethville (Katanga)', belgrad: 'Belgrad', addis: 'Addis Abeba',
  stanleyville: 'Stanleyville', angola: 'Angola', kinshasa: 'Kinshasa', lissabon: 'Lissabon', alvor: 'Alvor (Portugal)', kolwezi: 'Kolwezi (Shaba)',
  cuito: 'Cuito Cuanavale', newyork: 'New York (UNO)', berlin: 'Berlin', bicesse: 'Bicesse (Portugal)', moskau: 'Moskau',
};
const META = [
  ['sanfrancisco'], ['washington'], ['bandung'], ['luanda'], ['accra'], ['conakry'],
  ['leopoldville', 'unterzeichnung'], ['thysville', 'regierung'], ['leopoldville', 'machtkampf'], ['elisabethville', 'mobutu1960'],
  ['luanda'], ['belgrad', 'belgrad'], ['elisabethville', 'tshombe'], ['addis'], ['stanleyville'], ['leopoldville'],
  ['angola'], ['kinshasa'], ['lissabon'], ['alvor'], ['washington'], ['angola', 'kuba'], ['luanda', 'neto'], ['washington'],
  ['luanda'], ['kolwezi'], ['washington', 'savimbi'], ['cuito'], ['newyork'], ['berlin'], ['bicesse'], ['moskau'],
];
if (META.length !== timeline.length) throw new Error('Zeitreise: META passt nicht zur Zeitleiste');

const ym = y => { const yr = Math.floor(y), m = Math.min(12, Math.floor((y - yr) * 12 + 1e-6) + 1); return `${yr}-${String(m).padStart(2, '0')}`; };
const MON = { januar: 1, februar: 2, märz: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };
// Stichtag aus dem Datumstext („30. Juni 1960“, „Oktober/November 1975“); sonst aus der Jahreszahl
function tOf(e) {
  const m = e.d.toLowerCase().match(/(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\D*(\d{4})/);
  return m ? `${m[2]}-${String(MON[m[1]]).padStart(2, '0')}` : ym(e.y);
}
export const EVENTS = timeline.map((e, i) => ({ ...e, i, at: META[i][0], img: META[i][1] || null, when: tOf(e), ll: VPLACES[META[i][0]] }));

// Zeitabschnitte des Atlas: Beziehungen gelten ab dem Stichtag bis zum nächsten Abschnitt
export function epochAt(t) {
  let k = -1;
  STEPS.forEach((s, j) => { if (t >= s.t) k = j; });
  return Math.max(0, k);
}
export const ymOf = ym;
