# Ishar 2 – Lokaler Codex-Testvertrag: Welt-Trigger und Türformen (`W1–W27`)

Stand: rein statischer Testvertrag (keine neue Forschung, kein Emulator-Lauf, keine Produktänderung). Alle Ausgangs- und Erwartungswerte sind vollständig synthetisch. Keine Item-, Akteur- oder Figurennamen, keine Original-Save-Werte. Jeder Befund trägt eine explizite Evidenzstufe (`known` / `suspected` / `unknown` bzw. `pending`).

**Quellen (SHA-256-Präfix ≤ 12 Zeichen / Commit):**

- **N98 (statisch):** `world-item-use-contract.md` (`SOURIS.IO` `78df7c73f880`, Empfänger-Skripte `3bf74074cf6a`, `61be39a4651d`, `23003e5427af`, `c6effa5f75d7`)
- **N113 (nativ, Hoth):** `world-item-use-native.md` (Commit `958e93c`, aktueller Stand auf `origin/grok/reports-2026-10-18` `5664ebc`; Läufe `WIU1B`, `WIU1BP`, `WIU2`–`WIU7`, `WIU8D`–`WIU11D`)
- **N131 (nativ, Alderaan):** `door-forms-armor-wrap-native.md` (T1–T3 `Save 7389/7410/7411` inkl. T3-Gate `Save 80..81`; Läufe `DFABA`–`DFAEB`)
- **Kit-Stand (statischer Abgleich via `git show`):** `origin/workbench/playable-slice` Commit `d4fa015` (lokaler Clone-`HEAD` unverändert `bb42748`).

---

## 1. Betroffene Save- und Laufzeitfelder (`known`)

| Feld | MAIN | Save-Offset | Breite / Endianness | Persistenz / Rolle |
|---|---|---|---|---|
| Cursor-Code | `0x2d16` | – | Wort (signed16) | flüchtig; Einstieg `0x007b0` (`> 0`), `0x00a1f` (`< -9`), `0x00c3e` (`0x4aa0 == 1`) |
| Szenen-/Sondermodus-Flag | `0x4aa0` | – | Byte | flüchtig (`0` = Normalmodus, `1` = Szenenmodus `L_00c3e`) |
| Aktuelle Szene | `0x4ef2` | `18..19` | BE16 | persistent (T7: `scene == 9`) |
| Szenenmodus-Flag A (`mat 100`) | `0x4f13` | `20..21` | BE16 | persistent (`L_00c3e`: `9` → `3`) |
| Szenenmodus-Flag B (`mat 101`) | `0x4fc0` | `32..33` | BE16 | persistent (`L_00c3e`: `-15` → `1`) |
| T7-Statuswort | `0x4fc2` | `36..37` | BE16 (signed16) | persistent (T7: `-1 -> 1`) |
| T4-Statuswort (Typ `30`) | `0x50a8` | `76..77` | BE16 (Low-Byte `77`) | persistent (`-18 -> 1`, `-27/-28/-29 -> 2`) |
| Typ-`41`-Statuswort | `0x50aa` | `78..79` | BE16 (Low-Byte `79`) | persistent (Code `16` mit `(2100, 1000)` → `1`) |
| T3-Vorbedingungs-Flag | `0x50ab` | `80..81` | BE16 (Low-Byte `81`) | persistent (T3 erfordert `== 1`, bleibt unverändert) |
| Mixtur-Wörter A / B (Code `16`) | `0x4fa6` / `0x4fa8` | `10..11` / `12..13` | BE16 | persistent (bei Typ `41`: `2100/1000 -> 0/0`) |
| Sockel-Slots (`mat 69`, `k = 0..4`) | `0x50ae` | `106 + k` | Byte (5 B) | persistent (Codes `2..6`) |
| Bodentabelle (`id = 0..199`) | `0x1c78` / `0x1d40` / `0x1e08` / `0x3857` | `336+id` / `536+id` / `736+id` / `8039+id` | Byte | persistent (`row/col/map/facing`) |
| Tür-Flags (`d = 0..49`) | `0x4aa4` | `7381 + d` | Byte | persistent (T1: `d=8` = `7389`, T2: `d=29` = `7410`, T3: `d=30` = `7411`, T5: `d=11` = `7392`) |
| Schalter-Flags (`i = 0..49`) | `0x4ad8` | `7431 + i` | Byte | persistent (T5: `i=11` = `7442`; Nische: `i = |cellB| - 10`) |

---

## 2. Synthetische Testfälle `W1–W27`

Gemeinsame Basis (sofern im Testfall nicht anders angegeben): gültiger 8359-Byte-Puffer, Charakterblatt geschlossen (`0x2ab7 == 0`, `0x4fcf == 0`), Viewport-Klick (`x < 256 && y > 72`), Normalmodus (`0x4aa0 == 0`), `c0` lebendig (`HP > 0`), unbeteiligte Tür-/Schalter-/Statusfelder `= 0`.

### 2.1 Türformen T1–T3 (`SOURIS.IO 0x00a50..0x00b02`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Cursor-Ergebnis | Evidenz |
|---|---|---|---|---|---|
| `W1` **T1 positiv** | Cursor `-17`, `Save[7389] = 0`, `Save[80..81] = 0` | Klick auf `mat 66` | **`Save[7389]: 0 -> 1`** (`0x4aa4[8]`); `Save[80..81]` bleibt `0` | **bleibt `-17`** (nicht verbraucht) | **nativ** (N131, Alderaan `DFABB`, `known`) |
| `W2` **T1 Gegenprobe** | Cursor `-21` (falscher Code), `Save[7389] = 0` | Klick auf `mat 66` | **0 Writes** | **bleibt `-21`** | **nativ** (N131, Alderaan `DFABA`, `known`) |
| `W3` **T2 positiv** | Cursor `-21`, `Save[7410] = 0`, `Save[80..81] = 0` | Klick auf `mat 67` | **`Save[7410]: 0 -> 1`** (`0x4aa4[29]`), Signal `19` an `0x0043`; `Save[80..81]` bleibt `0` | **bleibt `-21`** (nicht verbraucht) | **nativ** (N131, Alderaan `DFACB`, `known`) |
| `W4` **T2 Gegenprobe** | Cursor `-17` (falscher Code), `Save[7410] = 0` | Klick auf `mat 67` | **0 Writes** | **bleibt `-17`** | **nativ** (N131, Alderaan `DFACA`, `known`) |
| `W5` **T3 positiv** | Cursor `-22`, `Save[7411] = 0`, **`Save[80..81] = 1`** | Klick auf `mat 68` | **`Save[7411]: 0 -> 1`** (`0x4aa4[30]`), Signal `19` an `0x0043`; `Save[80..81]` bleibt `1` | **bleibt `-22`** (nicht verbraucht) | **nativ** (N131, Alderaan `DFAEB`, `known`) |
| `W6` **T3 Gegenprobe Flag 0** | Cursor `-22`, `Save[7411] = 0`, **`Save[80..81] = 0`** | Klick auf `mat 68` | **0 Writes** (`Save[7411]` bleibt `0`, `Save[80..81]` bleibt `0`) | **bleibt `-22`** | **nativ** (N131, Alderaan `DFADA`, `known`) |
| `W7` **T3 Gegenprobe Code** | Cursor `-17` (falscher Code), `Save[7411] = 0`, `Save[80..81] = 1` | Klick auf `mat 68` | **0 Writes** (`Save[7411]` bleibt `0`, `Save[80..81]` bleibt `1`) | **bleibt `-17`** | **nativ** (N131, Alderaan `DFAEA`, `known`) |

### 2.2 Akteur-Trigger T4 (`T3d2e == 30`, `SOURIS.IO 0x00b06..0x00b7f`)

Hinweis zur Klickbarkeit (`EAFF.IO`, nativ belegt in N113): Auf `map != 1` muss ein auf der Partyzelle stehender Akteur `0x35ce == facing` erfüllen.

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Cursor-Ergebnis | Evidenz |
|---|---|---|---|---|---|
| `W8` **T4a positiv** | Cursor `-18`, `Save[76..77] = 0`, Akteur `cmatent == 1, T3d2e == 30` (`0x35ce == facing`) | Klick auf Akteur `30` | Signal `34` → **`Save[77] (0x50a8): 0 -> 1`** | **verbraucht (`0`)** | **nativ** (N113, Hoth `WIU8D`, `958e93c`, `known`) |
| `W9` **T4b positiv** | Cursor `-27` (stellv. `-27/-28/-29`), `Save[76..77] = 0`, Akteur `T3d2e == 30` | Klick auf Akteur `30` | Signal `99` → **`Save[77] (0x50a8): 0 -> 2`** (bei Entnahme aus Hand zuvor Hand-Entnahme-Delta `±Δ` auf `Save[1336+c]`) | **verbraucht (`0`)** | **nativ** (N113, Hoth `WIU9D`, `958e93c`, `known`) |
| `W10` **T4 Quirk** | Cursor `-89` (beliebiger Code `< -9` außer `-18/-27/-28/-29`), `Save[76..77] = 0`, Akteur `T3d2e == 30` | Klick auf Akteur `30` | **`Save[77]` bleibt `0`** (kein Signal, 0 Quest-Writes) | **still gelöscht (`0`)** (`L_00b4f..L_00b74`) | **nativ** (N113, Hoth `WIU10D`, `958e93c`, `known`) |
| `W11` **T4 Ablehnung** | Cursor `-18`, `ctstform(1, 0) != -1`, aber `cmatent != 1` oder `T3d2e != 30` | Klick auf Entität | **0 Writes** (kein Fallthrough zu T5–T7) | **bleibt `-18`** | **statisch** (N98 `0x00b34 -> L_00b7f`, `known` statisch) |

### 2.3 Zell-Trigger T5 (`B == 71`), T6 (`B == 89`) und T7 (`scene == 9`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Cursor-Ergebnis | Evidenz |
|---|---|---|---|---|---|
| `W12` **T5 mit Szene `35`** | Cursor `-19`, `cellB == 71`, `facing == 4`, Szene `35` aktiv, kein `ctstform(1)`-Treffer, `Save[7442] = 0`, `Save[7392] = 0` | Viewport-Klick (`0x00b83`) | **`Save[7442] (0x4ad8[11]): 0 -> 1`**, **`Save[7392] (0x4aa4[11]): 0 -> 1`**, `Save[8102]: 0 -> 4`, Szenen-Flags `Save[1492/1500]: 0 -> 1` | **verbraucht (`0`)** | **nativ** (N113, Hoth `WIU3B`, `958e93c`, `known`) |
| `W13` **T5 ohne Szene `35`** | Cursor `-19`, `cellB == 71`, `facing == 4`, **Szene `35` nicht aktiv**, `Save[7442] = 0` | Viewport-Klick (`0x00b83`) | Hoth `WIU3`: `Save[8102]: 0 -> 4`, `Save[7442]` bleibt `0`; genaue Abgrenzung der `0x008a`-Ausführung ohne Szene `35` in Prüfung | **verbraucht (`0`)** (`WIU3`) | **`pending`** (Alderaan in Arbeit; Vorlauf N113 `WIU3`) |
| `W14` **T5 Gegenprobe** | Cursor `-19`, `cellB == 71`, **`facing == 2`** (`!= 4`), `Save[7442] = 0` | Viewport-Klick | **0 Writes** (`Save[7442]` und `Save[8102]` unverändert) | **bleibt `-19`** | **nativ** (N113, Hoth `WIU4`, `958e93c`, `known`) |
| `W15` **T6 Verbrauch** | Cursor `-20`, `cellB == 89`, passendes `facing` (N98 `2`; N113 `WIU5` bei `facing == 3` beobachtet Verbrauch), kein `ctstform(1)`-Treffer | Viewport-Klick (`0x00bc5`) | `SOURIS.IO`-Verbrauch ohne direkten Schalter-Write | **verbraucht (`0`)** | **nativ (Verbrauch)** (N113, Hoth `WIU5`, `958e93c`, `known`) |
| `W16` **T6 Folgeaktion** | Wie `W15` mit aktiver Empfänger-Szene (`0x008a` Modus `2`) | Viewport-Klick (`0x00bc5`) | Folgeaktion von `0x008a` Modus `2` (inkl. Klärung `facing == 2` vs. `3`) noch nicht abschließend nativ belegt | **verbraucht (`0`)** | **`pending`** (Alderaan in Arbeit) |
| `W17` **T7 positiv** | Cursor `-14`, `Save[18..19] = 9`, **`Save[36..37] = -1`**, kein `ctstform(1)`-Treffer | Viewport-Klick (`0x00c07`) | **`Save[36..37] (0x4fc2): -1 -> 1`** | **verbraucht (`0`)** | **nativ** (N113, Hoth `WIU6`, `958e93c`, `known`) |
| `W18` **T7 Gegenprobe** | Cursor `-14`, `Save[18..19] = 9`, **`Save[36..37] = 0`** (`!= -1`) | Viewport-Klick | **0 Writes** (`Save[36..37]` bleibt `0`) | **bleibt `-14`** | **nativ** (N113, Hoth `WIU7`, `958e93c`, `known`) |

### 2.4 Positive Codes auf Akteur `41`, Nische (`17..22`), Sockel (`mat 69`) & Szenenmodus (`L_00c3e`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Cursor-Ergebnis | Evidenz |
|---|---|---|---|---|---|
| `W19` **Akteur `41` + `16`** | Cursor `16`, `Save[10..11] = 2100`, `Save[12..13] = 1000`, `Save[78..79] = 0`, Akteur `cmatent == 1, T3d2e == 41` (`0x35ce == facing`) | Klick auf Akteur `41` (`0x007c6`) | **`Save[10..11]: 2100 -> 0`**, **`Save[12..13]: 1000 -> 0`**, **`Save[79] (0x50aa): 0 -> 1`** | **bleibt `16`** (kein Boden-Drop) | **nativ** (N113, Hoth `WIU11D`, `958e93c`, `known`) |
| `W20` **Nische-Drop** | Cursor `17` (Bereich `17..22`), `map = 5` (`!= 1`), Zelle `A == 78`, `B == -34` (`|B|-10 = 24`), `Save[7455] = 0` | Viewport-Klick (`0x00958..0x009a0`) | 4-Feld-Boden-Drop auf Partyzelle (`Delta 0/0`, `Save[8056] = facing`) + **`Save[7455] (0x4ad8[24]): 0 -> 1`** | **abgelegt (`0`)** | **nativ** (N113, Hoth `WIU1B`, `958e93c`, `known`) |
| `W21` **Nische-Pickup** | Cursor leer (`0`), Code `17` liegt in Nische `A == 78, B == -34, map = 5`, `Save[8056] = 1`, `Save[7455] = 1` | Klick auf Boden-`17` (`0x005e9..0x0060c`) | 3-Feld-Löschung (`WorldRow/Col/Map[17] -> 0`, `Save[8056]` bleibt `1`) + **`Save[7455] (0x4ad8[24]): 1 -> 0`** | **erhält `17`** | **nativ** (N113, Hoth `WIU1BP`, `958e93c`, `known`) |
| `W22` **Nische Negativkontrolle** | Cursor `9` (`∉ 17..22`), gleiche Nischenzelle `A == 78, B == -34, map = 5`, `Save[7455] = 0` | Viewport-Klick | regulärer 4-Feld-Boden-Drop auf Partyzelle (`Save[8048] = facing`); **`Save[7455]` bleibt `0`** | **abgelegt (`0`)** | **nativ** (N113, Hoth `WIU2`, `958e93c`, `known`) |
| `W23` **Sockel `mat 69` positiv** | Cursor `3` (`2..6`), `map = 4, (row, col) = (15, 22), facing = 1`, `Save[106..110] = [2, 0, 0, 0, 0]` | Klick auf `mat 69` (`0x0086c`) | **`Save[107] = 3`** → 4-Feld-Boden-Drop (`Save[739]=4, Save[339]=15, Save[539]=22, Save[8042]=1`) | **abgelegt (`0`)** | **statisch** (N98 `0x0086c..0x008cb`, `known` statisch) |
| `W24` **Sockel `mat 69` Ablehnung** | Fall A: Cursor `9` (`∉ 2..6`) auf `mat 69`; Fall B: Cursor `3` auf `mat 69`, alle `Save[106..110] != 0` | Klick auf `mat 69` | **0 Writes** (kein Fallthrough zum Boden-Drop) | **bleibt unverändert** | **statisch** (N98 `0x00895 / 0x008cb`, `known` statisch) |
| `W25` **Szenenmodus `mat 100`** | `0x4aa0 == 1`, Cursor `9`, `Save[20..21] = 0` | Klick auf `mat 100` (`0x00c74`) | **`Save[20..21] (0x4f13): 0 -> 3`** | **verbraucht (`0`)** | **statisch** (N98 `0x00c74`, `known` statisch) |
| `W26` **Szenenmodus `mat 101`** | `0x4aa0 == 1`, Cursor `-15`, `Save[32..33] = 0` | Klick auf `mat 101` (`0x00c96`) | **`Save[32..33] (0x4fc0): 0 -> 1`** | **verbraucht (`0`)** | **statisch** (N98 `0x00c96`, `known` statisch) |
| `W27` **Ablehnung Randbereich** | Fall A: `0x4aa0 == 0`, Cursor in `-9..-1`; Fall B: `0x4aa0 == 1`, unpassende `(cmatent, Code)`-Paarung | Viewport-Klick | **0 Writes** | **bleibt unverändert** | **statisch** (N98 `0x007b0 / 0x00a1f / 0x00c3e`, `known` statisch) |

---

## 3. Kit-Lücken gegen `workbench/playable-slice` (`d4fa015`, `known`)

Statische Prüfung per `git show` / `git grep` auf `origin/workbench/playable-slice` Commit **`d4fa015`** (lokaler `HEAD` bleibt `bb42748`, keine Produktänderung).

| Bereich / Trigger | Datei (`d4fa015`) | Zeilen | Befund & konkrete Lücke |
|---|---|---|---|
| **T1–T3 (`useOnDoorForm`)** | `src/lib/ishar/door-mechanics.ts` | Z. 92–103 | Fachregel (`-17/66 -> 8`, `-21/67 -> 29`, `-22/68 + flag50ab===1 -> 30`, kein Item-Verbrauch) vorhanden, aber **reine Hilfsfunktion ohne Aufrufer**: `git grep useOnDoorForm src/` liefert nur die Definition selbst. Keine Anbindung in Runtime/UI (`playtest.tsx` Z. 38 importiert sie nicht), **keine Save-Writes** nach `Save[7389/7410/7411]` und kein Lesen von `Save[80..81]`. |
| **Nische (`17..22`, `map == 5`)** | `src/lib/ishar/door-mechanics.ts`; `src/lib/ishar/original-ground-runtime.ts`; `src/routes/playtest.tsx` | `door-mechanics.ts` Z. 63–73; `original-ground-runtime.ts` Z. 19, 22, 40, 52; `playtest.tsx` Z. 38 | `nicheObject` (Z. 68–73) hat im gesamten `src/` **keinen einzigen Aufrufer** (`playtest.tsx` Z. 38 importiert sie nicht; nur `nicheSwitch` wird im Grid-Builder/Author genutzt). `original-ground-runtime.ts` sperrt zudem auf `view.map === 1` und Codes `[9, 10]` (Z. 19, 22, 40, 52) → `map == 5` mit Codes `17..22` (Drop/Pickup + `Save[7431 + |B| - 10]`) fehlt vollständig. |
| **Zell-Trigger T5 (`B == 71`, `-19`) & T6 (`B == 89`, `-20`)** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` | **Fehlen vollständig** (kein Zell-/Facing-Gate `B==71/facing==4` bzw. `B==89`, kein Verbrauch, kein Write nach `Save[7442]`/`Save[7392]`). |
| **T7 (`scene == 9`, `-14`, `0x4fc2`)** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` | **Fehlt vollständig** (kein Gate `Save[18..19]==9 && Save[36..37]==-1`, kein Write `Save[36..37] = 1`). |
| **Akteur Typ `30` (T4 inkl. Quirk) & Typ `41` (Code `16`)** | `src/lib/ishar/original-actor-signal.ts` | Z. 1–60 (insb. Z. 3–5, 10) | `originalActorSignal` deckt laut Kommentar und Code ausschließlich `EATT.IO 0x00339..0x00552` ab und schreibt keinen Save-Speicher. `SOURIS.IO L_00b06` (Typ `30`: `-18 -> Save[77]=1`, `-27/-28/-29 -> Save[77]=2`, Quirk stille Löschung `< -9`) und `SOURIS.IO L_007c6` (Typ `41` + Code `16` mit `(2100, 1000) -> (0, 0)`, `Save[79]=1`, Code `16` bleibt am Cursor) **fehlen vollständig**. |
| **Sockel `mat 69` (`2..6` → `Save 106..110`)** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` | **Fehlt vollständig** (kein `cmatent == 69`-Gate, keine Slot-Suche in `Save[106..110]`, kein Blockieren fremder positiver Codes). |
| **Szenenmodus `L_00c3e` (`0x4aa0 == 1`: `9/100`, `-15/101`)** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` | **Fehlt vollständig** (kein `0x4aa0 == 1`-Zweig, keine Writes nach `Save[20..21] = 3` oder `Save[32..33] = 1`). |
| **Ergänzung: `playtest.tsx` Boden-Drop/Pickup** | `src/routes/playtest.tsx` | Z. 957, 1000, 1025–1038, 1310 | Ruft ausschließlich `pickOriginalGround` / `dropOriginalGround` / `receiveOriginalGround` (alle auf `[9, 10]` und `map === 1` beschränkt) ohne Dispatcher für negative Codes (`L_00a1f`), Türformen, Nischen, Sockel oder Akteur-Übergaben auf. |

---

## 4. Abnahmegrenzen

- **Aufteilung der `27` Testfälle (`W1–W27`):**
  - **19 nativ belegt:** `7` aus N131 (`W1–W7`: T1–T3 inkl. aller Gegenproben) + `12` aus N113 (`W8–W10`, `W12`, `W14`, `W15`, `W17–W22`).
  - **6 nur statisch belegt (N98):** `W11` (T4 anderer Akteur-Typ), `W23–W24` (Sockel `mat 69` positiv/Ablehnung), `W25–W27` (Szenenmodus `L_00c3e` + Normalmodus `-9..-1` Ablehnung).
  - **2 `pending` (Alderaan in Arbeit):** `W13` (T5 ohne aktive Szene `35`) und `W16` (T6-Folgeaktion `0x008a` Modus `2` inkl. `facing`-Abgleich `2` vs. `3`).
- **Weitere Abnahmegrenzen:**
  - Alle nativen Läufe aus N113 und N131 sind isolierte synthetische Patch-Läufe in DOSBox-X (kein regulärer Durchspiel-Beleg ohne Patch).
  - Die reguläre Freischaltung von `Save[80..81] = 1` über `MESSAGED.IO` Modus `24` sowie Zauber-Pfade (`GESORT.IO`, Zauber `18` auf `mat 66/67`) wurden nicht nativ geprüft (`unknown` nativ, statisch aus Decompile bekannt).
  - Bei Typ `41` (`W19`) ist der parallele Pfad für Typ `25` mit `(11, 10)` aus N98 (`SOURIS.IO 0x007c6`) nicht gesondert nativ im Scope von N113.
  - Der Kit-Abgleich gegen `d4fa015` ist rein statisch via `git show`/`git grep`; keine lokale Testausführung und keine Browser-Abnahme des Kits.
