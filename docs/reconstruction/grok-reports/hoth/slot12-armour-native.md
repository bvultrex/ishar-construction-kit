# Ishar 2: Ausrüstungsplatz 12 (Rüstung) — Native Abnahme

Stand: 2026-12-21 (UTC+1). Vergleichsbasis: Kit-Commit `f2a77b9` (privater Kit-Export; kein gemeinsamer Checkout berührt; Grundlage: Nachtrag 46 `slot12-adapter-check-83d51c0.md` und `original-equipment-runtime.ts`).
Evidenzstufen: **known** = im Originallauf direkt gemessen/belegt; **suspected** = aus Messung und Vertrag abgeleitet; **unknown** = nicht geprüft. Kein Gesamt-Grün; jeder Punkt trägt ein eigenes Verdikt.

**Bezeichner & Datenschutz:** Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes als 12-Zeichen-Präfix. Alle genannten Slot- und Rüstungswerte stammen aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Originaldateien blieben vorher und nachher hash-identisch (311/311 Dateien, **known**).

## 1. Referenzen

| Referenz | Bedeutung | Eingangs-Hash | Nativ nach Aktion | Nativ nach Reload | Kit (`f2a77b9`) |
|---|---|---|---|---|---|
| `SW-S12A` | Fall 1: Anlegen von Code `−89` (Rüstung `+4`) auf leerem Slot 12 | `c614eaadc680` | `1b77a0cc2e52` | `00139d606e13` | `7181b6270724` |
| `SW-S12B` | Fall 2: Ablegen von gespeichertem `−86` (Code `−87`, Rüstung `−3`) aus Slot 12 | `d63446a92b74` | `fcfecc839abf` | `6311006257a1` | `aa85d6e69f1d` |
| `SW-S12C` | Fall 3a: Tausch `−89` gegen `−86` (`−87`) bei Start-Rüstung `10` | `995b8c6f2a40` | `9c31e50c13af` | `6c0c2aafd602` | `de16f392e772` |
| `SW-S12D` | Fall 3b: Tausch `−89` gegen `−86` (`−87`) am 8-Bit-Rand (Start-Rüstung `254`) | `50dc39eb90d6` | `63dedc53eef2` | `89a16e82d150` | `814bb0b9ada1` |
| `SW-S12E` | Fall 4a: Ablehnung von Nicht-Rüstungscode `9` auf leerem Slot 12 | `6658739c1369` | `1ff08329cf69` | `8d9a9f754834` | `6658739c1369` |
| `SW-S12F` | Fall 4b: Ablehnung von Nicht-Rüstungscode `9` auf belegtem Slot 12 (`−86`) | `056533fea0b8` | `e37c16000566` | `78494ae4d8f4` | `056533fea0b8` |

## 2. Gemeinsame Bedienung und Offsets (**known**)

- **Spielkoordinaten (Maßstab 1:1, 320×200):** Charakterblatt Figur 0 öffnen (Namensstreifen) = `(32, 193)`; Rucksack Slot 0 = `(148, 70)`; **Slot 12 (Kopf/Helm im Charakterblatt) = `(232, 12)`** (kalibriert per Spielbild); Charakterblatt schließen (`exit`) = `(244, 108)`.
- **Save-Offsets (8359 Bytes, BE16 für Inventarslots, 1 Byte unsigned für Rüstung):**
  - Figur `c` Rucksack Slot 0: `1036 + 30c` (Figur 0: `1036..1037`).
  - Figur `c` Ausrüstungsplatz 12: `1036 + 30c + 24` (Figur 0: `1060..1061`).
  - Figur `c` Rüstungswert: `1336 + c` (Figur 0: `1336`).
- **Speicherregel Slot 12 (Vertrag & Adapter):** Codes `−89..−82` werden beim Anlegen als `Code + 1` (`−88..−81`) im Slot gespeichert und beim Entnehmen bzw. Tauschen als `gespeichert − 1` auf den Cursor zurückgegeben. Rüstungswerte der geprüften Codes: `−89 → 4`, `−87 → 3`.
- **Laufzeit-Rauschen beim Speichern:** In sämtlichen nativen Läufen weichen zwischen Original und Kit sowie zwischen Nativ-Save und Reload ausschließlich die Spieluhr-Offsets `45, 48, 49` (2–3 Bytes) ab; kein einziges Fremdbyte außerhalb der Ziel-Offsets änderte sich (**known**).

## 3. Fall 1 — Anlegen (`SW-S12A`)

- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `−89`, Slot 12 = `0`, Rüstung `1336` = `10`.
- **UI-Aktionen:** `(32, 193)` (Charakterblatt öffnen) → `(148, 70)` (hebt `−89` auf Cursor) → `(232, 12)` (legt in Slot 12 an; Spielbild zeigt Helm auf Kopf und leeren Pfeil-Cursor) → `(244, 108)` (`exit`) → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (7 Bytes gesamt):**
  - Fachbytes (5 Bytes): `1036..1037: −89 → 0` (Rucksack Slot 0 leer), `1060..1061: 0 → −88` (`−89 + 1` gespeichert), `1336: 10 → 14` (`+4`).
  - Restdiff gegen Kit `f2a77b9` (2 Bytes): ausschließlich Uhr (`45, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Mengen- & Rüstungsbilanz:** Gegenstand `−89` wandert Rucksack Slot 0 → Slot 12 (gespeichert als `−88`); Rüstung `10 → 14` (`+4`); Cursor leer (**known**).
- **Verdikt Fall 1:** **known** — Anlegen von `−89` in Slot 12 speichert `+1`, addiert `+4` auf `1336`, leert den Cursor und bleibt über Save/Reload stabil; alle 5 Fachbytes sind mit Kit `f2a77b9` identisch.

## 4. Fall 2 — Ablegen (`SW-S12B`)

- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `0`, Slot 12 = `−86` (angelegter Code `−87`, da `−87 + 1 = −86`), Rüstung `1336` = `15`.
- **UI-Aktionen:** `(32, 193)` → `(232, 12)` (entnimmt aus Slot 12; Spielbild zeigt Helm am Cursor) → `(148, 70)` (legt abgelegten Gegenstand sauber in Rucksack Slot 0 ab, Cursor leer) → `(244, 108)` (`exit`) → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (8 Bytes gesamt):**
  - Fachbytes (5 Bytes): `1036..1037: 0 → −87` (`−86 − 1` korrekt zurückgewandelt), `1060..1061: −86 → 0` (Slot 12 leer), `1336: 15 → 12` (`−3`).
  - Restdiff gegen Kit `f2a77b9` (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Mengen- & Rüstungsbilanz:** Gespeichertes `−86` wird als `−87` aus Slot 12 entnommen und in Rucksack Slot 0 abgelegt; Slot 12 = `0`; Rüstung `15 → 12` (`−3`); Cursor leer (**known**).
- **Verdikt Fall 2:** **known** — Ablegen aus Slot 12 kehrt die `+1`-Speicherung per `−1` um, leert Slot 12, subtrahiert `3` auf `1336` und bleibt über Save/Reload stabil; alle 5 Fachbytes sind mit Kit `f2a77b9` identisch.

## 5. Fall 3 — Tauschen & Reihenfolge / 8-Bit-Rand (`SW-S12C`, `SW-S12D`)

### 5.1 Fall 3a — Normalbereich (`SW-S12C`)
- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `−89` (Rüstung 4), Slot 12 = `−86` (Code `−87`, Rüstung 3), Rüstung `1336` = `10`.
- **UI-Aktionen:** `(32, 193)` → `(148, 70)` (hebt `−89`) → `(232, 12)` (tauscht auf Slot 12; Spielbild zeigt neuen Helm auf Kopf und alten Helm am Cursor) → `(148, 70)` (legt `−87` in Rucksack Slot 0 ab, Cursor leer) → `(244, 108)` (`exit`) → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ (6 Bytes gesamt):**
  - Fachbytes (3 Bytes; High-Bytes `0xFF` unverändert): `1037: 167 → 169` (`−89 → −87`), `1061: 170 → 168` (`−86 → −88`), `1336: 10 → 11` (`+4 − 3 = +1`).
  - Restdiff gegen Kit `f2a77b9` (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Mengen- & Rüstungsbilanz:** Rucksack Slot 0 und Slot 12 tauschen ihre Codes unter Erhalt der `±1`-Regel (`−89 → −88` in Slot 12, `−86 → −87` in Rucksack Slot 0); Rüstung `10 → 11`; Cursor leer (**known**).
- **Verdikt Fall 3a:** **known** — Tausch im Normalbereich ist in allen 3 Fachbytes mit Kit `f2a77b9` identisch und reload-stabil.

### 5.2 Fall 3b — Tauschreihenfolge am 8-Bit-Rand (`SW-S12D`)
- **Fragestellung:** Laut Nachtrag 46 addiert das Original beim Tausch zuerst die neue Rüstung (`cadd`) und subtrahiert danach die alte (`csub`), während das Kit netto `(arm + neu − alt) & 255` schreibt. Bei Start-Rüstung `254` mit `+4` vor `−3` würde ein Zwischen-Clamping bei `255` zum Endwert `252` führen, reine 8-Bit-Modulo-Arithmetik dagegen zu `255`.
- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `−89` (Rüstung 4), Slot 12 = `−86` (Code `−87`, Rüstung 3), Rüstung `1336` = `254`.
- **UI-Aktionen:** Identisch zu Fall 3a.
- **Byte-Diff Eingang → Nativ (6 Bytes gesamt):**
  - Fachbytes (3 Bytes): `1037: 167 → 169` (`−89 → −87`), `1061: 170 → 168` (`−86 → −88`), `1336: 254 → 255`.
  - Restdiff gegen Kit `f2a77b9` (3 Bytes): ausschließlich Uhr (`45, 48, 49`).
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Verdikt Fall 3b:** **known** für das Endbyte (`254 + 4 − 3 ≡ 255 mod 256`, kein Zwischen-Clamping bei `255`, bytegleich mit Kit `f2a77b9`); **unknown** bleibt ohne Debugger nur der transiente RAM-Zwischenstand zwischen `cadd` und `csub` (statisch in Nachtrag 46 als `+neu` vor `−alt` belegt, persistiert wird nur das Endbyte).

## 6. Fall 4 — Ablehnung eines Nicht-Rüstungscodes (`SW-S12E`, `SW-S12F`)

### 6.1 Fall 4a — Leerer Slot 12 (`SW-S12E`)
- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `9` (Nicht-Rüstungscode), Slot 12 = `0`, Rüstung `1336` = `10`.
- **UI-Aktionen:** `(32, 193)` → `(148, 70)` (hebt Code `9` auf Cursor) → `(232, 12)` (Klick auf leeren Slot 12; Spielbild zeigt Code `9` unverändert am Cursor und leeren Kopf) → `(148, 70)` (legt Code `9` zurück in Rucksack Slot 0, Cursor leer) → `(244, 108)` (`exit`) → Speichern → Neuladen → erneut speichern.
- **Byte-Diff Eingang → Nativ:** 3 Bytes gesamt, **0 Fachbytes** (ausschließlich Uhr `45, 48, 49`). Slot 12 bleibt `0`, Rüstung bleibt `10`, Rucksack Slot 0 bleibt `9`.
- **Kit-Vergleich (`f2a77b9`):** `placeOriginalEquipmentItem(..., 9, 0, 12)` liefert `null` (Ablehnung); nach Rückgabe in den Rucksack **0 Fachbytes** Diff gegen Nativ.
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Verdikt Fall 4a:** **known** — Nicht-Rüstungscode `9` wird auf leerem Slot 12 abgewiesen, verbleibt am Cursor, ändert weder Slot 12 noch `1336`; identisch zu Kit `f2a77b9`.

### 6.2 Fall 4b — Belegter Slot 12 (`SW-S12F`)
- **Eingangs-Patch (mit Patch):** Figur 0: Rucksack Slot 0 = `9`, Slot 12 = `−86` (Code `−87`), Rüstung `1336` = `10`.
- **UI-Aktionen:** Identisch zu Fall 4a; nach Klick auf `(232, 12)` zeigt das Spielbild weiterhin den Helm auf dem Kopf und Code `9` am Cursor.
- **Byte-Diff Eingang → Nativ:** 3 Bytes gesamt, **0 Fachbytes** (ausschließlich Uhr `45, 48, 49`). Slot 12 bleibt `−86`, Rüstung bleibt `10`, Rucksack Slot 0 bleibt `9`.
- **Kit-Vergleich (`f2a77b9`):** `placeOriginalEquipmentItem(..., 9, 0, 12)` liefert `null`; nach Rückgabe in den Rucksack **0 Fachbytes** Diff gegen Nativ.
- **Byte-Diff Nativ → Reload:** 3 Bytes, ausschließlich Uhr (`45, 48, 49`).
- **Verdikt Fall 4b:** **known** — Nicht-Rüstungscode `9` wird auf belegtem Slot 12 abgewiesen, löst keinen Tausch aus, verbleibt am Cursor und lässt Slot 12 sowie `1336` unverändert; identisch zu Kit `f2a77b9`.

## 7. Gesamtübersicht Original vs. Kit (`f2a77b9`)

| Fall | Geprüfter Pfad | Fachdiff Original vs. Kit | Reload-Stabilität | Abweichung | Verdikt |
|---|---|---|---|---|---|
| 1 (`SW-S12A`) | Anlegen `−89` → Slot 12 `−88`, `1336: 10→14` | 0 Bytes (5/5 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| 2 (`SW-S12B`) | Ablegen `−86` → `−87`, Slot 12 `0`, `1336: 15→12` | 0 Bytes (5/5 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| 3a (`SW-S12C`) | Tausch `−89` / `−86`, `1336: 10→11` | 0 Bytes (3/3 Fachbytes gleich) | stabil (nur Uhr) | keine | **known** |
| 3b (`SW-S12D`) | Tausch am 8-Bit-Rand `1336: 254→255` | 0 Bytes (3/3 Fachbytes gleich) | stabil (nur Uhr) | keine (RAM-Zwischenstand ohne Debugger **unknown**) | **known** |
| 4a (`SW-S12E`) | Ablehnung Code `9` auf leerem Slot 12 | 0 Bytes (0 Fachwrites) | stabil (nur Uhr) | keine | **known** |
| 4b (`SW-S12F`) | Ablehnung Code `9` auf belegtem Slot 12 | 0 Bytes (0 Fachwrites) | stabil (nur Uhr) | keine | **known** |

## 8. Offene Punkte (**unknown**)

- Übrige Codes aus `−89..−82` (`−88, −86, −85, −84, −83, −82`), insbesondere die geraden Codes mit Rüstungswert `0` sowie Unterlauf bei Entnahme unter `0` (z.B. `1 − 4 ≡ 253 mod 256`).
- Abweichendes Grenzverhalten laut Nachtrag 46: Im Original entnimmt Slot 12 auch fremde gespeicherte Werte außerhalb `−88..−81` und tauscht gegen sie, während das Kit sie konservativ ablehnt (hier nicht nativ getestet).
- Andere Ausrüstungskategorien (Slots 11, 13, 14) und Klicks mit deren Codes über das Bildschirmband von Slot 12.
- Figuren `c = 1..4` (hier ausschließlich Figur 0 nativ geprüft) sowie native Prüfung mit leerem Rucksack bei Ablegen in Hand-Slots (Hand-Rüstungs-Wechselwirkung).
