# Vertrag: Ausrüstungsplätze 11, 13 und 14 (Ishar 2, FRISE)
Stand: 2026-12-21 (Europe/Berlin). Nur statische Analyse. Alle Werte in den Testfällen sind synthetisch.

## Gegenstand und Quellen
- **Original:** FRISE.IO `27117c124caf` (vollständige Dekodierung):
  - `L_026cf`–`0x02a66`: Klickband-Auswahl, Entnahme (`0x02731`–`0x027af`), Code-Umleitung (`0x027b3`–`0x02826`), Slot-Prüfungen (`L_0283e`, `L_0294c`, `L_02967`, `L_02982`), Ablage (`L_02999`–`0x029e8`) und Tausch (`L_029ec`–`0x02a66`).
  - `L_03f22`–`0x0401b`: Rüstungstabelle nach `0x2d16`.
  - `L_02bb7`–`0x02c0e`: Akteur-Sondereffekt für Code `−31`.
  - `L_03349`, `L_0337f`, `L_02b79`: reine Anzeige-/Icon-Routinen ohne Save-Writes.
  - Aufrufer `0x009af`–`0x009dd` (`L_02610` → `L_026cf`).
- **Kit-Stand:** `f2a77b9` (`workbench/playable-slice`):
  - `src/lib/ishar/original-equipment-runtime.ts` (Z. 1–25)
  - `src/lib/ishar/original-inventory-runtime.ts` (Z. 6–9)
  - `src/routes/playtest.tsx` (Z. 1299–1307)
- **Save-Offsets (Ishar 2, `known`):**
  - Inventarslot `s` von Figur `c`: `1036 + 30c + 2s` (BE16) → Slot 11: `1058 + 30c`, Slot 13: `1062 + 30c`, Slot 14: `1064 + 30c`
  - Rüstung `T2f0e[c]`: `1336 + c` (Byte, 8-Bit-Arithmetik mod 256)
  - Stärke `T2ebe[c]`: `1296 + c` (Byte), Konstitution `T2ec6[c]`: `1301 + c` (Byte)
  - Figurenflag `T4fd4[c]`: `111 + c` (Byte, `0` oder `1`)
  - Akteur-Rasse `T3d2e[a]`: `4911 + a` (Byte, `a ∈ 0..109`), Akteur-Feld `T43ba[a]`: `6561 + a` (Byte)
  - Stapelzähler `T4bd4[c][j]` (`j = code + 59`): `7629 + 20c + j` (Byte)

---

## 1. Übersicht (alle Codepfade `known`)

| Slot | Save-Offset | Codebereich | Speicherung | Rüstung (`1336+c`, `L_03f22`) | Zusätzliche Bedingungen / Effekte |
|---|---|---|---|---|---|
| **11** | `1058 + 30c` | `−81..−60` (`0x027b3`, `0x0283e`) | `Code + 1` (`−80..−59`), Entnahme `− 1` | `−79:1`, `−77:6`, `−75:2`, `−71:12`, `−69:9`, `−67:7`, `−65:5`, `−63:3`, `−61:2`; sonst `0` | **Wert-Gate** (`S = T2ec6[c] + T2ebe[c]` bei `0x02855`) und **Flag-Gate** (`T4fd4[c]` bei `0x028ca`/`0x028f9`) |
| **13** | `1062 + 30c` | `−49..−40` (`0x027f1`, `0x02967`) | `Code + 1` (`−48..−39`), Entnahme `− 1` | Alle `0` (`L_04016`) | Keine Wert-/Flag-Gates; **Überschneidung mit Stapelcode `−49`** (`T4bbc`/`T4bd4` werden hier **nicht** angefasst) |
| **14** | `1064 + 30c` | `−39..−30` (`0x02810`, `0x02982`) | `Code + 1` (`−38..−29`), Entnahme `− 1` | Alle `0` (`L_04016`) | Keine Wert-/Flag-Gates; **Sondereffekt `L_02bb7` für Code `−31`** (toggelt `T43ba[a]` zwischen `0` und `−4` für `a = 90..110` mit `T3d2e[a] == 43`) |

---

## 2. Gemeinsame Mechanik für Slots 11, 13 und 14 (`0x026cf`–`0x02a66`, `known`)

- **Klickbänder (`0x026cf`–`0x0272c`, `y ≥ 144, x > 207`):** `y < 151 → 13`, `151..168 → 11`, `169..179 → 14`, `y ≥ 180 → 12`.
- **Umleitung nach gehaltenem Code (`0x027b3`–`0x02826`):** Ist `0x2d16 ≠ 0`, überschreibt FRISE `dirb(0x12)` unabhängig vom geklickten Band: `−81..−60 → 11`, `−89..−82 → 12`, `−49..−40 → 13`, `−39..−30 → 14`. Andere Codes behalten den Band-Slot und scheitern dann am jeweiligen Bereichs-Gate (`cret`).
- **Entnahme (`0x2d16 == 0`, `0x02731`–`0x027af`):**
  1. `0x0273e`: liest `stored = T2d8e[c][slot]`; bei `stored == 0` sofort Abbruch (`0x02750 → L_027af`).
  2. **Keine Codebereichs-Prüfung bei Entnahme** — jeder Wert `≠ 0` wird entnommen.
  3. `0x0275a`/`0x0277f`: `id = stored − 1` wird an Cursor und `0x2d16` übergeben.
  4. `0x0278b`: `T2d8e[c][slot] = 0`.
  5. `0x02798`/`0x0279c`: `T2f0e[c] -= L_03f22(id)` (`csub`, 8-Bit mod 256).
  6. `0x027a6`/`0x027aa`: Icon löschen (`L_0337f`), `L_02bb7` ausführen (`−31`), `cmousoff`.
- **Ablage auf leeren Slot (`old == 0`, `0x02999`–`0x029e8`):**
  1. `0x029b4`: `T2d8e[c][slot] = held + 1`.
  2. `0x029c7`/`0x029cb`: `L_02bb7` (für `held`), Icon erzeugen (`L_03349`).
  3. `0x029cf`/`0x029d3`: `T2f0e[c] += L_03f22(held)` (`cadd`, 8-Bit mod 256).
  4. `0x029dd`–`0x029e7`: `0x2d16 = 0`, Cursor löschen (`0x2fc0`), `cmouson`.
- **Tauschreihenfolge (`old ≠ 0`, `L_029ec`, `0x029ec`–`0x02a66`):**
  1. `0x029ec`–`0x02a14`: alten Cursor löschen, neuen Cursor für `old − 1` erzeugen.
  2. `0x02a1b`/`0x02a1f`: altes Icon löschen (`L_0337f`), neues Icon für `held + 1` erzeugen (`L_03349`).
  3. `0x02a23`: **`T2d8e[c][slot] = held + 1`** (Slot-Write).
  4. `0x02a36`: **`L_02bb7` für `held`** (während `0x2d16 == held`).
  5. `0x02a3a`/`0x02a3e`: **`T2f0e[c] += L_03f22(held)`** (`cadd` — **neue Rüstung zuerst addiert**).
  6. `0x02a48`: **`0x2d16 = old − 1`** (Cursor-Code umgestellt).
  7. `0x02a54`: **`L_02bb7` für `old − 1`** (jetzt `0x2d16 == old − 1`).
  8. `0x02a58`/`0x02a5c`: **`T2f0e[c] -= L_03f22(old − 1)`** (`csub` — **alte Rüstung danach abgezogen**).
  9. `0x02a66`: `cmousoff`.
  - Da 8-Bit-Addition/Subtraktion modulo 256 kommutativ/assoziativ ist, stimmt das Endbyte von `(armour + neu) − alt` exakt mit `(armour + neu − alt) & 255` überein.
- **Kein `hp > 0`-Gate (`known`):** Weder der Aufrufer `0x009af`–`0x009dd` noch `L_026cf`–`0x02a66` prüfen `hp > 0` (`T2d5c`). Voraussetzung ist nur ein geöffnetes Charakterblatt (`0x2ab7 == 1`).

---

## 3. Details je Slot (`known`)

### 3.1 Slot 11 (`L_0283e`, `0x0283e`–`0x02948`)
- **Zugelassene Codes:** `−81..−60`; außerhalb → `0x02854 cret` ohne Meldung und ohne Write.
- **Wert-Gate (`0x02855`–`0x028c9`):** `S = (T2ec6[c] + T2ebe[c])` (Save `1301+c` + Save `1296+c`, in Byte-Variable `dirb(0x1a)`). Ablehnung mit Meldung `100` (`L_06db4`, `0x028c9 cret`, kein Write) falls:
  - `code == −63` und `S < 17`
  - `code == −65` und `S < 21`
  - `code == −67` und `S < 25`
  - `code == −69` und `S < 9`
  - `code == −71` und `S < 31`
- **Flag-Gate (`0x028ca`–`0x02947`):** liest `F = T4fd4[c]` (Save `111 + c`). Ablehnung mit Meldung `101` (`L_06db4`, `0x028f4`/`0x02947 cret`, kein Write) falls:
  - `F == 0` und `code ∈ {−77, −75}` (`0x028ca`)
  - `F == 1` und `code ∉ {−81, −79, −77, −75, −73, −71}` (`0x028f9`)
  - (Bei `F ∉ {0, 1}` greift keine der beiden Flag-Bedingungen; in regulären Saves ist `F ∈ {0, 1}`, `suspected`.)
- **Rüstung (`1336 + c`):** Werte aus `L_03f22` wie in §1; keine anderen Stat-Writes.

### 3.2 Slot 13 (`L_02967`, `0x02967`–`0x0297e`)
- **Zugelassene Codes:** `−49..−40`; außerhalb → `0x0297d cret`. Keine Wert- oder Flag-Gates.
- **Rüstung (`1336 + c`):** `L_03f22` liefert für alle `−49..−40` den Wert `0` (`L_04016`). Keine anderen Stat-Writes.
- **Kritische Überschneidung mit Stapelcode `−49` (`known`):**
  - `−49` gehört sowohl zu den Stapelcodes (`−59..−49`, Zähler `T4bd4[c][10]` = Save `7629 + 20c + 10`) als auch zu Slot 13 (`−49..−40`).
  - `0x02731`–`0x02a66` fasst weder `T4bbc[10]` noch `T4bd4[c][10]` an: Ablage schreibt `−48` in Slot 13 und löscht `0x2d16 = 0` bei unverändertem `T4bbc[10]`; Entnahme setzt `0x2d16 = −49` ohne `T4bbc[10]` zu füllen.
  - **Konsequenz:** Für `−48..−40` ist Slot 13 stat- und stapelunabhängig; `−49` darf im Kit nicht naiv mit der Stapel-Cursor-Invariante (`quantity >= 1`) vermischt werden.

### 3.3 Slot 14 (`L_02982`, `0x02982`–`0x02998`)
- **Zugelassene Codes:** `−39..−30`; außerhalb → `0x02998 cret`. Keine Wert- oder Flag-Gates.
- **Rüstung (`1336 + c`):** `L_03f22` liefert für alle `−39..−30` den Wert `0` (`L_04016`).
- **Akteur-Sondereffekt `L_02bb7` (`0x02bb7`–`0x02c0e`) für Code `−31` (`known`):**
  - Läuft bei Entnahme (`0x027aa`), Ablage (`0x029c7`) und beim Tausch **zweimal** (`0x02a36` für `held`, `0x02a54` für `old − 1`).
  - Bei `0x2d16 == −31`: Schleife `a = 90..110` (`0x02bc4`–`0x02c0c`); für jeden Akteur mit `T3d2e[a] == 43` (Save `4911 + a == 43`) wird `T43ba[a]` (Save `6561 + a`) umgeschaltet: `0 → −4` (`0xfc`, `0x02be7`), sonst `≠ 0 → 0` (`0x02bf5`).
  - Für `−39..−32` und `−30` ist Slot 14 vollständig effekt- und statfrei.

---

## 4. Synthetische Testfälle für Codex (`known`)

Startbasis: Figur `c = 0` aktiv (`classes[0] ≠ 255`), `armour (1336) = 20`, `STR (1296) = 12`, `CON (1301) = 10` (`S = 22`), `Flag (111) = 0`.

| Fall | Slot & Startzustand | Aktion | Erwarteter Endzustand |
|---|---|---|---|
| **E1: Slot 11 Ablage erlaubt** | `slot[11] = 0`, `S = 22`, `F = 0`, Cursor `−65` (Schwelle `21`, Rüstung `5`) | Ablage auf Slot 11 | Cursor `null`; `slot[11] = −64` (`−65 + 1`); `armour = 25`. |
| **E2: Slot 11 Ablehnung Wert-Gate** | `slot[11] = 0`, `S = 22`, `F = 0`, Cursor `−67` (Schwelle `25`) | Ablage auf Slot 11 | **Abbruch (Meldung `100`):** Cursor bleibt `−67`; `slot[11] = 0`; `armour = 20`. |
| **E3: Slot 11 Ablehnung Flag-Gate** | `slot[11] = 0`, `F = 0`, Cursor `−77` (bzw. `F = 1`, Cursor `−63`) | Ablage auf Slot 11 | **Abbruch (Meldung `101`):** Cursor unverändert; `slot[11] = 0`; `armour = 20`. |
| **E4: Slot 11 Tausch + 8-Bit-Wrap** | `slot[11] = −70` (`old = −71`, Rüstung `12`), `armour = 250`, `S = 31`, `F = 0`, Cursor `−69` (Rüstung `9`) | Tausch auf Slot 11 | Cursor `−71`; `slot[11] = −68` (`−69 + 1`); `armour = (250 + 9 − 12) & 255 = 247` (Zwischenwert `0x02a3e`: `3`, Endbyte `0x02a5c`: `247`). |
| **E5: Slot 11 Entnahme** | `slot[11] = −76` (`old = −77`, Rüstung `6`), `armour = 20`, Cursor `null` | Entnahme Slot 11 | Cursor `−77`; `slot[11] = 0`; `armour = 14`. |
| **E6: Slot 13 Ablage & Tausch (ohne `−49`)** | `slot[13] = −44` (`old = −45`), `armour = 20`, Cursor `−42` | Tausch auf Slot 13 | Cursor `−45`; `slot[13] = −41` (`−42 + 1`); `armour = 20` (unverändert). |
| **E7: Slot 13 Ablehnung Fremdcode** | `slot[13] = 0`, Cursor `−89` (oder `9`) | Ablage auf Slot 13 | Im Einzel-Slot-Adapter: **Abbruch** (`null`); keine Änderung. (Hinweis: Im Original leitet `0x027d2` `−89` auf Slot 12 um.) |
| **E8: Slot 14 Ablage & Entnahme `−31`** | `slot[14] = 0`, Akteur `a = 95`: `Save 5006 (4911+95) = 43`, `Save 6656 (6561+95) = 0`, Cursor `−31` | 1) Ablage, 2) Entnahme | Nach 1): Cursor `null`, `slot[14] = −30`, `Save 6656 = 252` (`−4`), `armour = 20`. Nach 2): Cursor `−31`, `slot[14] = 0`, `Save 6656 = 0`, `armour = 20`. |
| **E9: Slot 14 Tausch `−35` gegen `−31`** | `slot[14] = −30` (`old = −31`), `Save 6656 = 252`, Cursor `−35` | Tausch auf Slot 14 | Cursor `−31`; `slot[14] = −34`; `L_02bb7` feuert bei `0x02a54` für `old − 1 = −31` → `Save 6656 = 0`; `armour = 20`. |

---

## 5. Kurzer Abgleich mit Kit `f2a77b9` & Umsetzungsempfehlung

- **Ist-Stand `f2a77b9` (`known`):**
  - `original-equipment-runtime.ts:3–4, 11, 19`: unterstützt ausschließlich `slot === 12` und `−89..−82`; Slots `11`, `13`, `14` werden mit `null` abgelehnt.
  - `original-inventory-runtime.ts:6–9`: `simpleOriginalInventoryCode` deckt `−89..−60` ab (Slot 11 ist also bereits im Rucksack/Hand-Transfer enthalten), aber **nicht** `−48..−40` (Slot 13) und **nicht** `−39..−30` (Slot 14). Die Rüstungstabelle `armour` (Z. 8) enthält bereits **alle** Werte für Slot 11 (`−79` bis `−61`) exakt passend zu `L_03f22`!
  - `playtest.tsx:1300`: blendet `index === 11 || index >= 13` explizit aus.
- **Umsetzungsempfehlung (nur statisch, gestaffelt):**
  1. **Slot 11 zuerst:** Alle benötigten Save-Offsets (`111+c`, `1296+c`, `1301+c`, `1336+c`) und alle `L_03f22`-Rüstungswerte existieren bereits; nur das Wert-Gate (`S`) und Flag-Gate (`F`) müssen als reine Prüfung ergänzt werden (Entnahme bleibt wie im Original ohne Gate).
  2. **Slot 14 als zweites:** Für `−39..−30` (inkl. `−31`-Toggle auf `4911+a` / `6561+a` für `a = 90..110`) vollständig deterministisch; zusätzlich `−39..−30` in `simpleOriginalInventoryCode` prüfen, falls sie im Inventar bewegt werden sollen.
  3. **Slot 13 vorsichtig freigeben:** Für `−48..−40` trivial (stat-/effektfrei); Code `−49` bewusst ausgeklammert lassen, bis geklärt ist, wie die Stapel-Überschneidung (`T4bbc[10]`/`T4bd4[c][10]`) im Kit behandelt werden soll.

## Offene Punkte
- **Band-Umleitung (`0x027b3`–`0x02826`, `known`):** Im Original lenkt jeder Klick auf irgendeines der vier Ausrüstungsbänder `11..14` einen gültigen Ausrüstungscode in seinen Zielslot um. Ob das Kit diese Umleitung abbildet oder bei strikter Slot-Bindung bleibt, ist eine Produktentscheidung.
- **Indizes `a = 110` in `L_02bb7` (`suspected`):** `0x02c04` prüft `a <= 110` (`oinfeg(110)`), während das Save-Layout für `T3d2e`/`T43ba` 110 Bytes (`0..109`) führt. Index `110` läse/schriebe das Folgebyte im RAM — im Kit konservativ bei `90..109` abgrenzen bzw. Array-Grenze prüfen (`unknown`, ob Byte `110` im Original je `43` sein kann).
- **Passive Effekte von Slot 13/14 außerhalb von `0x026cf`–`0x02a66` (`unknown`):** Hier wurde nur das An-/Ablegen und Tauschen geprüft, nicht ob andere Spielroutinen (z. B. Kampf/Magie) Slot 13/14 später auslesen.

Keine Original-SAV-Werte, Originalbytes, Dumps, Namen, Box- oder Backup-Pfade in diesem Bericht.
