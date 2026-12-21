# Ishar 2: Waffen & Schilde im Handpanel — Native Abnahme

Stand: 2026-12-21 (UTC+1). Vergleichsbasis: Kit-Commit `f2a77b9` (privater Kit-Export; kein gemeinsamer Checkout berührt).
Evidenzstufen: **known** = im Originallauf direkt gemessen/belegt; **suspected** = aus Messung und Vertrag abgeleitet; **unknown** = nicht geprüft. Kein Gesamt-Grün; jeder Punkt trägt ein eigenes Verdikt.

**Bezeichner & Datenschutz:** Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes als 12-Zeichen-Präfix. Alle genannten Slot- und Rüstungswerte stammen aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Keine Figuren- oder Personennamen, keine Partypositionen, keine Box-Pfade. Alle 311 Originaldateien blieben vorher und nachher hash-identisch (**known**).

## 1. Referenzen

| Referenz | Fall | Eingangs-Hash | Nativ nach Aktion | Nativ nach Reload | Kit (`f2a77b9`) |
|---|---|---|---|---|---|
| `SW-HWSA` | (a1) Schild `−29` in Hand anlegen | `4ce3ed82c7b4` | `c9a6863bd3d7` | `59a8a56ea70b` | `5350d3b2e426` |
| `SW-HWSB` | (a2) Schild `−29` gegen Schild `−27` tauschen | `c799c6973c5e` | `e64c806eef74` | `61c1221854fc` | `f49e3b32c946` |
| `SW-HWSC` | (a3) Schild `−28` aus Hand ins Gepäck ablegen | `4064ae9fddd3` | `c6a64623fe76` | `760ad85ee0d3` | `71f9af6bec19` |
| `SW-HWSD` | (b) Zweihandwaffe `−114` bei belegter Gegenhand ablegen | `0ccc042ddc8e` | `a15a9b0aaf19` | `56bf37c17704` | `8240a5661dbc` |
| `SW-HWSE` | (c) Zweihandwaffe `−114` in Hand 10 ablegen | `97725f617f4c` | `c78cff52c314` | `55722d7989d0` | `1beec85460e0` |
| `SW-HWSF` | (d) Einhandwaffe `−116` gegen Einhandwaffe `−115` tauschen | `34dea14fccb9` | `e1e4f7275fb8` | `7b49c7e3af1d` | `c15e13a1c567` |

## 2. Gemeinsame Bedienung, Offsets und Vertrag (known)

- **Kalibrierte Spielkoordinaten (Maßstab 1:1):** Hände-Symbol Figur `c` = `(40+64c, 131)`; Hand 9 = `(26+64c, 167)`; Hand 10 = `(50+64c, 168)`; Porträt Figur `c` = `(32+64c, 170)` (bei geschlossenem Handpanel legt ein Porträt-Klick den Gegenstand im ersten freien Rucksackslot `0..8` ab, ohne Rüstungsänderung).
- **Save-Offsets (8359 Bytes, BE16 für 16-Bit-Wörter):** Inventar `1036 + 30c + 2s` (Rucksack `0..8`, Hand 9 = `+18`, Hand 10 = `+20`); Rüstung `1336 + c` (8-Bit).
- **Schild-Rüstungswerte laut Kit (`originalItemArmour` in `original-inventory-runtime.ts`):** `−29 → 6`, `−28 → 3`, `−27 → 2`, `−26 → 1`.
- **Waffenprofil laut `PARAM.IO` (`readOriginalWeaponProfile`):** `−114` ist zweihändig (`Feld 2 mod 10 === 2`), `−116` und `−115` sind einhändig; alle drei tragen Rüstungswert `0`.
- **Cursor-Leer-Nachweis:** Das Original verweigert das Speichern bei belegtem Mauszeiger; eine erfolgreiche Neuspeicherung direkt nach den UI-Schritten belegt zusammen mit dem Spielbild einen leeren Cursor (**known**).

## 3. Fall (a): Schilde aus `−29..−26` im Handpanel

### 3.1 Fall (a1) — `SW-HWSA` (Schild `−29` anlegen, Rüstung `+6`)
- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `0`, Hand 10 = `0`, Rüstung `1336 = 10`; Figur 1: Hand 9 = `−29`, Hand 10 = `0`, Rüstung `1337 = 20`.
- **UI-Aktionen:** Handpanels Figur 0 `(40, 131)` & Figur 1 `(104, 131)` öffnen → `(90, 167)` (entnimmt `−29` aus Figur 1 Hand 9) → `(26, 167)` (legt `−29` in Figur 0 Hand 9 an, Cursor leer) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (29 Bytes gesamt):**
  - Fachbytes (6 Bytes, deckungsgleich mit Kit): `1054..1055: 0→−29` (`0→255, 0→227`), `1084..1085: −29→0` (`255→0, 227→0`), `1336: 10→16` (`+6`), `1337: 20→14` (`−6`).
  - Nicht-Fachbytes (23 Bytes): Uhr `45, 49` sowie 21 Hintergrund-Akteursbytes (`3442..6653`) infolge Spieluhr-Fortschritt beim ersten Lauf nach dem Start (**suspected**).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`). Alle Fachbytes bleiben unverändert (**known**).
- **Mengen- und Rüstungsbilanz:** Genau ein Schild `−29` wandert Figur 1 Hand 9 → Figur 0 Hand 9; Gegenhände bleiben `0`; Rüstung Figur 1 `20→14 (−6)`, Figur 0 `10→16 (+6)`; Cursor leer (**known**).
- **Kit-Vergleich (`f2a77b9`, `takeOriginalInventoryItem` + `placeOriginalHandItem`):** Alle 6 Fachbytes bytegleich (**known**).
- **Verdikt (a1):** **known** — Anlegen von Schild `−29` in eine freie Hand (inkl. Entnahme aus Gegenfigur-Hand) stimmt im Original und im Kit `f2a77b9` in allen Fachbytes exakt überein.

### 3.2 Fall (a2) — `SW-HWSB` (Schild `−29` gegen Schild `−27` tauschen, Netto-Delta `+4`)
- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `−27`, Hand 10 = `0`, Rüstung `1336 = 10`; Figur 1: Hand 9 = `−29`, Hand 10 = `0`, Rüstung `1337 = 20`; Figur 2: Hand 9 = `0`, Hand 10 = `0`, Rüstung `1338 = 15`.
- **UI-Aktionen:** Handpanels Figur 0 `(40, 131)`, Figur 1 `(104, 131)`, Figur 2 `(168, 131)` öffnen → `(90, 167)` (hebt `−29` aus Figur 1 Hand 9) → `(26, 167)` (tauscht `−29` in Figur 0 Hand 9; Spielbild zeigt `−29` im Slot und `−27` am Cursor) → `(154, 167)` (legt `−27` in Figur 2 Hand 9 ab, Cursor leer) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (11 Bytes gesamt):**
  - Fachbytes (8 Bytes): `1055: 229→227` (Figur 0 Hand 9 `−27→−29`), `1084..1085: −29→0` (Figur 1 Hand 9 leer), `1114..1115: 0→−27` (Figur 2 Hand 9 = `−27`), `1336: 10→14` (Netto `+6 − 2 = +4`), `1337: 20→14` (`−6`), `1338: 15→17` (`+2`).
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`). Alle Fachbytes stabil (**known**).
- **Mengen- und Rüstungsbilanz:** Beide Schilde bleiben vollständig erhalten (`−29` bei Figur 0, `−27` bei Figur 2); Rüstungssumme über alle drei Figuren bleibt konstant (`10+20+15 = 45` → `14+14+17 = 45`); Cursor leer (**known**).
- **Kit-Vergleich (`f2a77b9`):** Alle 8 Fachbytes bytegleich; einziger Gesamtdiff sind 3 Uhrbytes (**known**).
- **Verdikt (a2):** **known** — Schild-gegen-Schild-Tausch im Handpanel berechnet das Netto-Rüstungsdelta (`+4`) und den Cursor-Tausch im Original und im Kit `f2a77b9` bytegleich.

### 3.3 Fall (a3) — `SW-HWSC` (Schild `−28` aus der Hand ins Gepäck ablegen, Rüstung `−3`)
- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `−28`, Hand 10 = `0`, Rüstung `1336 = 15`; Figur 1: Rucksack Slot 0 = `0`, Rüstung `1337 = 20`.
- **UI-Aktionen:** Handpanel Figur 0 `(40, 131)` öffnen (Handpanel Figur 1 bleibt geschlossen) → `(26, 167)` (entnimmt `−28` aus Figur 0 Hand 9) → `(96, 170)` (Klick auf Porträt Figur 1 legt `−28` in Rucksack Slot 0 ab, Cursor leer) → Panel Figur 0 schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (7 Bytes gesamt):**
  - Fachbytes (5 Bytes): `1054..1055: −28→0` (Figur 0 Hand 9 leer), `1066..1067: 0→−28` (Figur 1 Rucksack Slot 0 = `−28`), `1336: 15→12` (`−3`). Rüstung Figur 1 `1337 = 20` bleibt unverändert.
  - Restdiff gegen Kit (2 Bytes): ausschließlich Uhr (`45, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`). Alle Fachbytes stabil (**known**).
- **Mengen- und Rüstungsbilanz:** Schild `−28` wandert Figur 0 Hand 9 → Figur 1 Rucksack Slot 0; Figur 0 verliert exakt `3` Rüstungspunkte (`15→12`), Figur 1 erhält im Rucksack `+0` Rüstung; Cursor leer (**known**).
- **Kit-Vergleich (`f2a77b9`, `takeOriginalInventoryItem` + `placeOriginalInventoryItem` ohne `handSlot`):** Alle 5 Fachbytes bytegleich; einziger Gesamtdiff sind 2 Uhrbytes (**known**).
- **Verdikt (a3):** **known** — Ablegen eines Schildes aus der Hand zieht den Rüstungswert korrekt ab und lässt das Rucksack-Ziel ohne Rüstungsänderung, bytegleich zum Kit `f2a77b9`.

## 4. Fall (b): Zweihandwaffe bei belegter Gegenhand ablegen (`SW-HWSD`)

- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `0`, Hand 10 = `9` (Gegenhand belegt), Rüstung `1336 = 10`; Figur 1: Hand 9 = `−114`, Hand 10 = `−125`, Rüstung `1337 = 20`; Figur 2: Hand 9 = `0`, Hand 10 = `0`, Rüstung `1338 = 15` (neutrales Ablagefeld zum Speichern).
- **UI-Aktionen:** Handpanels Figur 0 `(40, 131)`, Figur 1 `(104, 131)`, Figur 2 `(168, 131)` öffnen → `(90, 167)` (hebt `−114` aus Figur 1 Hand 9, gibt dort Hand 10 `−125→0` frei) → `(26, 167)` (Klick mit `−114` auf freie Hand 9 von Figur 0 bei belegter Hand 10 = `9` → **Spielbild zeigt unveränderte Hand 9 = leer, Hand 10 = Code `9`, und Zweihandwaffe `−114` weiterhin am Cursor**) → `(154, 167)` (legt die weiterhin gehaltene `−114` in Figur 2 Hand 9 ab; dort wird Hand 10 = `−125` reserviert, Cursor leer) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (11 Bytes gesamt):**
  - Fachbytes (8 Bytes): `1084..1085: −114→0`, `1086..1087: −125→0` (Figur 1 geleert), `1114..1115: 0→−114`, `1116..1117: 0→−125` (Figur 2 angelegt). **Figur 0 Hand 9 (`1054..1055 = 0`), Figur 0 Hand 10 (`1056..1057 = 9`) und alle Rüstungsbytes `1336..1338` bleiben vollständig unverändert.**
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`). Alle Fachbytes stabil (**known**).
- **Mengen- und Rüstungsbilanz:** Zweihandwaffe `−114` bleibt nach dem abgelehnten Klick auf Figur 0 am Cursor (belegt sowohl durch das Zwischen-Spielbild als auch durch die nachfolgende erfolgreiche Ablage bei Figur 2); Figur 0 erhält keine Writes; Rüstung unverändert; Cursor am Ende leer (**known**).
- **Kit-Vergleich (`f2a77b9`):** `placeOriginalHandItem` liefert für den Klick auf Figur 0 Hand 9 `null` (Abbruch ohne Write); nach anschließender Ablage bei Figur 2 sind alle 8 Fachbytes bytegleich zum Original; einziger Gesamtdiff sind 3 Uhrbytes (**known**).
- **Verdikt (b):** **known** — Ablegen einer Zweihandwaffe in eine freie Hand bei belegter Gegenhand bricht im Original ohne Writes ab und behält die Waffe am Cursor, identisch zum Kit `f2a77b9`.

## 5. Fall (c): Zweihandwaffe in Hand 10 ablegen (`SW-HWSE`)

- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `0`, Hand 10 = `0`, Rüstung `1336 = 10`; Figur 1: Hand 9 = `−114`, Hand 10 = `−125`, Rüstung `1337 = 20`.
- **UI-Aktionen:** Handpanels Figur 0 `(40, 131)` & Figur 1 `(104, 131)` öffnen → `(90, 167)` (hebt `−114` aus Figur 1 Hand 9, gibt Figur 1 Hand 10 `−125→0` frei) → `(50, 168)` (legt `−114` in **Hand 10** von Figur 0 ab → Spielbild zeigt `−114` in Hand 10, schwarze Sperrfläche `−125` in **Hand 9** und leeren Pfeil-Cursor) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (10 Bytes gesamt):**
  - Fachbytes (8 Bytes): `1054..1055: 0→−125` (`0→255, 0→131`, Figur 0 **Hand 9** reserviert), `1056..1057: 0→−114` (`0→255, 0→142`, Figur 0 **Hand 10** = `−114`), `1084..1085: −114→0`, `1086..1087: −125→0` (Figur 1 geleert). Rüstungsbytes `1336..1337` unverändert.
  - Restdiff gegen Kit (2 Bytes): ausschließlich Uhr (`45, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`). Sowohl `−114` in Hand 10 als auch `−125` in Hand 9 bleiben über Save/Reload stabil (**known**).
- **Mengen- und Rüstungsbilanz:** Exakt eine Zweihandwaffe `−114` und eine Gegenhand-Reservierung `−125` wechseln von Figur 1 (`h9/h10`) spiegelbildlich zu Figur 0 (`h10/h9`); keine verwaiste Reservierung; Rüstung unverändert; Cursor leer (**known**).
- **Kit-Vergleich (`f2a77b9`):** Alle 8 Fachbytes bytegleich; einziger Gesamtdiff sind 2 Uhrbytes (**known**).
- **Verdikt (c):** **known** — Ablegen einer Zweihandwaffe in Hand 10 reserviert Hand 9 mit `−125` und bleibt über Save/Reload stabil, bytegleich zum Kit `f2a77b9`.

## 6. Fall (d): Einhandwaffe gegen andere Einhandwaffe tauschen (`SW-HWSF`)

- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `−115` (Einhandwaffe), Hand 10 = `9` (Gegenhand), Rüstung `1336 = 10`; Figur 1: Hand 9 = `−116` (Einhandwaffe), Hand 10 = `0`, Rüstung `1337 = 20`; Figur 2: Hand 9 = `0`, Hand 10 = `0`, Rüstung `1338 = 15` (neutrales Ablagefeld zum Speichern).
- **UI-Aktionen:** Handpanels Figur 0 `(40, 131)`, Figur 1 `(104, 131)`, Figur 2 `(168, 131)` öffnen → `(90, 167)` (hebt `−116` aus Figur 1 Hand 9) → `(26, 167)` (tauscht `−116` gegen `−115` in Figur 0 Hand 9; Spielbild zeigt `−116` in Figur 0 Hand 9, unveränderten Code `9` in Hand 10 und `−115` am Cursor) → `(154, 167)` (legt `−115` in Figur 2 Hand 9 ab, Cursor leer, keine `−125`-Reservierung) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (8 Bytes gesamt):**
  - Fachbytes (5 Bytes): `1055: 141→140` (Figur 0 Hand 9 `−115→−116`), `1084..1085: −116→0` (Figur 1 Hand 9 leer), `1114..1115: 0→−115` (Figur 2 Hand 9 = `−115`). Figur 0 Hand 10 (`9`), Figur 2 Hand 10 (`0`) und alle Rüstungsbytes `1336..1338` bleiben unverändert.
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`). Alle Fachbytes stabil (**known**).
- **Mengen- und Rüstungsbilanz:** Beide Einhandwaffen bleiben exakt erhalten (`−116` bei Figur 0, `−115` bei Figur 2); Gegenhand von Figur 0 bleibt `9`; keine Zweihand-Reservierung; Rüstung unverändert; Cursor leer (**known**).
- **Kit-Vergleich (`f2a77b9`):** Alle 5 Fachbytes bytegleich; einziger Gesamtdiff sind 3 Uhrbytes (**known**).
- **Verdikt (d):** **known** — Tausch einer Einhandwaffe gegen eine andere Einhandwaffe im Handpanel stimmt im Original und im Kit `f2a77b9` bytegleich überein.

## 7. Vergleichstabelle Original vs. Kit (`f2a77b9`)

| Fall | Referenz | Geprüfter Kernpunkt | Fachbytes Original vs. Kit | Reload-Stabilität | Abweichung | Verdikt |
|---|---|---|---|---|---|---|
| (a1) | `SW-HWSA` | Schild `−29` anlegen (`+6` Rüstung) / entnehmen (`−6`) | 6/6 bytegleich | stabil (nur 3 Uhrbytes) | keine | **known** |
| (a2) | `SW-HWSB` | Schild `−29` gegen `−27` tauschen (`+4` Netto) | 8/8 bytegleich | stabil (nur 2 Uhrbytes) | keine | **known** |
| (a3) | `SW-HWSC` | Schild `−28` aus Hand ins Gepäck ablegen (`−3`) | 5/5 bytegleich | stabil (nur 3 Uhrbytes) | keine | **known** |
| (b) | `SW-HWSD` | Zweihandwaffe `−114` bei belegter Gegenhand (`9`) | 8/8 bytegleich (Abbruch + Folgeablage) | stabil (nur 2 Uhrbytes) | keine | **known** |
| (c) | `SW-HWSE` | Zweihandwaffe `−114` in Hand 10 (`−125` in Hand 9) | 8/8 bytegleich | stabil (nur 3 Uhrbytes) | keine | **known** |
| (d) | `SW-HWSF` | Einhandwaffe `−116` gegen Einhandwaffe `−115` | 5/5 bytegleich | stabil (nur 2 Uhrbytes) | keine | **known** |

## 8. Offene Punkte (unknown)

- **Übrige Schild- und Rüstungscodes im Handpanel:** Code `−26` (`+1`), Tausch Schild gegen Nicht-Schild (z. B. Code `9` oder Waffe), sowie Code `−25` (im Kit bei Einzelablage Rüstung `+4`, im Tauschzweig durch die `−29..−26`-AND-Bedingung `0`) wurden in diesem Lauf nicht nativ geprüft (**unknown**).
- **8-Bit-Rüstungsrandfälle im Handpanel:** Überlauf über `255` bzw. Unterlauf unter `0` bei Schild-Anlegen/Ablegen/Tauschen im Handpanel (**unknown**).
- **Weitere Waffen-Kombinationen:** Zweihandwaffe gegen Zweihandwaffe tauschen, Zweihandwaffe in Hand 10 entnehmen (Freigabe von `−125` in Hand 9), Zweihandwaffe auf belegter Hand 9 bei gleichzeitig belegter Hand 10, sowie die übrigen 11 Zweihand- und 13 Einhand-Waffencodes aus `−116..−90` (**unknown**).
- **RAM-Zwischenreihenfolge:** Da DOSBox-X ohne Debugger läuft, ist die interne Write-Reihenfolge im RAM vor dem Speichern nicht direkt gemessen (**unknown**).
- **Browser-Abnahme im Kit-UI:** Dieser Lauf prüfte die Kit-Laufzeitfunktionen (`takeOriginalInventoryItem`, `placeOriginalInventoryItem`, `placeOriginalHandItem`) gegen native DOSBox-Saves; die interaktive Browser-Abnahme bleibt gesondert (**unknown**).
