# Scriptura — Codex Scripturarum

Nabouw (in Vibe) van de Figma Make-prototype "Create Immersive Scripture Reader (Copy)"
(`figma.com/make/BsF2WCPGLbLzIpoXv9Kpnj`). Nederlandstalige, onderdompelende
bijbel-leeservaring in het "handschriftrollen"-thema. Geen build-stap, geen
dependencies — plain HTML/CSS/JS.

## Runnen

Open `index.html` direct in een browser, of serveer lokaal (loopback):

```
cd scriptura
python3 -m http.server 8000
# -> http://localhost:8000
```

## Wat er in zit (overgenomen uit het Figma-ontwerp)

- Topbalk: brand "Scriptura / CODEX SCRIPTURARUM", **Kaarslicht**-schakelaar
  (warme gloed over de donkere achtergrond), **Index & Canon**-knop (sidebar
  in/uitklappen).
- Sidebar INDEX: zoekveld ("Zoek boeken, psalmen, profeten..."), canon-chips
  (Oude Testament / Nieuwe Testament / Apocriefen), categorieën
  (Wet (Thora), Historisch, Poëtisch & Wijsheid, Profeten, Evangeliën,
  Handelingen & Brieven, Openbaring, Apocriefen) en 75 boeken met meta
  "N Hfdst. — ~x,x Rollen" + leesvoortgang.
- Bibliotheek-weergave: boekkaart ("BOEK I — Genesis (Bereshit)"), paneel
  **ACTIEVE HANDSCHRIFTROL** met voortgangsbalk ("Actieve Sectie — 24% Gelezen"
  bij de startsituatie, zoals in het Figma-scherm), huidige hoofdstuk
  ("Hoofdstuk 12: De rooping van Abram"), **KIES HOOFDSTUKROL**-grid
  (1–50, 5 kolommen; states: voltooid = brons met ✓, huidig = goud kader,
  legenda "Voltooid » Huidig") en kaart **LAATSTE INSCHRIJVING**
  ("Genesis 12:1-18") met knop "HERHAAL >".
- Rol-weergave: hoofdstuktekst als perkamentrol met versnummers, voor/volgende
  hoofdstuk, "Markeer als gelesen" (werkt progressie + laatste inschrijving bij).
- Index-weergave: alle rollen in één overzicht.
- Audio-weergave: leest de actieve sectie voor via de browser-stem (nl-NL).
- Onderbalk: Bibliotheek | Rol | Index | Audio.
- Kleurpalet uit het Figma-scherm: bg `#160c02`/`#1c1105`, panelen
  `#25190b`/`#291d0f`/`#332717`, goud `#ffb963`/`#f2be71`, crème `#ffddb9`,
  rood `#8b2624`, brons `#6f4632`.
- Status (kaarslicht, geopende boeken, gelezen hoofdstukken, huidige sectie,
  laatste inschrijving) wordt bewaard in `localStorage`.

## Tekst

De meegeleverde tekst is Statenvertaling (public domain): Genesis 12,
Psalm 23 en Johannes 3. Hoofdstukken zonder tekst tonen de lege state
"Deze sectie is nog niet ingeschreven in deze rol."

## Bestanden

- `index.html` — shell
- `styles.css` — kaarslicht-thema
- `data.js` — canonus/boeken/hoofdstuk titels/tekst/startsituatie
- `app.js` — rendering, state, interacties
