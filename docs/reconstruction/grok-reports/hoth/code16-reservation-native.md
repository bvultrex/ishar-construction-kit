# Ishar 2: Effektcode 16 und Zweihand-Reservierung −125 — Native Abnahme

Stand: 2026-12-21 (UTC+1). Vergleichsbasis: Kit-Commit `f2a77b9` (privater Kit-Export; kein gemeinsamer Checkout berührt).
Evidenzstufen: **known** = im Originallauf direkt gemessen/belegt; **suspected** = aus Messung und Vertrag abgeleitet; **unknown** = nicht geprüft. Kein Gesamt-Grün; jeder Punkt trägt ein eigenes Verdikt.

**Bezeichner & Datenschutz:** Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes als 12-Zeichen-Präfix. Alle genannten Slot-, Zähler- und Akkumulatorwerte stammen aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Originaldateien blieben vorher und nachher hash-identisch (311/311 Dateien, **known**).

## 1. Referenzen

| Referenz | Bedeutung | Eingangs-Hash | Nativ nach Aktion | Nativ nach Reload | Kit (`f2a77b9`) |
|---|---|---|---|---|---|
| `SW-C16A` | Fall (a1): Stapel `−59×3` auf Handfeld Code `16` | `c401f3d326a8` | `2efa9527a09b` | `c1cdde58f209` | `bbcd02eaa0e8` |
| `SW-C16B` | Fall (a2): Stapel `−55×4` auf Handfeld Code `16` | `c17e2c9df32d` | `6530ac035e63` | `e75a6682f36d` | `4943d321914c` |
| `SW-C16C` | Fall (b): Stapel `−51×3` auf Handfeld Code `16` | `cbf419d78310` | `338215631f13` | `6e3a15bb32fa` | `3ec3c494eff6` |
| `SW-C16D` | Fall (c1/c2): Zweihandwaffe `−114` mit `−125` entnehmen & ablegen | `45c8c7ae02d0` | `9c811984c62a` | `3d45df93e6ff` | `171ebfe60397` |
| `SW-C16E` | Fall (c3): Zweihandwaffe `−114` mit `−125` gegen Code `9` tauschen | `968b33623083` | `215d5ffca88d` | `eea456ed18c6` | `14f61e59cb7a` |
| `SW-C16F` | Fall (c4, Zusatz): Stapel `−50×3` auf reserviertes Handfeld `−125` | `b7c3c0d13dff` | `1167d8d5840d` | `a3a7cc137e1f` | `31dfb2c15dd9` |

## 2. Gemeinsame Bedienung und Offsets (known)

- **Spielkoordinaten (Maßstab 1:1):** Hände-Symbol Figur `c` = `(40+64c, 131)`; Hand 9 = `(26+64c, 167)`; Hand 10 = `(50+64c, 168)`.
- **Save-Offsets (8359 Bytes, BE16 für 16-Bit-Wörter):** Effektakkumulatoren bei Offset `10..11` und `12..13` (signed BE16); Inventar `1036 + 30c + 2s` (Hand 9 = `+18`, Hand 10 = `+20`); Rüstung `1336 + c`; Stapelzähler `7629 + 20c + (Code + 59)` für Codes `−59…−40`.
- **Ganzstapel auf den Cursor:** Da ein einfacher Linksklick nur 1 Stück hebt, wird in `SW-C16A`/`B`/`C`/`F` zuerst Code `9` aus Figur 1 Hand 9 `(90, 167)` gehoben und mit dem Stapel in Figur 1 Hand 10 `(114, 168)` getauscht; dadurch liegt der volle Stapel am Cursor.
- **Cursor-Leer-Nachweis:** Das Original verweigert das Speichern mit belegtem Cursor; die erfolgreiche Neuspeicherung direkt nach der Aktion belegt zusammen mit dem Spielbild einen leeren Cursor (**known**).

## 3. Fall (a): Stapel `−59` und `−55` auf Handfeld mit Code `16`

### 3.1 Fall (a1) — `SW-C16A` (`−59×3` auf Code `16`)
- **Eingangs-Patch (mit Patch):** Offset `10..11 = 70`, Offset `12..13 = 50`; Figur 0: Rucksack Slot 0 = `−59` (Zähler `7629 = 2`), Hand 9 = `16`, Hand 10 = `0`; Figur 1: Hand 9 = `9`, Hand 10 = `−59` (Zähler `7649 = 3`).
- **UI-Aktionen:** Handpanel Figur 0 `(40, 131)` & Figur 1 `(104, 131)` öffnen → `(90, 167)` (hebt `9`) → `(114, 168)` (tauscht `9` gegen `−59×3`) → `(26, 167)` (Klick auf Code `16`) → Panels schließen → Speichern → Neuladen → sofort erneut speichern.
- **Byte-Diff Eingang → Nativ:**
  - Fachbytes (6 Bytes, deckungsgleich mit Kit): `12: 0→11`, `13: 50→234` (BE16 `50 → 3050`, Delta `+3000 = 3 × 1000`), `1085: 9→0`, `1086: 255→0`, `1087: 197→9` (Figur 1 Hand 9 = `0`, Hand 10 = `9`), `7649: 3→0` (Figur 1 Zähler `−59 = 0`).
  - Nicht-Fachbytes (21 Bytes): Uhr `45, 48, 49` sowie 18 Hintergrund-Akteursbytes (`3444..6652`) infolge längerer Standzeit zwischen zwei Kommandos (Spieluhr rückte um 3 Ticks vor, **suspected**).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`). Offset `12..13 = 3050`, Offset `10..11 = 70`, Code `16` und alle Inventar-/Zählerbytes bleiben unverändert (**known**).
- **Mengenbilanz:** Ausgang `2 + 3 = 5`. Figur 1 gibt `3` an Code `16` ab (umgewandelt in `+3000` auf Offset `12..13`, Cursor danach leer); Figur 0 behält `2` (Zähler `7629` unverändert), Slot `16` unverändert (**known**).
- **Kit-Vergleich (`f2a77b9`, `placeOriginalHandItem`):** Alle 6 Fachbytes bytegleich (**known**).
- **Verdikt (a1):** **known** — Original und Kit `f2a77b9` stimmen im Fachdiff (Offset `12..13 +3000`, Offset `10..11` unverändert, Cursor leer, Slot `16` und Empfänger-Zähler unverändert) exakt überein.

### 3.2 Fall (a2) — `SW-C16B` (`−55×4` auf Code `16`)
- **Eingangs-Patch (mit Patch):** Offset `10..11 = 70`, Offset `12..13 = 50`; Figur 0: Rucksack Slot 0 = `−55` (Zähler `7633 = 2`), Hand 9 = `16`; Figur 1: Hand 9 = `9`, Hand 10 = `−55` (Zähler `7653 = 4`).
- **UI-Aktionen:** Identisch zu (a1): `(40, 131)`, `(104, 131)`, `(90, 167)`, `(114, 168)`, `(26, 167)`, Panels schließen, Speichern, Neuladen, erneut speichern.
- **Byte-Diff Eingang → Nativ (9 Bytes gesamt):**
  - Fachbytes (6 Bytes): `10: 0→15`, `11: 70→230` (BE16 `70 → 4070`, Delta `+4000 = 4 × 1000`), `1085: 9→0`, `1086: 255→0`, `1087: 201→9`, `7653: 4→0`.
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`). Alle Fachbytes stabil (**known**).
- **Mengenbilanz:** Ausgang `2 + 4 = 6`. Figur 1 gibt `4` an Code `16` ab (`+4000` auf Offset `10..11`, Cursor leer); Figur 0 behält `2` (Zähler `7633` unverändert), Offset `12..13 = 50` unverändert, Slot `16` unverändert (**known**).
- **Kit-Vergleich (`f2a77b9`):** Alle 6 Fachbytes bytegleich; einziger Gesamtdiff sind 3 Uhrbytes (**known**).
- **Verdikt (a2):** **known** — Original und Kit `f2a77b9` stimmen im Fachdiff exakt überein.

## 4. Fall (b): Stapel `−51` auf Handfeld mit Code `16` (`SW-C16C`)

- **Eingangs-Patch (mit Patch):** Offset `10..11 = 70`, Offset `12..13 = 50`; Figur 0: Rucksack Slot 0 = `−51` (Zähler `7637 = 2`), Hand 9 = `16`; Figur 1: Hand 9 = `9`, Hand 10 = `−51` (Zähler `7657 = 3`).
- **UI-Aktionen:** `(40, 131)`, `(104, 131)`, `(90, 167)`, `(114, 168)` (hebt `−51×3`), `(26, 167)` (Klick auf Code `16`), Panels schließen, Speichern, Neuladen, erneut speichern.
- **Byte-Diff Eingang → Nativ (9 Bytes gesamt):**
  - Fachbytes (6 Bytes): `10: 0→255`, `11: 70→255` (BE16 `70 → −1` bzw. `0xFFFF`), `1085: 9→0`, `1086: 255→0`, `1087: 205→9`, `7657: 3→0`.
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`). Offset `10..11 = −1` und Offset `12..13 = 50` bleiben beim Reload unverändert (**known**).
- **Mengenbilanz:** Ausgang `2 + 3 = 5`. Alle `3` gehaltenen Einheiten `−51` werden beim Klick auf Code `16` verbraucht (Cursor leer), Offset `10..11` wird auf `−1` gesetzt (nicht addiert), Figur 0 behält `2` (Zähler `7637` unverändert), Slot `16` unverändert (**known**).
- **Kit-Vergleich (`f2a77b9`):** Alle 6 Fachbytes bytegleich; einziger Gesamtdiff sind 3 Uhrbytes (**known**).
- **Verdikt (b):** **known** — Original und Kit `f2a77b9` stimmen im Fachdiff exakt überein.

## 5. Fall (c): Zweihandwaffe `−114` und Reservierung `−125`

Laut `PARAM.IO`-Profil im Kit (`readOriginalWeaponProfile`) hat Waffencode `−114` den Typ `2` (`2 % 10 === 2`, zweihändig, Rüstungswert `0`).

### 5.1 Fall (c1/c2) — `SW-C16D` (Entnehmen bei gesetztem `−125` & Ablegen in leere Hände)
- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `0`, Hand 10 = `0`; Figur 1: Hand 9 = `−114`, Hand 10 = `−125`.
- **UI-Aktionen:** `(40, 131)`, `(104, 131)` → `(90, 167)` (entnimmt `−114` aus Figur 1 Hand 9; Spielbild zeigt sofortige Freigabe von Hand 10) → `(26, 167)` (legt `−114` in Figur 0 Hand 9; Spielbild zeigt sofortige schwarze Reservierung in Hand 10 und leerem Cursor) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (10 Bytes gesamt):**
  - Fachbytes (8 Bytes): `1054: 0→255, 1055: 0→142` (Figur 0 Hand 9 = `−114`), `1056: 0→255, 1057: 0→131` (Figur 0 Hand 10 = `−125`), `1084: 255→0, 1085: 142→0` (Figur 1 Hand 9 = `0`), `1086: 255→0, 1087: 131→0` (Figur 1 Hand 10 = `0`). Rüstungsbytes `1336/1337` unverändert.
  - Restdiff gegen Kit (2 Bytes): ausschließlich Uhr (`45, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Mengenbilanz:** Exakt eine Zweihandwaffe `−114` und eine zugehörige Gegenhand-Reservierung `−125` wandern von Figur 1 zu Figur 0; kein Verlust, keine Verdopplung, keine verwaiste `−125`-Reservierung (**known**).
- **Verdikt (c1/c2):** **known** — Entnehmen gibt `−125` frei, Ablegen setzt `−125` neu; Original und Kit `f2a77b9` sind in allen 8 Fachbytes identisch.

### 5.2 Fall (c3) — `SW-C16E` (Tausch von `−114`/`−125` gegen Code `9`)
- **Eingangs-Patch (mit Patch):** Figur 0: Hand 9 = `−114`, Hand 10 = `−125`; Figur 1: Hand 9 = `9`, Hand 10 = `0`; Figur 2: Hand 9 = `0`, Hand 10 = `0`.
- **UI-Aktionen:** `(40, 131)`, `(104, 131)`, `(168, 131)` → `(90, 167)` (hebt Code `9`) → `(26, 167)` (tauscht `9` in Figur 0 Hand 9, hebt `−114` auf Cursor; Spielbild zeigt sofortige Freigabe von Figur 0 Hand 10) → `(154, 167)` (legt `−114` in Figur 2 Hand 9 ab, setzt dort `−125`, Cursor leer) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (12 Bytes gesamt):**
  - Fachbytes (9 Bytes): `1054..1055: −114→9`, `1056..1057: −125→0` (Figur 0 Hand 10 freigegeben), `1085: 9→0` (Figur 1 Hand 9 leer), `1114..1115: 0→−114`, `1116..1117: 0→−125` (Figur 2 reserviert). Rüstungsbytes unverändert.
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`).
- **Mengenbilanz:** Code `9` wandert Figur 1 → Figur 0, Zweihandwaffe `−114` wandert Figur 0 → Figur 2, `−125` wird bei Figur 0 gelöscht und bei Figur 2 neu gesetzt; Cursor leer (**known**).
- **Verdikt (c3):** **known** — Tausch einer Zweihandwaffe gegen einen Nichtstapel gibt die Gegenhand-Reservierung `−125` sauber frei; Original und Kit `f2a77b9` sind in allen 9 Fachbytes identisch.

### 5.3 Fall (c4, Zusatz) — `SW-C16F` (Stapel `−50×3` auf das reservierte Handfeld `−125`)
- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `−50` (Zähler `7638 = 9`), Hand 9 = `−114`, Hand 10 = `−125`; Figur 1: Hand 9 = `9`, Hand 10 = `−50` (Zähler `7658 = 3`); Figur 2: Hand 9/10 = `0`.
- **UI-Aktionen:** `(40, 131)`, `(104, 131)`, `(168, 131)` → `(90, 167)` (hebt `9`) → `(114, 168)` (tauscht `9` gegen `−50×3`) → `(50, 168)` (Klick direkt auf das schwarze `−125`-Feld in Figur 0 Hand 10; Spielbild zeigt weiterhin `−50×2` am Cursor über dem reservierten Feld!) → `(154, 167)` (legt Rest `−50×2` in Figur 2 Hand 9 ab, Cursor leer) → Panels schließen → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (11 Bytes gesamt):**
  - Fachbytes (8 Bytes): `1085: 9→0`, `1086..1087: −50→9`, `1114..1115: 0→−50`, `7638: 9→10` (frühe Mengenbuchung `+1` bis Deckel 10 trotz `−125`), `7658: 3→0`, `7678: 0→2` (Restmenge bei Figur 2). Figur 0 Hand 10 bleibt `−125`.
  - Restdiff gegen Kit (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 2 Bytes, ausschließlich Uhr (`48, 49`).
- **Mengenbilanz:** Ausgang `9 + 3 + 0 = 12`; Ergebnis `10 + 0 + 2 = 12`, Cursor leer, `−125` unverändert (**known**).
- **Verdikt (c4):** **known** — Der Klick mit einem Stapel auf ein reserviertes `−125`-Feld bucht die frühe Teilmenge bis zum Deckel, behält `−125` im Slot und gibt den Cursor nicht frei; Original und Kit `f2a77b9` sind in allen 8 Fachbytes identisch.

## 6. Gesamtübersicht Original vs. Kit (`f2a77b9`)

| Fall | Geprüfter Pfad | Fachdiff Original vs. Kit | Reload-Stabilität | Abweichung | Verdikt |
|---|---|---|---|---|---|
| (a1) `SW-C16A` | `−59×3` auf Code `16` | 0 Bytes (6/6 Fachbytes gleich) | stabil (nur Uhr) | keine Fachabweichung (18 Akteursbytes durch Standzeit, **suspected**) | **known** |
| (a2) `SW-C16B` | `−55×4` auf Code `16` | 0 Bytes (6/6 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| (b) `SW-C16C` | `−51×3` auf Code `16` | 0 Bytes (6/6 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| (c1/c2) `SW-C16D` | Zweihand `−114`/`−125` entnehmen & ablegen | 0 Bytes (8/8 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| (c3) `SW-C16E` | Zweihand `−114`/`−125` gegen `9` tauschen | 0 Bytes (9/9 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| (c4) `SW-C16F` | Stapel `−50×3` auf `−125`-Feld | 0 Bytes (8/8 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |

## 7. Offene Punkte (**unknown**)

- Übrige Effektcodes auf Code `16`: `−58..−56` (Multiplikatoren `100/10/1` auf Offset `12..13`), `−54..−52` (`100/10/1` auf Offset `10..11`), sowie Ablehnung von `−50`/`−49` auf Code `16`.
- 16-Bit-Überlauf/Wrapping der Akkumulatoren bei Summen `> 32767` sowie etwaiger zeitlicher Abbau von Offset `10..11`/`12..13` im laufenden Spielbetrieb.
- Zweihandwaffe bei bereits belegter Gegenhand (Ablehnungspfad), Zweihandwaffe in Hand 10 statt Hand 9 (Reservierung in Hand 9), und Stapel-Klick auf `−125` bei Restmenge `0` (Cursor-Verbleib).
- Tausch mit Rüstungs-Codes `−29..−26` (Rüstungs-Delta-Regel) sowie native Abnahme der Code-16-Browseroberfläche im Kit.
