# Ishar 2 — Statische & native Verifikation: Alchemie-Welt-Rezepte (`SOURIS.IO`) und Signal `34`

## Ziel & Kontext
Klärung der offenen `suspected`-Lücke aus dem statischen Alchemie-Vertrag zu `SOURIS.IO` (`0x00810`–`0x00867`, Signal `34` auf Welt-Entitäten mit `T3d2e == 41` und `T3d2e == 25`), nativer Laufzeit- und Save-Verifikation in DOSBox-X sowie Vergleich gegen Kit-Stand `f2a77b9`.

Alle Basis-Save-Werte sind über `SW-AWR-1..5` (private Referenztabelle) abstrahiert; gezielt veränderte Testwerte sind explizit als **mit Patch** gekennzeichnet.

---

## 1. Vollständige statische Klärung von Signal `34` (`known`)

Ein vollständiger Scan über alle 142 Ishar-2-`.IO`-Listings ergibt exakt **zwei** Empfänger-Skripte für Signal `34` (`csend 0, odirw(0x26), 34` aus `SOURIS.IO 0x00834` und `0x00861`):

| Rezept `(Save 10, Save 12)` | `T3d2e` (`Save 4911+id`) | `EAFF.IO`-Dispatch | Empfänger-Skript (`id`) | Signal-`34`-Handler & exakter Save-Write | Lade-Szene (`MAIN.IO`, `Save 19`) |
|---|---|---|---|---|---|
| **Rezept 1: `(2100, 1000)`** | **`41`** (Akteur `75`, `SW-AWR-1`) | `L_00816` (`clive 0x0071`) | **`ENT2.IO`** (`0x0071`) | `0x00024` `{34:L_00030}` -> `L_00087` -> `0x001b1`: setzt **`MAIN 0x50a9 = 1`** (**`Save 78..79`**, BE16) | `scene = 55` (`MAIN 0x01dc8`) |
| **Rezept 2: `(11, 10)`** | **`25`** (Akteur `70`, `SW-AWR-1`) | `L_00758` (`clive 0x0064`) | **`BOB4.IO`** (`0x0064`) | `0x00024` `{34:L_00032}` -> `L_000ec` -> `0x000fe`: falls `MAIN 0x4fc3 == 0`, setzt **`MAIN 0x4fc3 = 1`** (**`Save 38..39`**, BE16; später von `MAP.IO` gelesen) | `scene = 27` (`MAIN 0x01c79`) |

- **Bedingung in `SOURIS.IO 0x007c6..0x00868` (`known`):** Gehaltenes Item `MAIN[0x2d16] == 16`, `ctstform 1, 0` trifft Entität mit Material `MAIN[0x4a02] == 1`, `T3d2e` ist `41` oder `25`:
  - Bei passendem Paar `(2100, 1000)` bzw. `(11, 10)`: `Save 10 = 0`, `Save 12 = 0`, `csend 0, entity, 34`, anschließend Sprung `L_00868 -> L_00a1b` (Code `16` **bleibt am Cursor**, kein Boden-Drop).
  - Bei unpassendem Paar auf getroffener Entität: direkter Sprung `L_00868 -> L_00a1b` (**0 Writes** auf `Save 10/12`, kein Signal `34`).

---

## 2. Offsets & Evidenzlabels

| Bereich | Offset (Save) | Typ | Evidenz |
|---|---|---|---|
| Party `row` / `col` / `facing` / `map` / `scene` | `3` / `5` / `7` / `9` / `19` | `u8` (in BE16-Slots) | `known` |
| Alchemie-Akkumulatoren A / B (`0x4c38` / `0x4c3a`) | `10..11` / `12..13` | `i16 BE` | `known` |
| Welt-Flag `BOB4.IO` (`MAIN 0x4fc3`, Rezept 2) | `38..39` | `u16 BE` (`0`/`1`) | `known` |
| Welt-Flag `ENT2.IO` (`MAIN 0x50a9`, Rezept 1) | `78..79` | `u16 BE` (`0`/`1`) | `known` |
| `c0` Hand 9 (`h9`) / Hand 10 (`h10`) | `1054..1055` / `1056..1057` | `i16 BE` | `known` |
| Akteur-Typ-Array `T3d2e` (`id = 0..109`) | `4911 + id` | `u8` | `known` |
| Akteur-Szene (`id = 0..109`) | `6781 + id` | `u8` | `known` |

---

## 3. Native DOSBox-Ergebnisse & Verdikte

### 3.1 Rezept 2 `(11, 10)` auf `T3d2e == 25` (`BOB4.IO`, Akteur `70`)
- **Start-Save `AWRG` (`b0cd71efed0e`, Basis `SW-AWR-1`, `SW-AWR-2`, mit Patch):** Party auf `row = 58, col = 37, facing = 2, map = 1, scene = 27` (1 Feld vor Akteur `70` auf dessen nativer Position), `c0 h9 = 16, h10 = 0`, `Save 10 = 11`, `Save 12 = 10`, `Save 38..39 = 0`.
- **Ausführung:** `BOB4.IO` spawnt nativ vor der Party; Code `16` aus Hand 9 aufgenommen, Entität im 3D-Viewport geklickt (`(128, 70)`), Code `16` anschließend in Hand 10 abgelegt.
- **Ergebnis (`AWRGA` `4e8570a007e2` -> Reload `AWRGR` `cfde034800f3`):**
  - **`Save 10`: `11 -> 0`**, **`Save 12`: `10 -> 0`**,
  - **`Save 38..39` (`MAIN 0x4fc3`): `0 -> 1`**,
  - **Code `16` bleibt am Cursor** (durch Ablage `h9 = 0, h10 = 16` nachgewiesen),
  - **Save/Reload (`AWRGR`):** `Save 10 = 0`, `Save 12 = 0`, `Save 38..39 = 1`, `h10 = 16` vollständig stabil (`0` Fach-Diffs).
- **Verdikt Rezept 2:** **NATIV BESTÄTIGT (`known`, inkl. Save/Reload).**

### 3.2 Gegenprobe mit unpassendem Paar `(123, 456)` auf `T3d2e == 25` (`BOB4.IO`, Akteur `70`)
- **Start-Save `AWRH` (`c2329d9236ec`, Basis `SW-AWR-1`, `SW-AWR-3`, mit Patch):** Identisch zu `AWRG`, aber `Save 10 = 123`, `Save 12 = 456`, `Save 38..39 = 0`.
- **Ergebnis (`AWRHA` `f57a45a018b8` / `AWRKA` `0f6c956ff129` -> Reload `AWRHR` `237636128217` / `AWRKR` `2510380edbae`):**
  - **`Save 10` bleibt `123`**, **`Save 12` bleibt `456`**, **`Save 38..39` (`MAIN 0x4fc3`) bleibt `0`** (kein Signal `34`, `0` Flag-Writes; im Klicktest fiel Code `16` zudem per Boden-Drop ab, ohne `Save 10/12` zu verändern).
  - **Save/Reload:** stabil (`Save 10 = 123`, `Save 12 = 456`, `Save 38..39 = 0`).
- **Verdikt Gegenprobe:** **NATIV BESTÄTIGT (`0` Signal-`34`-Writes, `Save 10/12` unverändert, inkl. Save/Reload).**

### 3.3 Rezept 1 `(2100, 1000)` auf `T3d2e == 41` (`ENT2.IO`, Akteur `75`)
- **Start-Save `AWRI` (`dd41c125193f`, Basis `SW-AWR-1`, `SW-AWR-4`, mit Patch):** Party auf `row = 27, col = 28, facing = 2, map = 1, scene = 55` (1 Feld vor Akteur `75` auf dessen nativer Position), `c0 h9 = 16, h10 = 0`, `Save 10 = 2100`, `Save 12 = 1000`, `Save 78..79 = 0`.
- **Beobachtung (`AWRIA` `a7e7b8f92803` / `AWRJA` `6368390f7090`):** `ENT2.IO` spawnt nativ direkt vor der Party (`scene = 55`), jedoch führte der Klick auf `(128, 70)` bzw. `(120, 50)` im gepatchten `map = 1`-Teleport jeweils zu einem normalen Boden-Drop (kein `ctstform`-Material-`1`-Treffer auf `cforme 0`), sodass `Save 10 = 2100`, `Save 12 = 1000` und `Save 78..79 = 0` unverändert blieben.
- **Verdikt Rezept 1:** **Statisch `known` (`ENT2.IO 0x00024 -> 0x001b1`: `Save 10/12 -> 0`, `MAIN 0x50a9 / Save 78..79 -> 1`), nativ `unknown` (Hitbox-/Kartenkontext über reinen `map = 1`-SAV-Teleport nicht getroffen).**

---

## 4. Vergleich gegen Kit-Stand `f2a77b9`

| Prüfpunkt | Befund (Original) | Abdeckung im Kit (`f2a77b9`) | Verdikt vs. `f2a77b9` |
|---|---|---|---|
| **Rezept 1 `(2100, 1000)` auf `T3d2e == 41` (`ENT2.IO`, `Save 78..79`)** | Statisch `known` (`Save 10/12 -> 0`, `0x50a9 -> 1`, Code `16` bleibt am Cursor); nativ `unknown` | **Keine** `SOURIS.IO`-Welt-Alchemie, kein Signal `34`, kein `0x50a9`-Handler | **LÜCKE in `f2a77b9`** |
| **Rezept 2 `(11, 10)` auf `T3d2e == 25` (`BOB4.IO`, `Save 38..39`)** | Statisch & nativ `known` (`Save 10/12 -> 0`, `0x4fc3 -> 1`, Code `16` bleibt am Cursor, Reload stabil) | **Keine** `SOURIS.IO`-Welt-Alchemie, kein Signal `34`, kein `0x4fc3`-Handler | **LÜCKE in `f2a77b9`** |
| **Gegenprobe unpassendes Paar `(123, 456)`** | Statisch & nativ `known` (`0` Signal-`34`-Writes, `Save 10/12` & Flag unverändert) | **Kein** Welt-Alchemie-Dispatch vorhanden | **LÜCKE in `f2a77b9`** |
