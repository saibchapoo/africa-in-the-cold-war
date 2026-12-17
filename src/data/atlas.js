// Daten des historischen Atlas. Alle Ereignisse und Beziehungen tragen Quellen-IDs (siehe sources.js).
// Grenzen: Natural Earth (heutige Staatsgrenzen). Die kolonialen Verwaltungsgrenzen in Zentral- und
// Südafrika entsprechen weitgehend den heutigen Staatsgrenzen; Zusammenschlüsse (z. B. Ruanda-Urundi,
// Zentralafrikanische Föderation) werden als Hinweis genannt, nicht als neue Linie gezeichnet.

// Status-Kategorien (Legende)
export const STATUS = {
  ind: { l: 'Unabhängiger Staat', c: '#d9cfbd' },
  be: { l: 'Kolonie / Treuhandgebiet Belgiens', c: '#7c5a8e' },
  pt: { l: 'Kolonie Portugals', c: '#3f7a5a' },
  fr: { l: 'Kolonie / Protektorat / Treuhandgebiet Frankreichs', c: '#5878a6' },
  gb: { l: 'Kolonie / Protektorat / Treuhandgebiet Großbritanniens', c: '#b0794a' },
  es: { l: 'Kolonie Spaniens', c: '#c2a23a' },
  it: { l: 'Ehemals italienisch, britisch oder französisch verwaltet', c: '#9a9a86' },
  min: { l: 'Herrschaft einer weißen Minderheit', c: '#4a4440' },
  sa: { l: 'Von Südafrika verwaltet', c: '#6e6460' },
  dis: { l: 'Status umstritten', c: '#a8a39a' },
};

// [ISO, deutscher Name, Kolonialmacht, Unabhängigkeit JJJJ-MM, Hinweis]
const T = [
  ['818', 'Ägypten', 'ind', '1922-02', 'Formell unabhängig seit 1922, britische Truppen bis 1956'],
  ['231', 'Äthiopien', 'ind', '1000-01', 'Unter italienischer Besatzung 1936–1941'],
  ['430', 'Liberia', 'ind', '1847-07', ''],
  ['710', 'Südafrika', 'min', '9999-01', 'Unabhängig seit 1910/1931; Apartheid ab 1948, Wahlen für alle erst 1994'],
  ['434', 'Libyen', 'it', '1951-12', ''],
  ['729', 'Sudan', 'gb', '1956-01', 'Britisch-ägyptisches Kondominium'],
  ['728', 'Südsudan', 'gb', '1956-01', 'Bis 2011 Teil des Sudan'],
  ['504', 'Marokko', 'fr', '1956-03', 'Französisches Protektorat, im Norden spanische Zone'],
  ['788', 'Tunesien', 'fr', '1956-03', 'Französisches Protektorat'],
  ['288', 'Ghana (Goldküste)', 'gb', '1957-03', ''],
  ['324', 'Guinea', 'fr', '1958-10', ''],
  ['120', 'Kamerun', 'fr', '1960-01', 'Französisches Treuhandgebiet, Westteil britisch'],
  ['768', 'Togo', 'fr', '1960-04', 'Französisches Treuhandgebiet'],
  ['686', 'Senegal', 'fr', '1960-06', ''],
  ['466', 'Mali', 'fr', '1960-06', ''],
  ['450', 'Madagaskar', 'fr', '1960-06', ''],
  ['180', 'Kongo', 'be', '1960-06', 'Belgisch-Kongo; ab 1971 Zaire, heute DR Kongo'],
  ['706', 'Somalia', 'it', '1960-07', 'Italienisch-Somaliland, 1950–1960 italienisches Treuhandgebiet'],
  ['SOL', 'Britisch-Somaliland', 'gb', '1960-06', '1960 mit Somalia vereinigt'],
  ['204', 'Dahomey (Benin)', 'fr', '1960-08', ''],
  ['562', 'Niger', 'fr', '1960-08', ''],
  ['854', 'Obervolta (Burkina Faso)', 'fr', '1960-08', ''],
  ['384', 'Elfenbeinküste', 'fr', '1960-08', ''],
  ['148', 'Tschad', 'fr', '1960-08', 'Teil von Französisch-Äquatorialafrika'],
  ['140', 'Zentralafrikanische Republik', 'fr', '1960-08', 'Teil von Französisch-Äquatorialafrika'],
  ['178', 'Kongo (Brazzaville)', 'fr', '1960-08', 'Teil von Französisch-Äquatorialafrika'],
  ['266', 'Gabun', 'fr', '1960-08', 'Teil von Französisch-Äquatorialafrika'],
  ['566', 'Nigeria', 'gb', '1960-10', ''],
  ['478', 'Mauretanien', 'fr', '1960-11', ''],
  ['694', 'Sierra Leone', 'gb', '1961-04', ''],
  ['834', 'Tansania', 'gb', '1961-12', 'Tanganjika 1961, Sansibar 1963, Union 1964'],
  ['646', 'Ruanda', 'be', '1962-07', 'Mit Burundi belgisches Treuhandgebiet Ruanda-Urundi'],
  ['108', 'Burundi', 'be', '1962-07', 'Mit Ruanda belgisches Treuhandgebiet Ruanda-Urundi'],
  ['012', 'Algerien', 'fr', '1962-07', 'Unabhängigkeitskrieg 1954–1962'],
  ['800', 'Uganda', 'gb', '1962-10', ''],
  ['404', 'Kenia', 'gb', '1963-12', ''],
  ['454', 'Malawi (Njassaland)', 'gb', '1964-07', '1953–1963 Teil der Zentralafrikanischen Föderation'],
  ['894', 'Sambia (Nordrhodesien)', 'gb', '1964-10', '1953–1963 Teil der Zentralafrikanischen Föderation'],
  ['270', 'Gambia', 'gb', '1965-02', ''],
  ['072', 'Botswana (Betschuanaland)', 'gb', '1966-09', ''],
  ['426', 'Lesotho (Basutoland)', 'gb', '1966-10', ''],
  ['480', 'Mauritius', 'gb', '1968-03', ''],
  ['748', 'Eswatini (Swasiland)', 'gb', '1968-09', ''],
  ['226', 'Äquatorialguinea', 'es', '1968-10', ''],
  ['624', 'Guinea-Bissau', 'pt', '1974-09', '1973 einseitig ausgerufen, 1974 von Portugal anerkannt'],
  ['508', 'Mosambik', 'pt', '1975-06', ''],
  ['132', 'Kap Verde', 'pt', '1975-07', ''],
  ['174', 'Komoren', 'fr', '1975-07', ''],
  ['678', 'São Tomé und Príncipe', 'pt', '1975-07', ''],
  ['024', 'Angola', 'pt', '1975-11', 'Unabhängigkeit am 11. November 1975'],
  ['690', 'Seychellen', 'gb', '1976-06', ''],
  ['262', 'Dschibuti', 'fr', '1977-06', ''],
  ['716', 'Simbabwe (Südrhodesien)', 'gb', '1980-04', '1953–1963 Teil der Zentralafrikanischen Föderation; 1965 einseitige Unabhängigkeit der weißen Minderheit'],
  ['516', 'Namibia (Südwestafrika)', 'sa', '1990-03', 'Ehemals deutsch; seit 1920 von Südafrika verwaltet, UN-Resolution 435 (1978)'],
  ['232', 'Eritrea', 'it', '1993-05', '1941–1952 britisch verwaltet, dann Teil Äthiopiens'],
  ['732', 'Westsahara', 'es', '9999-01', '1975/76 Rückzug Spaniens, seither umstritten'],
];

export const territories = Object.fromEntries(T.map(([id, n, col, ind, note]) => [id, { n, col, ind, note }]));

// Status eines Gebiets zu einem Zeitpunkt (JJJJ-MM)
export function statusAt(id, t) {
  const x = territories[id];
  if (!x) return null;
  if (id === '710') return 'min';
  if (id === '716') return t >= '1980-04' ? 'ind' : t >= '1965-11' ? 'min' : 'gb';
  if (id === '516') return t >= '1990-03' ? 'ind' : 'sa';
  if (id === '732') return t >= '1976-02' ? 'dis' : 'es';
  if (id === '232') return t >= '1993-05' ? 'ind' : t >= '1952-09' ? 'ind' : 'it';
  if (id === '728') return t >= '1956-01' ? 'ind' : 'gb';
  return t >= x.ind ? 'ind' : x.col;
}

// Historische Namen nach Zeitpunkt
export function nameAt(id, t) {
  const n = {
    '180': t < '1960-06' ? 'Belgisch-Kongo' : t < '1964-08' ? 'Republik Kongo (Léopoldville)' : t < '1971-10' ? 'Demokratische Republik Kongo' : 'Zaire',
    '024': t < '1975-11' ? 'Portugiesisch-Angola' : 'Volksrepublik Angola',
    '516': t < '1968-06' ? 'Südwestafrika' : 'Südwestafrika / Namibia',
    '716': t < '1964-10' ? 'Südrhodesien' : t < '1980-04' ? 'Rhodesien' : 'Simbabwe',
    '894': t < '1964-10' ? 'Nordrhodesien' : 'Sambia',
    '454': t < '1964-07' ? 'Njassaland' : 'Malawi',
    '646': t < '1962-07' ? 'Ruanda-Urundi (Nordteil)' : 'Ruanda',
    '108': t < '1962-07' ? 'Ruanda-Urundi (Südteil)' : 'Burundi',
    '178': 'Kongo (Brazzaville)',
  }[id];
  return n || territories[id]?.n || '';
}

// Orte (Längengrad, Breitengrad)
export const PLACES = {
  washington: [-77.04, 38.9], moskau: [37.62, 55.75], havanna: [-82.37, 23.11], bruessel: [4.35, 50.85],
  lissabon: [-9.14, 38.72], peking: [116.4, 39.9], pretoria: [28.19, -25.75], newyork: [-73.97, 40.75],
  leopoldville: [15.31, -4.32], elisabethville: [27.48, -11.66], stanleyville: [25.19, 0.52], bakwanga: [23.6, -6.15],
  ndola: [28.64, -12.97], luanda: [13.23, -8.84], huambo: [15.74, -12.78], cuito: [19.17, -15.16], quifangondo: [13.4, -8.75],
  kolwezi: [25.47, -10.72], fizi: [29.1, -4.3], thysville: [14.9, -5.25], kinshasa: [15.31, -4.32], windhoek: [17.08, -22.56], alvor: [-8.59, 37.13],
};
export const PLACE_NAMES = {
  washington: 'Washington', moskau: 'Moskau', havanna: 'Havanna', bruessel: 'Brüssel', lissabon: 'Lissabon', peking: 'Peking',
  pretoria: 'Pretoria', newyork: 'New York (UNO)', kinshasa: 'Kinshasa (Zaire)',
};

// Beziehungstypen
export const REL = {
  pol: { l: 'Politische oder verdeckte Unterstützung', c: '#3b6fb6' },
  eco: { l: 'Wirtschaftliche Unterstützung', c: '#c9952b' },
  mil: { l: 'Militärische Intervention oder Waffenhilfe', c: '#b3261e' },
  un: { l: 'UN-Mission', c: '#5aa0c8' },
};

// Zeitpunkte des Atlas
export const STEPS = [
  {
    id: '1945', t: '1945-06', label: '1945', title: 'Nach dem Zweiten Weltkrieg',
    text: 'Fast ganz Afrika steht unter europäischer Herrschaft. Nur Ägypten, Äthiopien, Liberia und das von einer weißen Minderheit regierte Südafrika sind formal unabhängig. Belgien herrscht über den Kongo, Portugal über Angola.',
    src: ['cia1962', 'westad'],
    events: [
      { at: 'leopoldville', ti: 'Belgisch-Kongo', d: '1908–1960', tx: 'Belgien übernahm den Kongo 1908 vom König Leopold II. Bis 1960 bildete die Kolonialverwaltung kaum afrikanische Führungskräfte aus.', src: ['reybrouck', 'schmidt'] },
      { at: 'luanda', ti: 'Portugiesisch-Angola', d: 'bis 1975', tx: 'Portugal betrachtete Angola als „Überseeprovinz“ und lehnte eine Unabhängigkeit ab.', src: ['marcum'] },
    ],
    rel: [],
  },
  {
    id: '1960', t: '1960-07', label: 'Juli 1960', title: 'Unabhängigkeit und Kongo-Krise',
    text: 'Am 30. Juni 1960 wird der Kongo unabhängig. Nach einer Meuterei der Armee schickt Belgien Truppen, Katanga spaltet sich ab. Die UNO entsendet die ONUC, die Sowjetunion liefert Lumumba Transportmittel.',
    src: ['ms-congo', 'onuc', 'res143'],
    region: { Katanga: 'sec' },
    events: [
      { at: 'leopoldville', ti: 'Unabhängigkeit', d: '30.06.1960', tx: 'Kasavubu wird Präsident, Lumumba Premierminister. Lumumba hält eine scharf antikoloniale Rede.', src: ['ms-congo', 'lumumba'] },
      { at: 'thysville', ti: 'Meuterei der Force Publique', d: '05.07.1960', tx: 'Afrikanische Soldaten meutern gegen ihre belgischen Offiziere. Die Krise beginnt.', src: ['ms-congo'] },
      { at: 'elisabethville', ti: 'Sezession Katangas', d: '11.07.1960', tx: 'Moïse Tshombe erklärt die Bergbauprovinz für unabhängig, gestützt von belgischen Offizieren und Bergbauinteressen.', src: ['ms-congo', 'schmidt'] },
      { at: 'bakwanga', ti: 'Sezession Süd-Kasais', d: 'August 1960', tx: 'Albert Kalonji spaltet Süd-Kasai ab. Der Angriff der Regierungstruppen mit sowjetischen Transportmitteln fordert viele zivile Opfer.', src: ['ms-congo', 'namikas'] },
    ],
    rel: [
      { from: 'bruessel', to: 'leopoldville', k: 'mil', l: 'Belgische Truppen landen ohne Zustimmung der Regierung', src: ['ms-congo', 'res143'] },
      { from: 'bruessel', to: 'elisabethville', k: 'eco', l: 'Belgische Bergbauinteressen stützen die Sezession Katangas', src: ['schmidt'] },
      { from: 'newyork', to: 'leopoldville', k: 'un', l: 'ONUC: bis zu fast 20.000 UN-Soldaten', src: ['onuc', 'res143'] },
      { from: 'moskau', to: 'leopoldville', k: 'mil', l: 'Sowjetische Transportflugzeuge, Lastwagen und Techniker für Lumumba', src: ['ms-congo', 'namikas'] },
      { from: 'washington', to: 'leopoldville', k: 'pol', l: 'CIA: Pläne gegen Lumumba, ab September Geld für Mobutu', src: ['dulles', 'frus23-19'] },
    ],
  },
  {
    id: '1961', t: '1961-01', label: 'Januar 1961', title: 'Mobutus Putsch und Lumumbas Tod',
    text: 'Seit Mobutus Putsch im September 1960 ist Lumumba entmachtet. Am 17. Januar 1961 wird er nach Katanga gebracht und dort erschossen. Katanga bleibt abgespalten, die Sowjetunion hat ihren Zugang verloren.',
    src: ['frus23-1', 'kamer'],
    region: { Katanga: 'sec' },
    events: [
      { at: 'leopoldville', ti: 'Putsch Mobutus', d: '14.09.1960', tx: 'Generalstabschef Mobutu übernimmt mit einem „Kollegium der Kommissare“ die Macht und weist die sowjetischen Diplomaten aus.', src: ['ms-congo', 'frus23-1'] },
      { at: 'elisabethville', ti: 'Ermordung Lumumbas', d: '17.01.1961', tx: 'Lumumba, Mpolo und Okito werden von katangischen Soldaten erschossen, in Anwesenheit belgischer Offiziere.', src: ['frus23-1', 'kamer', 'dewitte'] },
      { at: 'ndola', ti: 'Tod Hammarskjölds', d: '17./18.09.1961', tx: 'Der UN-Generalsekretär stirbt bei einem Flugzeugabsturz. Ein UN-Bericht hält 2017 einen Angriff für plausibel.', src: ['othman'] },
    ],
    rel: [
      { from: 'washington', to: 'leopoldville', k: 'pol', l: 'CIA finanziert Mobutu und die von ihm eingesetzte Regierung', src: ['frus23-19', 'frus23-1'] },
      { from: 'bruessel', to: 'elisabethville', k: 'mil', l: 'Belgische Offiziere und Berater in Katanga', src: ['kamer', 'schmidt'] },
      { from: 'newyork', to: 'leopoldville', k: 'un', l: 'ONUC bleibt im Land', src: ['onuc'] },
      { from: 'moskau', to: 'leopoldville', k: 'pol', l: 'Sowjetunion unterstützt Lumumba nur noch rhetorisch', src: ['khrushchev', 'namikas'] },
    ],
  },
  {
    id: '1965', t: '1965-11', label: 'November 1965', title: 'Aufstände und Mobutus zweiter Putsch',
    text: 'Katanga ist seit 1963 wieder Teil des Kongo. 1964 erheben sich im Osten Anhänger Lumumbas. USA und Belgien helfen der Regierung militärisch. Am 25. November 1965 macht sich Mobutu zum Präsidenten.',
    src: ['ms-congo', 'frus23', 'onuc'],
    events: [
      { at: 'stanleyville', ti: 'Simba-Aufstand und „Dragon Rouge“', d: '1964', tx: 'Rebellen erobern im August 1964 Stanleyville. Im November 1964 landen belgische Fallschirmjäger aus US-Flugzeugen.', src: ['ms-congo', 'frus23-334'] },
      { at: 'leopoldville', ti: 'Mobutu wird Präsident', d: '25.11.1965', tx: 'Mobutu putscht ein zweites Mal und regiert bis 1997.', src: ['ms-congo', 'frus23-1'] },
    ],
    rel: [
      { from: 'washington', to: 'leopoldville', k: 'mil', l: 'Paramilitärische und Luftunterstützung der USA', src: ['frus23-1'] },
      { from: 'bruessel', to: 'stanleyville', k: 'mil', l: 'Belgische Fallschirmjäger (Operation Dragon Rouge)', src: ['ms-congo', 'frus23-334'] },
      { from: 'havanna', to: 'fizi', k: 'mil', l: 'Kubanische Gruppe unter Che Guevara bei den Aufständischen im Osten (1965)', src: ['nsa67'] },
    ],
  },
  {
    id: '1975', t: '1975-11', label: 'November 1975', title: 'Angolas Unabhängigkeit im Krieg',
    text: 'Nach der Nelkenrevolution in Portugal zerbricht die Übergangsregierung von Alvor. MPLA, FNLA und UNITA kämpfen um Luanda. Zaire, China, die USA, Südafrika, die Sowjetunion und Kuba greifen ein.',
    src: ['ms-angola', 'alvor', 'nsa67'],
    events: [
      { at: 'luanda', ti: 'Unabhängigkeit Angolas', d: '11.11.1975', tx: 'Agostinho Neto (MPLA) ruft in Luanda die Volksrepublik aus. Portugal zieht am selben Tag ab.', src: ['ms-angola'] },
      { at: 'quifangondo', ti: 'Kämpfe vor Luanda', d: 'November 1975', tx: 'FNLA-Truppen und zairische Einheiten rücken von Norden auf Luanda vor und werden zurückgeschlagen.', src: ['ms-angola', 'gleijeses1'] },
      { at: 'huambo', ti: 'Zentrum der UNITA', d: '1975', tx: 'Jonas Savimbis UNITA stützt sich auf das Ovimbundu-Hochland. FNLA und UNITA rufen hier einen Gegenstaat aus.', src: ['ms-angola', 'marcum'] },
    ],
    rel: [
      { from: 'washington', to: 'huambo', k: 'mil', l: 'Verdeckte US-Waffenhilfe für FNLA und UNITA (genehmigt am 27.07.1975)', src: ['fordapproval', 'ms-angola'] },
      { from: 'kinshasa', to: 'quifangondo', k: 'mil', l: 'Zairische Truppen kämpfen an der Seite der FNLA', src: ['ms-angola'] },
      { from: 'peking', to: 'kinshasa', k: 'mil', l: 'Chinesische Militärausbilder für die FNLA', src: ['ms-angola'] },
      { from: 'pretoria', to: 'huambo', k: 'mil', l: 'Südafrikanische Invasion ab Oktober 1975', src: ['ms-angola', 'gleijeses1'] },
      { from: 'moskau', to: 'luanda', k: 'mil', l: 'Sowjetische Ausbildung und Waffen für die MPLA', src: ['ms-angola', 'westad'] },
      { from: 'havanna', to: 'luanda', k: 'mil', l: 'Kubanische Kampftruppen, entschieden am 4.11.1975', src: ['nsa67', 'neto1975'] },
    ],
  },
  {
    id: '1988', t: '1988-12', label: 'Dezember 1988', title: 'Verhandlungen am Ende des Kalten Krieges',
    text: 'Nach den Kämpfen um Cuito Cuanavale unterzeichnen Angola, Kuba und Südafrika am 22. Dezember 1988 in New York Abkommen über den Abzug von 50.000 kubanischen Soldaten und die Unabhängigkeit Namibias.',
    src: ['unavem', 'bpb2022'],
    events: [
      { at: 'cuito', ti: 'Cuito Cuanavale', d: '1987–1988', tx: 'Größte Schlacht des Krieges. Wer sie gewann, ist umstritten.', src: ['gleijeses2'] },
      { at: 'newyork', ti: 'New Yorker Abkommen', d: '22.12.1988', tx: 'Dreiseitiges Abkommen Angola–Kuba–Südafrika; UNAVEM überwacht den kubanischen Abzug bis Mai 1991.', src: ['unavem'] },
      { at: 'windhoek', ti: 'Weg zur Unabhängigkeit Namibias', d: '1988–1990', tx: 'Südafrika akzeptiert den UN-Plan nach Resolution 435 (1978). Namibia wird 1990 unabhängig.', src: ['unavem'] },
    ],
    rel: [
      { from: 'havanna', to: 'luanda', k: 'mil', l: 'Rund 50.000 kubanische Soldaten in Angola', src: ['unavem'] },
      { from: 'moskau', to: 'luanda', k: 'mil', l: 'Sowjetische Waffenlieferungen an die Regierung', src: ['anderson', 'gleijeses2'] },
      { from: 'washington', to: 'cuito', k: 'mil', l: 'US-Waffenhilfe für die UNITA seit Mitte der 1980er-Jahre', src: ['bpb2022'] },
      { from: 'pretoria', to: 'cuito', k: 'mil', l: 'Südafrikanische Truppen unterstützen die UNITA', src: ['bpb2022', 'gleijeses2'] },
      { from: 'newyork', to: 'luanda', k: 'un', l: 'UNAVEM I überwacht den Abzug der Kubaner', src: ['unavem'] },
    ],
  },
];
