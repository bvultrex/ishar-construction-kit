# Native DOS-Verifikation: Rucksack-Slots `0..8` (Klick, Tausch, Stapel-Merge & Caps) in Ishar 2

## Umfang und Methode

Verifiziert wurde das Inventarverhalten direkt im 3×3-Rucksackraster (`Slots 0..8`) von Ishar 2 unter DOSBox-X anhand kontrollierter, synthetischer SAV-Patches auf Basis des Arbeits-Basisspielstands (`SW-BPK-1..SW-BPK-4`), jeweils inklusive Save/Reload-Gegenprobe (`N -> R` ohne Fachwrites). Die geprüften Läufe sind komplementär zu den bereits verifizierten Händen (`9..10`), Ausrüstungsplätzen (`11..14`), Alchemie-Kombinationen in `0..8` und dem Porträt-Drop (`L_03bef`).

- **Geprüfter Code-Stand (read-only):** `f2a77b9`
- **Gittergeometrie (`FRISE.IO L_02610`, `0x0263b..0x02658`, `known`):**
  - `col = (x - 136) / 24` (`col ∈ 0..2`, Zentren `x = 148, 172, 196`)
  - `row = (y_up - 116) / 28` (`row ∈ 0..2`, Bildschirm-Zentren `y = 70, 42, 14`)
  - `slot = col * 3 + row` (`0..8`), zugehöriges Save-Word `Save 1036 + 30*c + 2*slot` (`known`)
  - Stapelzähler (`-59..-49`): `Save 7629 + 20*c + (code + 59)` (`known`)
- **Hinweis zu synthetischen Testwerten:** Alle unten genannten Start-Inventare, Stapelzähler und Kontrollwerte stammen aus explizit markierten **mit Patch** erzeugten Test-Spielständen; unbereinigte Ausgangswerte des Basisspielstands werden nicht wiedergegeben (Verweis: `SW-BPK-1..SW-BPK-4`).

---

## Prüfpunkt 1 — Einzel-Items in `0..8` (Aufheben, Ablegen, Tausch inkl. Code `16`)

### Lauf `BPKA` → `BPKAA` → `BPKAR` (**mit Patch**, synthetische Testwerte)
- **Startzustand (mit Patch, `BPKA`, `36588b28328a`):** `c0` Slots `0..8` = `[-73, 0, 16, 9, 0, 0, 0, 0, 0]`, Hände `9..10` = `[0, 0]`; Kontrollwerte `Save 10 = 100`, `Save 12 = 2` (belegen, dass ein Nicht-Zutaten-Tausch auf Code `16` keinen Alchemie-Mix auslöst).
- **Durchgeführte Klickfolge im Charakterblatt `c0`:**
  1. Aufheben aus belegtem Slot `0` (`-73`) → Ablegen in leeren Slot `1` (`s0 -> 0`, `s1 -> -73`).
  2. Aufheben aus Slot `1` (`-73`) → Klick auf Slot `2` (Code `16`) → `-73` landet in `s2`, Code `16` geht an den Cursor → Kontroll-Ablage von Code `16` in leeren Slot `4`.
  3. Aufheben aus Slot `3` (`9`) → Tausch auf Slot `2` (`-73`) → `9` landet in `s2`, `-73` geht an den Cursor → Kontroll-Ablage von `-73` in leeren Slot `5`.
- **Natives Ergebnis (`BPKAA`, `fb61cf723626`):**
  - `c0` Slots `0..8` = `[0, 0, 9, 0, 16, -73, 0, 0, 0]`.
  - `Save 10 = 100`, `Save 12 = 2` (**unverändert**, kein Alchemie-Mix durch Nicht-Zutat `-73` auf Code `16`).
- **Save/Reload-Check (`BPKAA` → `BPKAR`, `2e6ef4f1ba4a`):** `c0` Slots `0..10` sowie `Save 10/12` bitidentisch (**0 Inventar-/Fachwrites**; nur reguläre Laufzeit-/NPC-Bewegungsbytes).
- **Evidenz & Verdikt:** `known` — **BESTÄTIGT** (Aufheben, Ablegen in leeren Slot `0..8` und Tausch zweier Einzel-Items inkl. Code `16` ohne Alchemie-Zutat funktionieren direkt in `0..8` über `FRISE.IO L_02c0f`/`L_02e20`).

---

## Prüfpunkt 2 — Stapel-Items (`-59..-49`) in `0..8`

### 2a. Linksklick-Einzelentnahme, Vollstapel-Merge unter Cap & Cap `10` (`-59..-50`)

- **Lauf `BPKB` → `BPKBA` → `BPKBR` (**mit Patch**, Linksklick-Entnahme):**
  - **Start (mit Patch, `BPKB`, `208bd2b970d7`):** `c0` `s0 = -57` (`Save 7631 = 7`), `s2 = -50` (`Save 7638 = 3`); `c1` `s0 = -57` (`Save 7651 = 6`), `s2 = -50` (`Save 7658 = 4`).
  - **Beobachtung (`BPKBA`, `87775cdec8dd`):** Ein einfacher Linksklick mit leerem Cursor auf einen Stapel in `0..8` hebt genau **1 Einheit** an den transienten Cursor (`T4bbc`). Ablage auf den passenden Stapel bei `c0` führt exakt diese 1 Einheit zusammen: `c1` `7658: 4 -> 3`, `7651: 6 -> 5`; `c0` `7638: 3 -> 4`, `7631: 7 -> 8`.
  - **Reload (`BPKBA` → `BPKBR`, `af888ba0d236`):** **0 Fachwrites** (nur 2 Timer-Bytes `Save 48..49`).

- **Lauf `BPKH` → `BPKHA` → `BPKHR` (**mit Patch**, Vollstapel-Merge `3 + 4 = 7` & Cap-`10`-Überlauf `7 + 6 -> 10`, Rest `3`):**
  - **Start (mit Patch, `BPKH`, `67be44dab87a`):** `c0` `s0 = -57` (`7631 = 7`), `s2 = -50` (`7638 = 3`); `c1` `s0 = -57` (`7651 = 6`), `s2 = -50` (`7658 = 4`), Hilfs-Item `s6 = 9` (um per Tausch jeweils den kompletten Stapel an `T4bbc` zu heben), freier Kontrollslot `c1 s1 = 0`.
  - **Natives Ergebnis (`BPKHA`, `86b8a8fbb6fd`):**
    - **Merge unter Cap (`-50`):** Alle `4` Einheiten von `c1 s2` auf `c0 s2` (`3`) gelegt → `c0` `Save 7638: 3 -> 7`, `c1` `Save 7658: 4 -> 0`, `c1 s2` geleert, Cursor leer.
    - **Cap-`10`-Überlauf (`-57`):** Alle `6` Einheiten von `c1 s0` auf `c0 s0` (`7`) gelegt → `7 + 6 = 13 > 10` → **`c0` `Save 7631: 7 -> 10`** (Cap `10`), exakt **`3` Einheiten bleiben am transienten Cursor (`T4bbc`)** → per Kontroll-Ablage in `c1 s1` nachgewiesen: `c1 s1 = -57`, `c1` `Save 7651 = 3`.
  - **Reload (`BPKHA` → `BPKHR`, `38af9e1773e3`):** Alle Inventarslots und Stapelzähler bitidentisch (**0 Fachwrites**).

### 2b. Cap `20` (`-49`) in `0..8`

- **Lauf `BPKC` → `BPKCA` → `BPKCR` (**mit Patch**, Linksklick `1` Einheit):**
  - **Start (`BPKC`, `62b58b3581db`):** `c0` `s0 = -49` (`7639 = 15`), `c1` `s0 = -49` (`7659 = 10`).
  - **Ergebnis (`BPKCA`, `173629810273` → `BPKCR`, `4dc8fa9c3340`):** `c1` `7659: 10 -> 9`, `c0` `7639: 15 -> 16`; Reload **0 Fachwrites** (nur `Save 48..49`).

- **Lauf `BPKI` → `BPKIA` → `BPKIR` (**mit Patch**, Vollstapel-Überlauf `15 + 10 -> 20`, Rest `5`):**
  - **Start (mit Patch, `BPKI`, `37d07a6b02de`):** `c0` `s0 = -49` (`7639 = 15`); `c1` `s0 = -49` (`7659 = 10`), `s6 = 9` (Hilfs-Item), `s1 = 0` (Kontrollslot).
  - **Natives Ergebnis (`BPKIA`, `4f4973307137`):** Alle `10` Einheiten auf `c0 s0` (`15`) gelegt → `15 + 10 = 25 > 20` → **`c0` `Save 7639: 15 -> 20`** (Cap `20`), exakt **`5` Einheiten bleiben am transienten Cursor (`T4bbc`)** → per Kontroll-Ablage in `c1 s1` nachgewiesen: `c1 s1 = -49`, `c1` `Save 7659 = 5`.
  - **Reload (`BPKIA` → `BPKIR`, `82abb4efad3d`):** **0 Fachwrites** (nur `Save 48..49`).

### 2c. Tausch Stapel gegen Einzel-Item & Stapel gegen anderes Stapel-Item in `0..8`

- **Lauf `BPKJ` → `BPKJA` → `BPKJR` (**mit Patch**, Vollstapel-Tausch auf `c0`):**
  - **Start (mit Patch, `BPKJ`, `0023453a2163`):** `c0` `s1 = -73`, `s2 = 0` (Kontrollslot), `s4 = -49` (`7639 = 8`), `s5 = 0` (Kontrollslot); `c1` `s0 = -50` (`7658 = 4`), `s3 = -57` (`7651 = 3`), `s6 = 9`.
  - **Natives Ergebnis (`BPKJA`, `43050efa01a9`):**
    1. **Vollstapel (`-50 × 4`) auf Einzel-Item (`-73` in `c0 s1`):** `c0 s1` wird `-50` (`Save 7638: 0 -> 4`, `c1` `Save 7658: 4 -> 0`), `-73` geht an den Cursor → per Kontroll-Ablage in `c0 s2 = -73` nachgewiesen.
    2. **Vollstapel (`-57 × 3`) auf anderen Vollstapel (`-49 × 8` in `c0 s4`):** `c0 s4` wird `-57` (`Save 7631: 0 -> 3`, `c1` `Save 7651: 3 -> 0`), der komplette alte Stapel `-49 × 8` geht an `T4bbc` → per Kontroll-Ablage in `c0 s5 = -49`, `Save 7639 = 8` (alle `8` Einheiten) verlustfrei nachgewiesen.
  - **Reload (`BPKJA` → `BPKJR`, `db7607d17378`):** **0 Fachwrites** (nur `Save 48..49`).

- **Lauf `BPKD` → `BPKDA` → `BPKDR` (**mit Patch**, Sonderfall: Zielträger besitzt den Cursor-Stapelcode bereits in einem anderen Slot):**
  - **Start (mit Patch, `BPKD`, `7199d4f64191`):** `c0` `s0 = -50` (`7638 = 4`), `s1 = -73`, `s2 = 0`, `s3 = -57` (`7631 = 3`), `s4 = -49` (`7639 = 8`), `s5 = 0`.
  - **Beobachtung (`BPKDA`, `fa3a186e6a9a` → `BPKDR`, `efbbafa6eb84`):** Nach Linksklick auf `s0` (`-50`, 1 Einheit am Cursor, 3 verbleiben in `s0`) und Klick auf `s1` (`-73`) führt `L_03580` die 1 Einheit in den vorhandenen `-50`-Stapel zurück (`7638: 3 -> 4` in `s0`), leert `s1 -> 0` und legt `-73` an den Cursor (`s2 = -73`). Analog für `-57` auf `s4` (`-49 × 8`): `s3` bleibt `-57` (`7631 = 3`), `s4 -> 0`, alle `8` Einheiten `-49` landen am Cursor und werden in `s5 = -49` (`7639 = 8`) abgelegt. Reload **0 Fachwrites**.

- **Evidenz & Verdikt für Prüfpunkt 2:** `known` — **BESTÄTIGT** (Rucksack-Slots `0..8` teilen denselben Kernpfad `FRISE.IO L_02c0f`/`L_02e20`/`L_03580` wie die Hände `9..10` — ohne Hand-Rüstungsbonus und ohne Zweihand-`-125`-Sperre; Stapel-Caps `10` für `-59..-50` und `20` für `-49`, `T4bbc`-Restverhalten und Tausch gegen Einzel-/Stapel-Items verhalten sich identisch).

---

## Abgleich gegen Stand `f2a77b9` (read-only)

| Prüfpunkt (`0..8`) | Original (nativ `known`) | Stand `f2a77b9` (Datei & Zeilen) | Verdikt |
|---|---|---|---|
| **1a. Aufheben Einzel-Item aus `0..8`** | Alle Einzel-Items inkl. Code `16` (`L_02c0f`) | `src/lib/ishar/original-inventory-runtime.ts:22-34` (`takeOriginalInventoryItem`, `slot 0..10`) + `src/routes/playtest.tsx:955-961`; jedoch `transferableOriginalInventoryCode` (`original-inventory-runtime.ts:6-7`) **schließt Code `16` aus** | **TEILWEISE / LÜCKE** (Standard-Einzel-Items `0..8` vorhanden; Code `16` fehlt) |
| **1b. Direktes Ablegen in leeren Slot `0..8`** | Zielgenaue Ablage in geklickten Slot `0..8` (`L_02e20`) | `original-inventory-runtime.ts:42-47` (`placeOriginalInventoryItem`: `handSlot?: 9 \| 10`, sonst nur First-Free-Suche `indexOf(0)` via Porträt-Drop) & `src/routes/playtest.tsx:968-992` (`giveOriginalGround(carrier, handSlot?: 9 \| 10)`) | **LÜCKE** (kein direkter Rucksack-Slot-Klick `0..8`) |
| **1c. Tausch zweier Einzel-Items in `0..8` (inkl. Code `16` ohne Alchemie-Zutat)** | Voller Tausch in `0..8`; Nicht-Zutat auf Code `16` tauscht ohne Alchemie-Mix | `original-inventory-runtime.ts:44,47` sperrt `0..8`-Tausch explizit (`old !== 0 && handSlot === undefined -> return null`); zudem behandelt `src/lib/ishar/original-hand-runtime.ts:22-31` `old === 16` nur für Stapel-IDs (und nur für `9\|10`) | **LÜCKE / ABWEICHUNG** |
| **2a. Aufheben Stapel `-59..-49` aus `0..8`** | Linksklick hebt `1` Einheit (`T4bbc`); Vollstapel über Tausch (`L_02c0f`/`L_02e20`) | `src/lib/ishar/original-stack-runtime.ts:7-15` (`takeOriginalStackItem`, `slot 0..10`, `single`-Flag, Caps `10`/`20` Z. 3) | **VORHANDEN** (API-seitig `0..10` abgedeckt) |
| **2b. Direktes Ablegen/Merge & Caps `10`/`20` in `0..8`** | Direkter Klick auf `0..8` führt zusammen bis Cap `10`/`20`, Rest bleibt am Cursor (`T4bbc`) | `src/lib/ishar/original-stack-runtime.ts:20-29` (`receiveOriginalStackItem`) deckt **nur** Porträt-Drop (`L_03bef`) ab; `src/lib/ishar/original-hand-runtime.ts:14-17` (`placeOriginalHandItem`) ist fest auf `slot: 9 \| 10` begrenzt (`slot !== 9 && slot !== 10 -> return null`) | **LÜCKE** (kein direkter `0..8`-Merge/Drop-Pfad) |
| **2c. Tausch Stapel vs. Einzel-Item / Stapel vs. Stapel in `0..8`** | Voller Tausch inkl. `existing ? 0 : id`-Zusammenführung (`L_02e20..L_03348`) | In `original-hand-runtime.ts:17,58-69` nur für `9 \| 10` implementiert; für `0..8` nicht freigeschaltet und in `playtest.tsx:968-992` nicht verdrahtet | **LÜCKE** (für `0..8` nicht verfügbar) |

---

## Evidenz-Übersicht der Offsets

| Offset / Struktur | Bedeutung | Evidenz |
|---|---|---|
| `Save 1036 + 30*c + 2*s` (`s = 0..8`) | Rucksack-Slots `0..8` je Charakter `c = 0..4` (`int16 BE`) | `known` |
| `Save 7629 + 20*c + (code + 59)` (`code = -59..-49`) | Stapelzähler je Charakter (`uint8`, Cap `10` für `-59..-50`, Cap `20` für `-49`) | `known` |
| `Save 10..11`, `Save 12..13` | Alchemie-Akkumulatoren (bei Nicht-Zutaten-Tausch auf Code `16` unverändert) | `known` |
| `MAIN 0x2d16` / `T4bbc` (`0x4bbc`) | Transienter Cursor-Code und Cursor-Stapelzähler (nicht im Save gespeichert) | `known` |
