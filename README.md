# Africa in the Cold War

Interaktive historische Online-Dokumentation: *Zwischen Unabhängigkeit und globalen Machtinteressen*.
Leitfrage: Inwiefern wurde die politische Entwicklung afrikanischer Staaten nach ihrer Unabhängigkeit durch die Machtinteressen der USA und der Sowjetunion während des Kalten Krieges beeinflusst? Untersucht am Beispiel des Kongo und Angolas. Leistungsnachweis Q3, Geschichte, Hessen.

## Aufbau
1. Afrika im Umbruch (mit Zeitleiste 1945–1991)
2. Der Kongo 1960–1965
3. Angola 1961–2002
4. Interaktiver historischer Atlas (3D-Globus, sechs Zeitpunkte)
5. Akteure und Interessen (Netzwerkdiagramm)
6. Vergleich Kongo – Angola
7. Historisches Urteil (Tatsache / Deutung / eigenes Urteil)
8. Quellenarchiv, Bildverzeichnis, Prüfprotokoll

## Technik
Vite, three.js (r187), d3-geo, Natural Earth. Inhalte stehen als semantisches HTML in `index.html`; Belege als `[[id]]` werden beim Bauen zu nummerierten Fußnoten (`vite.config.js`). Daten: `src/data/` (Quellen, Atlas, Zeitleiste, Akteure, Vergleich, Bilder).

```
npm install
npm run dev        # Entwicklung
npm run build      # erzeugt dist/
npx vite preview --port 4173 & npm test   # Browserprüfung (Desktop, Tablet, Smartphone, ohne WebGL)
```

Entscheidungen und Grenzen: [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md).
