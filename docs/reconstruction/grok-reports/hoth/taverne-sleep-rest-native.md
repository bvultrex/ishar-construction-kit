# Ishar 2 – Native Gegenprüfung: Taverne Übernachten / Ausruhen (`TAVERNE.IO` + `MAIN.IO`)

Stand: Native DOSBox-Gegenprüfung von `TAVERNE.IO` und `MAIN.IO` (Uhr-Tick) gegen Nachtrag 74 (`taverne-sleep-rest-contract.md`) und einen privaten Kit-Export von Commit `f2a77b9` (ohne Änderung am gemeinsamen Checkout). Alle Startwerte der geprüften Spielstände sind **mit Patch** auf einer privaten Arbeitskopie erzeugt; Rohsaves und Screenshots verbleiben privat. Alle Aussagen tragen Evidenzlabels (`known` / `suspected` / `unknown`), mit eigenem Verdikt je Prüffall.

---

## 1. Rahmenbedingungen & Integrität (`known`)

- **Umgebung:** Originales Ishar 2 (DOS) in einer isolierten DOSBox-Instanz (`cycles=fixed 25000`), nach Abschluss sauber beendet.
- **Originale unverändert (`known`):** Alle 311 Originaldateien wurden vor und nach den Läufen per SHA-256 geprüft; die Prüfliste ist hash-identisch (`07f458f3cb65`).
- **Taverne & UI-Einstieg (`known`):** Geprüft in der bekannten Referenz-Taverne mit Parameter `t = 2` (erwarteter Zimmerpreis `900 + 80 * 2 = 1060`). Klick auf Option 3 (Übernachten) bei `(195, 131)`, Bestätigung `ok` bei `(272, 131)` bzw. Abbruch `exit` bei `(304, 131)`, Schließen von Meldungen bei `(150, 131)`, Verlassen der Taverne bei `(287, 60)`.
- **Save/Reload-Verfahren (`known`):** Jeder gepatchte Spielstand `SW-TSLk` wurde nativ geladen, die Aktion ausgeführt, als neuer Spielstand `SW-TSLkN` gespeichert, danach erneut geladen und unmittelbar als `SW-TSLkR` gespeichert. Bei allen fünf Läufen zeigten sich zwischen `N` und `R` exakt **0 fachliche Abweichungen** (nur der normale Uhr-Tick-Fortschritt an `Save 44..49`).

---

## 2. Prüfergebnisse je Fall (alle Startwerte „mit Patch“)

### Fall 1a — Standard-Übernachten ohne Tageswechsel, Zwei-Pass-Zahlung & Regeneration (`SW-TSL1`) — **Verdikt: `known` (vertragskonform)**

- **Eingang `SW-TSL1` (`67e95e986853`, alle Werte mit Patch):**
  - Zeit: Tag `3` (`Save 46`), Stunde `8` (`Save 44`), Tick `0` (`Save 48`).
  - 5 besetzte Slots `c0..c4`, alle Charakter-IDs außerhalb `{10, 15, 21, 28}` (Auslöser A ausgeschlossen), alle Affinitäten `Save 7356+5e+f = 20` (Auslöser B ausgeschlossen).
  - Gold `(T, E)`: `c0=(0,300)`, `c1=(0,50)`, `c2=(1,100)`, `c3=(0,100)`, `c4=(0,300)` (Summe `1850 >= 1060`).
  - HP / MaxHP: `c0=10/35`, `c1=27/30`, `c2=20/43`, `c3=30/30`, `c4=15/20`.
  - Food (`Save 1326+c`): `[40, 90, 85, 100, 0]`.
  - Balken `Save 1321+c`: `[20, 60, 50, 100, 0]`.
- **Beobachtung nativ (`SW-TSL1N`, `770719631f81`, Reload `SW-TSL1R`, `382c087d30ea`):**
  - **Bestätigungsdialog (`-24`):** zeigt Zimmerpreis `1060` (`900 + 80 * 2`, `known`).
  - **Zeitfortschritt:** Unmittelbar nach `ok` springt die Anzeige von Stunde `8` auf Stunde `16` (effektiv `+8` Stunden über `Save 44 += 7`, `Save 48 = 999` und den ersten `MAIN.IO`-Tick `+1`). Im Save `SW-TSL1N`: Tag `3`, Stunde `16`, Tick `750` (inkl. normaler Laufzeit-Ticks bis zum Speichern).
  - **Zwei-Pass-Zahlung (`N = 5`, `share = trunc(1060/5) = 212`):**
    - Pass 1: `c0: 300 -> 88`, `c1: 50 -> 0` (Defizit `162`), `c2: 1100 -> 888` (inkl. Tausender-Borgen `(1,100) -> (0,888)`), `c3: 100 -> 0` (Defizit `112`), `c4: 300 -> 88`; Restschuld `274`.
    - Pass 2 in Slot-Reihenfolge: `c0: 88 -> 0` (Restschuld `186`), `c2: 888 -> 702` (Restschuld `0`), `c4` bleibt `88`.
    - Endgold im Save: `[(0,0), (0,0), (0,702), (0,0), (0,88)]` (Summe abgebucht = `1060`, bytegleich zum Vertrag).
  - **Regeneration:**
    - Food (`+15`, Cap `100`): `[55, 100, 100, 100, 15]` (normal, über Cap, exakt auf Cap, bereits auf Cap, ab `0`).
    - `Save 1321+c` (`+50`, Cap `100`): `[70, 100, 100, 100, 50]`.
    - HP (`+ trunc((MaxHP - HP) / 5)`): `[15 (+5), 27 (+0 bei Differenz 3), 24 (+4 bei Differenz 23), 30 (+0), 16 (+1 bei Differenz 5)]`.
  - **Keine unerwarteten Party-Writes:** Im Bereich `0..1999` ändern sich exakt die 23 erwarteten Bytes (Uhr, HP, Gold, `1321+c`, Food). Mana, Status-Icons, Pending-Schaden und Inventar bleiben unverändert.
  - **Save/Reload (`N -> R`):** 3 geänderte Bytes (nur normaler Uhrfortschritt `16h 750t -> 17h 336t`), 0 Fachdiffs.

---

### Fall 1b — Tageswechsel-Wrap über Mitternacht (`SW-TSL2`) — **Verdikt: `known` (vertragskonform)**

- **Eingang `SW-TSL2` (`5df885916b9b`, alle Werte mit Patch):**
  - Zeit: Tag `5`, Stunde `20`, Tick `0`.
  - Gold: `c0=(2,0)`, `c1..c4=(0,0)`.
  - HP / MaxHP: `c0=20/40`, `c1..c4=30/30`; Food: `[90, 50, 50, 50, 50]`; `Save 1321+c`: `[60, 40, 40, 40, 40]`; alle Affinitäten `20`.
- **Beobachtung nativ (`SW-TSL2N`, `1023183baac7`, Reload `SW-TSL2R`, `8e3f6a7f9271`):**
  - **Tageswechsel-Wrap (`known`):** Unmittelbar nach `ok` zeigt das Spiel Tag `6`, Stunde `4` (`20 + 8 = 28 -> Save 46 = 5 + 1 = 6, Save 44 = 28 - 24 = 4`). Im Save `SW-TSL2N`: Tag `6`, Stunde `4`, Tick `757`.
  - **Zahlung (`known`):** `c0` zahlt über Pass 1 (`212`) und Pass 2 (`848`) den vollen Betrag `1060` mit doppeltem Tausender-Borgen: `(2,0) -> (0,940)`.
  - **Regeneration (`known`):** `c0` auf `HP=24, Food=100, 1321=100`; `c1..c4` auf `HP=30, Food=65, 1321=90`.
  - **Nebenbeobachtung beim Tageswechsel (`known` als Byte-Änderung, Ursache `suspected`):** Zusätzlich zu den 18 erwarteten Zeit-/Zahlungs-/Regenerations-Bytes änderten sich beim Mitternachts-Überlauf die Offsets `91` und `93` (`1 -> 3`) sowie `6850` und `7409` (vermutlich tagesabhängige Welt-/Timer-Felder in `MAIN.IO`, nicht direkt aus `TAVERNE.IO`).
  - **Save/Reload (`N -> R`):** 3 geänderte Bytes (nur normaler Uhrfortschritt `4h 757t -> 5h 342t`), 0 Fachdiffs.

---

### Fall 2a — Ablehnung bei zu wenig Gold (`Preis − 1 = 1059`, `SW-TSL3`) — **Verdikt: `known` (vertragskonform)**

- **Eingang `SW-TSL3` (`bd3b72c6f507`, alle Werte mit Patch):**
  - Zeit: Tag `4`, Stunde `10`, Tick `0`.
  - Gold: `[(0,200), (0,200), (0,200), (0,200), (0,259)]` (Summe `1059 = Preis - 1`).
  - Alle Slots `HP=20/40`, `Food=50`, `Save 1321+c=30`.
- **Beobachtung nativ (`SW-TSL3N`, `1f6deb5a5d45`, Reload `SW-TSL3R`, `3c2379478855`):**
  - Beim Klick auf Option 3 erscheint unmittelbar die Ablehnungsmeldung (Meldungs-ID `-21`); kein Bestätigungsdialog `-24`.
  - **Exakt 0 Fachwrites:** Über alle 8359 Save-Bytes ändern sich nur 3 Bytes (`45, 48, 49` — normaler Laufzeit-Uhrfortschritt `10h 0t -> 11h 273t`, kein `+8`-Stunden-Sprung). Gold, Tag, HP, Food, `Save 1321+c`, Klassen und Inventare sind zu 100 % unverändert.
  - **Save/Reload (`N -> R`):** 2 geänderte Bytes (nur Ticks `11h 273t -> 11h 862t`), 0 Fachdiffs.

---

### Fall 2b — Abbruch im Bestätigungsdialog (`-24 -> exit`, `SW-TSL4`) — **Verdikt: `known` (vertragskonform)**

- **Eingang `SW-TSL4` (`dfa90b7c304f`, alle Werte mit Patch):**
  - Zeit: Tag `4`, Stunde `10`, Tick `0`; ausreichend Gold: `[(2,0), (0,200), (0,200), (0,200), (0,200)]` (Summe `2800 >= 1060`); alle Slots `HP=20/40`, `Food=50`, `Save 1321+c=30`.
- **Beobachtung nativ (`SW-TSL4N`, `019874795781`, Reload `SW-TSL4R`, `64ed885f25c5`):**
  - Nach Klick auf Option 3 erscheint Bestätigungsdialog `-24` (`1060`); Klick auf `exit` bei `(304, 131)` kehrt ohne weitere Meldung ins Tavernen-Menü zurück.
  - **Exakt 0 Fachwrites:** Über alle 8359 Save-Bytes ändern sich nur 3 Bytes (`45, 48, 49` — normaler Laufzeit-Uhrfortschritt `10h 0t -> 11h 280t`, kein `+8`-Stunden-Sprung). Alle fachlichen Felder bleiben bytegleich unverändert.
  - **Save/Reload (`N -> R`):** 2 geänderte Bytes (nur Ticks `11h 280t -> 11h 866t`), 0 Fachdiffs.

---

### Fall 3 — Deterministisches Nacht-Ereignis (Auslöser B, `SW-TSL5`) — **Verdikt: `known` (Rucksack-Diebstahl & Reihenfolge bestätigt; konkreter Persistenz-Befund zu `Save 1276+d` + Aufräum-Writes)**

- **Eingang `SW-TSL5` (`a437f4081d32`, alle Werte mit Patch):**
  - Zeit: Tag `4`, Stunde `10`, Tick `0`; Gold `c0=(2,0)`, `c1..c4=(0,0)`; alle Slots `HP=20/40`, `Food=50`, `Save 1321+c=30`.
  - Auslöser A ausgeschlossen (alle Charakter-IDs außerhalb `{10, 15, 21, 28}`).
  - Auslöser B gezielt auf Slot `d = 1` gestellt: `Save 7356 + 5*1 + f = -2` (`0xfe`) für alle `f ∈ {0, 2, 3, 4}`; für `e ∈ {0, 2, 3, 4}` alle Affinitäten `20`.
  - Rucksack-Slots `0..8` (`Save 1036 + 30e + 2s`, alle mit Patch):
    - `c0`: `[9, -30, -56, 0, ...]` (Gegenprobe außerhalb `-56..-20`, erster Treffer `-30`, zweiter Treffer `-56`)
    - `c1` (Deserteur `d=1`): `[-30, 0, ...]` (Eigenrucksack-Kontrolle)
    - `c2`: `[-20, -40, 0, ...]` (obere Grenze `-20`, zweiter Treffer `-40`)
    - `c3`: `[-57, -19, -56, -25, 0, ...]` (Randwerte knapp außerhalb `-57`/`-19`, untere Grenze `-56`, zweiter Treffer `-25`)
    - `c4`: `[9, 9, 0, ...]` (kein Treffer im Intervall)
- **Beobachtung nativ (`SW-TSL5N`, `00cbdcc1412e`, Reload `SW-TSL5R`, `de7b5f9b11af`):**
  - Nach Schließen von Meldung `-26` erscheint unmittelbar Meldung `-29` (Desertion); der Portrait-Platz von Slot `1` wird geleert. Zeit springt wie erwartet auf Tag `4`, Stunde `18` (im Save `18h 878t`).
  - **Rucksack-Diebstahl (`known`, 100 % vertragskonform inkl. Intervallgrenzen `[-56..-20]`):**
    - `c0`: `[9, 0, -56, ...]` (`9` blieb, `-30` gelöscht, zweiter Treffer `-56` blieb).
    - `c1`: `[-30, 0, ...]` (unberührt, da `e != d`).
    - `c2`: `[0, -40, ...]` (obere Grenze `-20` gelöscht, zweiter Treffer `-40` blieb).
    - `c3`: `[-57, -19, 0, -25, ...]` (`-57` und `-19` blieben, untere Grenze `-56` gelöscht, zweiter Treffer `-25` blieb).
    - `c4`: `[9, 9, ...]` (unverändert).
  - **Regeneration vor Desertion (`known`):** Auch Slot `c1` erhielt zuvor `Food: 50 -> 65` und `Save 1321+1: 30 -> 80`, während `c0, c2, c3, c4` zusätzlich `HP: 20 -> 24` erhielten.
  - **Persistenter Deserteur-Endzustand im Save (`known` — wichtige Präzisierung gegenüber Abschnitt 2.3 des statischen Vertrags):**
    - `Save 998..999` (`HP(1)`): `20 -> 0` (wie Vertrag).
    - `Save 1477` (`ID(1)`): `-> -1` (`0xff`, wie Vertrag).
    - **Abweichung im persistenten Endzustand:** `Save 1277` (`class(1)`) steht im gespeicherten Spielstand auf **`-1` (`0xff`)**, **nicht** auf `1`! Zusätzlich wurden `Save 988..989` (`Save 986 + 2*1`, von `4` auf `0`) und `Save 7124` (auf `0`) genullt.
    - **Einordnung (`suspected`):** `TAVERNE.IO` schreibt statisch `Save 1276+d = 1` und sendet anschließend Signal `22` an `0x0013`; der empfangende Aufräum-Handler (analog zur bereits bei toten Figuren beobachteten Slot-Räumung) überführt den geräumten Slot noch vor dem Speichern in den regulären Leerzustand `Save 1276+d = -1` (`0xff`) und nullt `Save 986+2d` sowie `Save 7124`. Für eine originalgetreue Save-Modellierung nach dem Nacht-Ereignis ist daher der Endwert `Save 1276+d = -1` (`0xff`) maßgeblich.
  - **Save/Reload (`N -> R`):** 3 geänderte Bytes (nur normaler Uhrfortschritt `18h 878t -> 19h 466t`), 0 Fachdiffs.

---

## 3. Abgleich mit Kit `f2a77b9` (`known`)

Prüfung im privaten Kit-Export von Commit `f2a77b9` (`src/lib/ishar/original-tavern.ts`, 87 Zeilen):
- **Vorhanden:** ausschließlich der Mahlzeit-Pfad (`originalTavernMealPrice` mit `500 + 40 * t`, `payOriginalTavernMeal`, `feedOriginalTavernParty` mit `+40` Food, `beginOriginalTavernMeal` mit `+1` Stunde / `ticks = 999`, `finishOriginalTavernMeal` inkl. Tageswechsel-Wrap).
- **Fehlend gegenüber nativem Original:**
  1. Kein Übernachten-Pfad (`odirb(0x12) == 3`), keine Preisformel `900 + 80 * t`, kein `+7`/`+8`-Stunden-Zeitfortschritt.
  2. Keine Übernachtungs-Regeneration (`Food +15` Cap `100`, `Save 1321+c +50` Cap `100`, `HP + trunc((MaxHP - HP) / 5)`).
  3. Keine Modellierung des Nacht-Ereignisses (Auslöser A/B, Rucksack-Diebstahl `[-56..-20]` und vollständige Slot-Räumung inkl. Endzustand `Save 1276+d = -1`, `Save 986+2d = 0`, `Save 7124 = 0`).

---

## 4. Offene Punkte (`unknown` / nicht in dieser Welle getestet)

- **Preis-Grenzwert `t = 14` (`2020`):** nicht-kanonisches Paar `(1, 1020)` laut Vertrag `0x001cd` (hier nur `t = 2` geprüft).
- **Auslöser A (`rnd(3) == 0` bei IDs `{10, 15, 21, 28}`):** stochastischer Pfad nicht nativ ausgelöst.
- **Tote besetzte Figur (`HP = 0, class != -1`) direkt in der Taverne:** wird beim Betreten über die Außenwelt bereits vorher durch die Hauptschleife geräumt; isolierte Prüfung ohne vorherige Außenwelt-Schritte bleibt offen.
- **Direkter RAM-Zwischenzustand `Save 1276+d = 1` vor Signal `22` an `0x0013`:** ohne Debugger nativ nicht direkt beobachtbar (`suspected`).
- **Tageswechsel-Nebenbytes `91, 93, 6850, 7409` (`SW-TSL2`):** genaue statische Herkunft in `MAIN.IO` offen (`suspected`).
