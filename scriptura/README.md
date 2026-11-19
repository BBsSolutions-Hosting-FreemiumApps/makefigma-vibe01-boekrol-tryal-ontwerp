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
- Bibliotheek-weergave "Het Heilig Scriptorium" (1-op-1 het Figma-scherm):
  hero-kop met intro ("Breng uw heilige teksten tot leven op handgemaakte
  antieke perkamentrollen bij warm kaarslicht."), paneel **HANDSCHRIFT
  INSCHRIJFKAMER — Nieuwe Schrift Inschrijven** met format-chips (PDF Codex,
  EPUB Boek, Platte Tekst TXT, USFM Bijbel), knop "BLADER IN
  APPARAATHANDSCHRIFTEN" (demo-melding: inschrijven niet actief), link "Of
  schrijf direct eigen tekst op perkament", **HISTORISCHE
  SCHRIJVERSVOORINSTELLINGEN** (Statenvertaling 1637, Leuvense Bijbel 1548,
  Septuaginta (LXX)), drie rollen-kaarten ("THORA CODEX — ROL I / Het Boek
  Genesis (Bereshit) — 38% Ontrold — Hervat lezen", "Het Evangelie volgens
  Johannes — 72% Ontrold", "De Psalmen van David — 15% Ontrold") met
  direct-doorknoppen naar de juiste rollen, **SCHRIJVERSWAAKZAAMHEID** met
  statistieken (24 Hoofdstukken Ingeschreven / 18u Meditatietijd /
  14 Dagen Waakstreak) en slotmotto Psalm 119:105.
- Boek-weergave (via sidebar of Index): boekkaart ("BOEK I — Genesis
  (Bereshit)"), paneel **ACTIEVE HANDSCHRIFTROL** met voortgangsbalk,
  **KIES HOOFDSTUKROL**-grid (1–50, 5 kolommen; states: voltooid = brons
  met ✓, huidig = goud kader, legenda "Voltooid » Huidig") en kaart
  **LAATSTE INSCHRIJVING** met knop "HERHAAL >".
- Rol-weergave: hoofdstuktekst als perkamentrol met versnummers, voor/volgende
  hoofdstuk, "Markeer als gelezen" (werkt progressie + laatste inschrijving bij).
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
- `data.js` — canonus/boeken/hoofdstuk titels/tekst/scriptorium-content
- `app.js` — rendering, state, interacties
