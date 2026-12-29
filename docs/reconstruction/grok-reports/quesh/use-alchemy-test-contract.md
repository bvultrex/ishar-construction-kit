# Ishar 2 – Lokaler Codex-Testvertrag: Benutzen/Verbrauchen (`G03`, `C1–C13`) & Code-`16`-Alchemie/Verwerfen (`G04`, `A1–A13`)

Stand: rein statischer Testvertrag (keine neue Forschung, kein Emulator-Lauf, keine Produktänderung). Alle Ausgangs- und Erwartungswerte sind vollständig synthetisch. Keine Item-, Akteur- oder Figurennamen, keine Originalwerte. Fallnamen `C1–C13` (G03) und `A1–A13` (G04) sind kollisionsfrei zu `U1–U13` (N102). Jeder Befund trägt eine explizite Evidenzstufe (`known` / `suspected` / `unknown`).

**Quellen (SHA-256-Präfix ≤ 12 Zeichen / Commit):**

- **Statische Verträge:** `item-use-consume-contract.md` (N71, `FRISE.IO` `27117c124caf`, `OBJET.IO` `51ec1fdf24be`), `alchemy-brew-contract.md` (N89, `SOURIS.IO` `78df7c73f880`, `IO.IO` `0df1f34cf251`), `world-item-use-contract.md` (N98), `code16-nonstack-swap-d1d2-contract.md` (N102), `gesort-heal-cure-contract.md` (N86)
- **Native Nachweise (Hoth & Alderaan):** `item-use-stacks-native.md` (N75), `item-use-code16-native.md` (N76), `item-use-edge-cases-native.md` (N78), `alchemy-brew-native.md` (N93), `alchemy-world-recipes-native.md` (N94), `code16-ground-discard-native.md` (N67), `world-item-use-native.md` (N113)
- **Branch-Stand (`git fetch` mit vollem Refspec, nur `git show`):** `origin/workbench/playable-slice` Commit **`d4fa015`** (nicht neuer als `d4fa015`; lokaler Clone-`HEAD` unverändert `bb42748`); `origin/grok/reports-2026-10-18` Commit `1a08451`.

---

## 1. G03 – Benutzen und Verbrauchen (`FRISE.IO L_03ccf..L_03f21`, `C1–C13`)

### 1.1 Einstiegs-Gate, Stapel-Semantik & Save-Felder (`known`)

- **Trigger:** Geöffnetes Charakterblatt (`0x2ab7 == 1`), Klick auf Benutzen-Zone (`x ∈ [184..207]`, `y ∈ [99..115]`, Aufruf `0x02ab5 -> L_03ccf`). Kein Konsum über Porträt-Drop oder Rechtsklick.
- **Einstiegs-Gate (`0x03ccf`):** Für die aktuell geöffnete Figur `c` muss **`HP(c) > 0`** (`Save 996 + 2c`, BE16) **UND** **`class(c) != -1`** (`Save 1276 + c`, Byte) gelten; sonst sofort `cret` (**0 Save-Writes**, Cursor unverändert).
- **Dispatch (`0x03ce9`):** Akzeptiert ausschließlich die 4 Codes **`-57`**, **`-51`**, **`-50`** und **`16`**. Alle anderen Codes (inkl. `-59..-52`, `-49`, positive Codes `!= 16`, negative Nicht-Stapel) fallen ohne Save-Writes zu `L_03f1d`.
- **Stapel-Dekrement (`Save 7629 + 20c + (Code + 59)`):** Der persistente Inventar-Stapelzähler wird bereits beim **vorherigen Aufnehmen** auf den Cursor (`takeOriginalStackItem`, ganz oder einzeln) dekrementiert; `L_03ccf` selbst greift **nicht** auf `Save 7629+...` zu, sondern verbraucht die gesamte transiente Cursor-Menge `q = T4bbc[Code + 59]` und nullt anschließend `T4bbc[Code + 59] = 0` und `0x2d16 = 0`.
- **Status-Icon-Routine `L_01f41(c, s)` (`Save 7579 + 10c + j`, `j = 0..9`):** Duplikat-Schutz in Pass 1 (ist `s` bereits enthalten → 0 Writes); Pass 2 schreibt `s` in den ersten freien Slot `== 0` (alle 10 voll → 0 Writes).

### 1.2 Synthetische Testfälle `C1–C13`

Gemeinsame Basis: gültiger 8359-Byte-Puffer, Charakterblatt für `c = 0` geöffnet (`class(0) != -1`, `HP = 30`, `MaxHP = 50`), `Food = 50`, `Save[1266..1267] = 0`, `Save[7579..7588] = [0..0]`, Stapel zuvor per Entnahme (`Save 7629+20c+(Code+59)` bereits entsprechend reduziert) mit Menge `q` am Cursor gehalten, sofern nicht anders angegeben.

| ID | Code-Klasse & Ausgang (synthetisch) | Gates (`HP`, `class`, Ziel) | Effekt-Writes | Verbrauch / Stapel-Dekrement & Cursor | Evidenz |
|---|---|---|---|---|---|
| `C1` | Stapel `-57`, `q = 3`, `HP = 20`, `MaxHP = 50` | `HP > 0`, `class != -1`, `c = 0` | `Save[996..997] (HP): 20 -> 35` (`+ q * 5`) | `Save[7631]` unverändert (bereits bei Entnahme dekrementiert); `T4bbc[2] -> 0`, Cursor `0` | **nativ** (N75 `SW-U1`, `known`) |
| `C2` | Stapel `-57`, `q = 3`, `HP = 40`, `MaxHP = 50` (Clamp) | erfüllt | `Save[996..997] (HP): 40 -> 50` (Cap `MaxHP`) | `T4bbc[2] -> 0`, Cursor `0` | **nativ** (N75 `SW-U2`, `known`) |
| `C3` | Stapel `-57`, `q = 3`, `HP = 50`, `MaxHP = 50` (voll) | erfüllt (kein Voll-Schutz!) | `Save[996..997]` bleibt `50` | **dennoch verbraucht:** `T4bbc[2] -> 0`, Cursor `0` | **nativ** (N75 `SW-U3`, `known`) |
| `C4` | Stapel `-50`, `q = 3`, `Food = 30` (`Save[1326]`) | erfüllt | `Save[1326]: 30 -> 60` (`+ q * 10`) | `Save[7638]` unverändert in `L_03ccf`; `T4bbc[9] -> 0`, Cursor `0` | **nativ** (N75 `SW-U4`, `known`) |
| `C5` | Stapel `-50`, `q = 3`, `Food = -10` (`0xf6`, `signed8`) | erfüllt | `Save[1326]: -10 -> 20` (`signed8 + 30`) | `T4bbc[9] -> 0`, Cursor `0` | **nativ** (N75 `SW-U4B`, `known`) |
| `C6` | Stapel `-50`, `q = 3`, `Food = 85` (Clamp) | erfüllt | `Save[1326]: 85 -> 100` (Cap `100`) | `T4bbc[9] -> 0`, Cursor `0` | **nativ** (N75 `SW-U5`, `known`) |
| `C7` | Stapel `-50`, `q = 3`, `Food = 100` (voll) | erfüllt (kein Voll-Schutz!) | `Save[1326]` bleibt `100` | **dennoch verbraucht:** `T4bbc[9] -> 0`, Cursor `0` | **nativ** (N75 `SW-U6`, `known`) |
| `C8` | Stapel `-51`, `q = 3`, `Save[1266..1267] = 7` | erfüllt | **`Save[1266..1267]: 7 -> 30`** (Überschreiben `q * 10`, kein Addieren) + `Save[7579]: 0 -> 99` | `Save[7637]` unverändert in `L_03ccf`; `T4bbc[8] -> 0`, Cursor `0` | **nativ** (N75 `SW-U7`, `known`) |
| `C9` | `L_01f41` Mehrfach-Status & Duplikat-Schutz (`-51` + `16 (1101,1)` bzw. doppeltes `-51`) | erfüllt | Fall A: `Save[7579..7580] -> [99, 98]`; Fall B (bereits `99` in `7579`): `Save[1266] = q*10`, **kein zweites `99`** | `-51` verbraucht (`0`), Code `16` bleibt `16` | **nativ** (N75 `SW-U7D`, N78 `3a/3b`, `known`) |
| `C10` **Ablehnung** | Nicht-Stapel `9` am Cursor | `HP > 0`, `class != -1` | **0 Writes** (Code außerhalb `{-57,-51,-50,16}`) | kein Verbrauch; Cursor bleibt `9` | **nativ** (N75 `SW-U8`, `known`) |
| `C11` **Ablehnung** | Nicht-benutzbare Stapelcodes `-49` (`q=5`) bzw. `-55` (`q=5`) | `HP > 0`, `class != -1` | **0 Writes** | kein Verbrauch; `Save[7639/7633]` unverändert, Cursor unverändert | **nativ** (N78 `1a/1b`, `known`) |
| `C12` **Ablehnung** | Stapel `-57` (`q = 3`) auf Figur `c = 1` mit **`HP = 0`** (`class != -1`) | **Gate `HP > 0` verfehlt** | **0 Writes** | kein Verbrauch; Cursor bleibt `{id: -57, q: 3}` | **nativ** (N78 `2`, `known`) |
| `C13` **Ablehnung / Grenze** | Fall A: Figur mit **`class == -1`** (`0xff`); Fall B: `-51` auf `c = 0` mit allen 10 Status-Slots `Save[7579..7588] != 0` | Fall A: `class`-Gate verfehlt; Fall B: `L_01f41` voll | Fall A: **0 Writes**; Fall B: `Save[1266] = q*10`, **0 Status-Slot-Writes** (kein Überlauf über Slot 9) | Fall A: Cursor unverändert; Fall B: Cursor `0` | **statisch** (N71 §2.3, §4, `known` statisch) |

---

## 2. G04 – Code-`16`-Auswertung, Verwerfen & Weltrezepte (`A1–A13`)

### 2.1 Rezept-Tupel (`Save 10..11` = `a`, `Save 12..13` = `b`, BE16 `signed16`) (`known`)

- **Konsum (`FRISE.IO L_03e06..0x03f1c`):** strikte `if / else if`-Kette auf `(a, b)` → danach immer `Save[10..11] = 0`, `Save[12..13] = 0`. **Cursor `0x2d16` bleibt `16`** (nicht geleert!).
- **Zweistufiges Verwerfen (`FRISE.IO L_03a01`, `0x03a31..0x03a56`, Zone `x ∈ [232..255], y ∈ [99..115]`):**
  - **Stufe 1 (`a != 0 || b != 0`):** leert `Save[10..11] = 0` und `Save[12..13] = 0`; **Cursor bleibt `16`**.
  - **Stufe 2 (`a == 0 && b == 0`):** verwirft Cursor (`0x2d16 = 0`); **0 Save-Writes**.
- **Weltrezepte (`SOURIS.IO 0x00810..0x00867`):** Klick mit Cursor `16` auf 3D-Entität `cmatent == 1`:
  - `T3d2e == 41` mit `(2100, 1000)` → `Save[10..13] -> (0, 0)`, Signal `34` → `Save[78..79]` (`0x50a9`/`0x50aa`): `0 -> 1`, **Cursor bleibt `16`**.
  - `T3d2e == 25` mit `(11, 10)` → `Save[10..13] -> (0, 0)`, Signal `34` → `Save[38..39]` (`0x4fc3`): `0 -> 1`, **Cursor bleibt `16`**.

### 2.2 Synthetische Testfälle `A1–A13`

Gemeinsame Basis: Figur `c = 0` (`HP = 30`, `class != -1`), Cursor `{id: 16}` (außer `A1`), betroffene Ziel-Offsets starten auf `0` (außer explizit genannt).

| ID | Szenario & Ausgang `(a, b)` (synthetisch) | Aktion | Erwartete Writes (Reihenfolge) | Cursor danach | Evidenz |
|---|---|---|---|---|---|
| `A1` **Referenz (im Kit vorhanden)** | Zutaten-Zugabe auf Code `16` in Rucksack `0..8` / Hand `9/10`: `-59..-56` → `b += q*{1000,100,10,1}`, `-55..-52` → `a += q*{1000,100,10,1}`, `-51` → `a = -1`, `-50/-49` → Abbruch, `signed16`-Überlauf | Stapel auf Slot mit Code `16` | `Save[10..11]` bzw. `Save[12..13]` gemäß Multiplikator (`-50/-49`: 0 Writes) | geleert (bei `-50/-49`: unverändert) | **nativ** (N93 `SW-ALC1–10`) · **im Kit `d4fa015` vorhanden** (`f2a77b9`, `da466ac`, `78326d8`) |
| `A2` **Rezept 1** | `(1101, 0)`, `Save[1321] = 50` | Benutzen (`L_03e06`) | `Save[1321] (0x2eee+c): 50 -> 100` → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `1a`, `known`) |
| `A3` **Rezept 2** | `(101, 2)`, `Save[1326] = 50` | Benutzen (`L_03e2b`) | `Save[1326] (0x2ef6+c): 50 -> 100` → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `1b`, `known`) |
| `A4` **Rezept 3** | `(1101, 1)`, `Save[1226..1227] = 0`, `Save[7579..7580] = [99, 0]` | Benutzen (`L_03e4f`) | `Save[1226..1227] (0x2e62+2c) = 15` → `Save[7580] = 98` (`L_01f41`) → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `1c`, N78 `3a`, `known`) |
| `A5` **Rezept 4** | `(1, 1)`, `Save[1186..1187] = 50` | Benutzen (`L_03e81`) | `Save[1186..1187] (0x2e26+2c) = 1` → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `1d`, `known`) |
| `A6` **Rezept 5** | `(0, 101)`, `Save[7734] = 0` | Benutzen (`L_03ea5`) | `Save[7734] (0x4c7e+c): 0 -> 1` → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `1e`, `known`) |
| `A7` **Fallback `a > 0`** | `(123, 456)` (unpassend, `a > 0`), `Save[1266..1267] = 0`, `Save[7579] = 0` | Benutzen (`L_03ec9`) | `Save[1266..1267] (0x2e92+2c) = 1` → `Save[7579] = 99` → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `2a`, `known`) |
| `A8` **Fallback `a <= 0`** | `(0, 5)` bzw. `(-1, 2)` (`a <= 0, b != 0`), `Save[1266..1267] = 0`, `Save[7579] = 0` | Benutzen (`L_03ec9 -> L_03efa`) | `Save[1266..1267] (0x2e92+2c) = 5` → `Save[7579] = 99` → `Save[10..13] -> (0, 0)` | **bleibt `16`** | **nativ** (N76 `2b`, `known`) |
| `A9` **Leer `(0, 0)`** | `(0, 0)` | Benutzen (`L_03f11`) | `Save[10..13]` bleibt `(0, 0)` (**0 Byte-Änderungen**) | **bleibt `16`** | **nativ** (N76 `3`, `known`) |
| `A10` **Verwerfen (2-stufig)** | `(0, 101)` (gefüllt), Cursor `16` | 1. Klick Verwerfen (`L_03a01`), danach 2. Klick Verwerfen | **1. Klick:** `Save[10..13] -> (0, 0)`; **2. Klick:** **0 Save-Writes** | **1. Klick: bleibt `16`**; **2. Klick: `0` (verworfen)** | **nativ** (N67 Teil b, `known`) |
| `A11` **Weltrezept 1** | `(2100, 1000)`, `Save[78..79] = 0`, Akteur `cmatent == 1, T3d2e == 41` (`0x35ce == facing`) | Klick auf Akteur `41` (`SOURIS 0x00810`) | `Save[10..13] -> (0, 0)`, Signal `34` → **`Save[79] (0x50aa): 0 -> 1`** | **bleibt `16`** (kein Drop) | **nativ** (N113 `WIU11D`, `known`) |
| `A12` **Weltrezept 2** | `(11, 10)`, `Save[38..39] = 0`, Akteur `cmatent == 1, T3d2e == 25` (`0x35ce == facing`) | Klick auf Akteur `25` (`SOURIS 0x0083f`) | `Save[10..13] -> (0, 0)`, Signal `34` → **`Save[38..39] (0x4fc3): 0 -> 1`** | **bleibt `16`** (kein Drop) | **nativ** (N94 §3.1, `known`) |
| `A13` **Ablehnungen (0 Writes)** | Fall A: `(123, 456)` mit `16` auf Akteur `T3d2e ∈ {25, 41}`; Fall B: `(1101, 0)` mit `16` auf Benutzen bei **`HP = 0`** | Fall A: Klick auf Akteur; Fall B: Benutzen-Icon | **jeweils 0 Writes** (`Save[10..13]` & Weltflags unverändert) | **bleibt `16`** | Fall A **nativ** (N94 §3.2); Fall B **statisch** (N71/N89 `T6`) |

---

## 3. Kit-Abweichungen gegen `workbench/playable-slice` (`d4fa015`, `known`)

Statische Prüfung per `git show` gegen Commit **`d4fa015`** (lokaler `HEAD` bleibt `bb42748`, keine Produktänderung).

| Bereich | Datei (`d4fa015`) | Zeilen | Konkrete Abweichung / Lücke |
|---|---|---|---|
| **Bereits vorhanden (`A1`)** | `src/lib/ishar/original-hand-runtime.ts` | Z. 26–37 | Zutaten-Zugabe auf Code `16` in Rucksack `0..8` und Hand `9/10` (`-59..-51`, `-50/-49`-Abbruch, D1/D2-Fix aus `da466ac`/`78326d8`) ist vollständig umgesetzt (`vorhanden`). |
| **G03 Benutzen/Verbrauchen (`C1–C13`)** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` (kein Modul, kein UI-Trigger im Charakterblatt `playtest.tsx:1318-1339`) | **`FRISE L_03ccf..L_03f21`** (`-57`, `-51`, `-50`, `16`) sowie **`L_01f41`** (`Save 7579+10c+j`) fehlen vollständig. |
| **G04 Code-`16`-Auswertung (`A2–A9`)** | `src/lib/ishar/original-hand-runtime.ts`; `src/routes/playtest.tsx` | `original-hand-runtime.ts:26-37` (nur Befüllung); `playtest.tsx` (kein Konsum-Handler) | Alle 5 Konsum-Rezepte (`(1101,0)`, `(101,2)`, `(1101,1)`, `(1,1)`, `(0,101)`), beide Fallbacks (`a>0` / `a<=0`) und die Nullung von `Save 10/12` bei Erhalt von Cursor `16` fehlen vollständig. |
| **G04 Zweistufiges Verwerfen (`A10`)** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` | `FRISE L_03a01` (`0x03a31..0x03a56`: 1. Klick leert `Save 10/12` bei Erhalt von Cursor `16`, 2. Klick verwirft Cursor) fehlt vollständig. |
| **G04 Weltrezepte (`A11–A13`)** | `src/lib/ishar/original-actor-signal.ts`; `src/routes/playtest.tsx` | `original-actor-signal.ts:1-60` (nur `EATT.IO`, keine Save-Writes); `playtest.tsx:957` | `SOURIS.IO 0x00810..0x00867` (Code `16` mit `(2100,1000)` auf Typ `41` → `Save 79=1` bzw. `(11,10)` auf Typ `25` → `Save 38..39=1`) fehlt vollständig. |

---

## 4. Abnahmegrenzen & Native Kandidaten

### 4.1 Abnahmegrenzen
- **G03 (`13` Fälle `C1–C13`):** `12` nativ belegt (`C1–C12`), `1` nur statisch (`C13`), `0` `pending`.
- **G04 (`13` Fälle `A1–A13`):** `12` nativ belegt (`A1–A12` + `A13` Fall A), `1` gemischt (`A13`: Fall A nativ N94, Fall B `HP <= 0` statisch N71/N89), `0` `pending`. *(In der Gesamtbilanz: `24` nativ, `2` statisch [`C13`, `A13` Fall B], `0` `pending`.)*
- Alle nativen Nachweise stammen aus synthetischen Patch-Läufen in DOSBox-X; der Kit-Abgleich gegen `d4fa015` ist rein statisch via `git show`. Die periodische Tick-Auswertung von `Save 1186/1226/1266` in der Hauptschleife liegt außerhalb von `L_03ccf`.

### 4.2 Native Kandidaten (Hoth / Alderaan)
1. **`C13` Fall B (`L_01f41` bei 10 voll belegten Status-Slots `Save[7579..7588] != 0`):** Statisch bricht `L_01f41` mit 0 Status-Writes ab ohne das Nachbarbyte `7589` zu überschreiben; eine Kurzprobe sichert die Array-Obergrenze nativ ab.
2. **`A13` Fall B (Code `16` mit `(1101, 0)` auf Benutzen-Icon bei `HP <= 0`):** N78 prüfte das `HP <= 0`-Gate nativ mit `-57`, nicht mit Code `16`; eine Kurzprobe bestätigt nativ, dass `Save 10/12` bei `HP == 0` nicht genullt werden.
3. **`A8` Variante mit negativem `a = -1` (nach `-51`-Zugabe, z. B. `(-1, 2)`):** N76 `2b` prüfte `(0, 5)` (`a == 0`); eine Kurzprobe mit `a = -1` schließt auch den nach `-51`-Zugabe real entstehenden negativen `a`-Wert nativ ab.
