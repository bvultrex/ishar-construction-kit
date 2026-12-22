# Ishar 2 — Native Verifikation: Schutz-/Buff-Sprüche (`2, 3, 5, 6, 8`) und 3-Seiten-Spruchbuch (`GESORT.IO`)

## Ziel & Kontext
Native Laufzeit- und Save-Verifikation von Ishar 2 (DOSBox-X, kontrollierte private Save-Patches auf Basis des Referenz-Saves) für Einzelziel-Sprüche `2` und `3`, Party-Buffs `5`, `6` und `8` sowie das 3-Seiten-Spruchbuch-Layout (`Save 1341 + 27*c + 9*p + s` und `Save 7899 + 27*c + 9*p + s`, `p = 0..2`, `s = 0..8`) gegen Kit-Stand `f2a77b9` (insbesondere `save-codec.ts` Zeile 132 mit `SPELL_BASE = 7577, SPELL_STRIDE = 12`).

Alle Basis-Save-Startwerte sind über `SW-GBS-1..4` (private Referenztabelle) abstrahiert; gezielt veränderte Testwerte sind explizit als **mit Patch** gekennzeichnet. Es werden ausschließlich numerische Spruch-IDs, Seitenindizes (`p = 0..2`) und Slot-Indizes (`s = 0..8`) genannt.

---

## Offsets & Evidenzlabels

| Bereich | Offset (Save) | Typ | Evidenz |
|---|---|---|---|
| Charakter-HP (`c0..c4`) | `996 + 2*c` | `i16 BE` | `known` |
| Buff-Timer für Sprüche `2` / `6` (`0x2e56`, `c0..c4`) | `1216 + 2*c` | `i16 BE` | `known` |
| Buff-Timer für Sprüche `3` / `5` (`0x2e7a`, `c0..c4`) | `1246 + 2*c` | `i16 BE` | `known` |
| Charakter-Klasse (`c0..c4`) | `1276 + c` | `i8` (`-1` = leer) | `known` |
| Caster-MP / Energie (`0x2eee`, `c0..c4`) | `1321 + c` | `u8` | `known` |
| Spruchbuch Spruch-IDs (`0x2f18`, 5 × 27 B) | `1341 + 27*c + 9*p + s` | `u8` | `known` |
| Charakter-ID (`c0..c4`) | `1476 + c` | `i8` (`-1` = leer) | `known` |
| Buff-Timer für Spruch `8` (`0x2faa`, `c0..c4`) | `1481 + 2*c` | `i16 BE` | `known` |
| Unbeteiligter Bereich vor Status-Icons (Kit-Fehl-Basis) | `7577..7578` | `2 × u8` | `known` |
| Status-Icon-Slots (`0x4b88`, 5 × 10 B) | `7579 + 10*c + j` | `u8` | `known` |
| Spruchbuch Spruch-Stärken (`0x4fde`, 5 × 27 B) | `7899 + 27*c + 9*p + s` | `u8` | `known` |

---

## Prüfpunkt 1 — Einzelziel-Sprüche `2`, `3` und Party-Buffs `5, 6, 8`

### Testaufbau (mit Patch, Basis `SW-GBS-1`, `SW-GBS-2`)
- **Start-Save `GBSA` (`db11ce3aa47b`):** Party-Besetzung **mit Patch**: `c0`, `c1` (Caster, `MP = 100`), `c2` lebend (`HP > 0 && class != -1`); `c3` tot (`HP = 0`, `class != -1`); `c4` leer (`HP = 0`, `class = -1`, `ID = -1`). Alle Buff-Timer (`1216+2c`, `1246+2c`, `1481+2c`) und Status-Icons (`7579..7628`) auf `0`.
- **Spruchbuch `c1` Seite 0 (mit Patch):** `s=0`: Spruch `2` (`power = 2`), `s=1`: Spruch `3` (`power = 3`), `s=2`: Spruch `5` (`power = 2`), `s=3`: Spruch `6` (`power = 3`), `s=4`: Spruch `8` (`power = 4`).

### 1a — Einzelziel-Sprüche `2` und `3` auf `c0` (`GBSA` -> `GBSAA` `e1c8dd74fcbd` -> Reload `GBSAR` `b5a6e55bb02c`)
- **MP-Abzug (`Save 1322`):** `100 -> 85` (exakt `−3*2 − 3*3 = −15`).
- **Ziel `c0` (`t = 0`):**
  - `Save 1216`: auf `25 + 5*2 = 35` gesetzt (im Save nach 20 Live-Ticks bei `15`), Status-Icon **`2`** in `Save 7579`.
  - `Save 1246`: auf `25 + 5*3 = 40` gesetzt (im Save nach 12 Live-Ticks bei `28`), Status-Icon **`3`** in `Save 7580`.
  - Alle anderen Slots (`c1..c4`) bleiben bei `0` (Timer und Icons).
- **Save/Reload (`GBSAR`):** Die laufenden Buff-Timer (`15` und `28`) laufen im Reload-Zeitfenster regulär auf `0` aus und entfernen dabei ihre Status-Icons `[2, 3] -> []`; `c1` `MP = 85` bleibt stabil.

### 1b — Party-Buffs `5`, `6`, `8` (`GBSAA` -> `GBSAB` `3ff11815e0c3` -> Reload `GBSBR` `0bed6b6b0e49`)
- **MP-Abzug (`Save 1322`):** `85 -> 58` (exakt `−3*2 − 3*3 − 3*4 = −27`).
- **Lebende Slots `c0, c1, c2` (`HP > 0 && class != -1`):**
  - Spruch `5` (`power = 2`, Startwert `12 + 5*2 = 22`, Icon `3`) lief in der Zeitspanne bis zum Save regulär auf `0` aus;
  - Spruch `6` (`power = 3`, Startwert `12 + 5*3 = 27`, minus 19 Live-Ticks): **`Save 1216/1218/1220 = 8`**, Icon **`2`** auf `c0, c1, c2`;
  - Spruch `8` (`power = 4`, Startwert `25 + 5*4 = 45`, minus 13–14 Live-Ticks): **`Save 1481 = 31`, `1483 = 32`, `1485 = 32`**, Icon **`8`** auf `c0, c1, c2`.
- **Toter Slot `c3` (`HP = 0`, `class != -1`) & leerer Slot `c4` (`HP = 0`, `class = -1`):** Bleiben vollständig unverändert (`1216 = 0`, `1246 = 0`, `1481 = 0`, Status-Icons `[]`).
- **Save/Reload (`GBSBR`):** Timer laufen im Reload-Fenster regulär auf `0` aus und entfernen `[2, 8] -> []`; `c1` `MP = 58` bleibt persistent.

### Verdikt Prüfpunkt 1
- **BESTÄTIGT (Einzelziel `2`/`3`, Party-Buffs `5`/`6`/`8`, MP-Abzug `3*power`, Schutz toter/leerer Slots & Save/Reload).**

---

## Prüfpunkt 2 — Spruchbuch-Layout über alle 3 Seiten (`p = 0..2`, `s = 0..8`) vs. Kit `save-codec.ts` Zeile 132

### Testaufbau (mit Patch, Basis `SW-GBS-1`, `SW-GBS-3`)
- **Start-Save `GBSB` (`776696744c56`):** Auf allen 3 Seiten von `c1` (`MP = 100`) definierte Einträge an `Save 1341 + 27*1 + 9*p + s` (`Save 1368..1394`) und `Save 7899 + 27*1 + 9*p + s` (`Save 7926..7952`) gesetzt (**mit Patch**):
  - **Seite `p = 0`:** `s=0` = `(2, power=1)` (`Save 1368`/`7926`), `s=8` = `(8, power=1)` (`Save 1376`/`7934`),
  - **Seite `p = 1`:** `s=0` = `(5, power=2)` (`Save 1377`/`7935`), `s=4` = `(3, power=2)` (`Save 1381`/`7939`),
  - **Seite `p = 2`:** `s=0` = `(6, power=4)` (`Save 1386`/`7944`), `s=8` = `(2, power=3)` (`Save 1394`/`7952`).
  - Hinweis aus `GESORT.IO 0x005e9` (`known`): Zum Weiterblättern auf Seite `p + 1` prüft das Original, ob Slot `s = 0` von Seite `p + 1` ungleich `0` ist.

### Ergebnis (`GBSB` -> `GBSBA` `c8c42cd4e90f` -> Reload `GBSCR` `0ff7b3e68dfe`)
- **Visuelle & funktionale Verifikation über alle 3 Seiten:**
  - Auf **Seite `p = 0`** erscheinen exakt `s=0` und `s=8`; Wirken von `p=0, s=8` (Spruch `8`, `power = 1`) senkt `MP` exakt von `100 -> 97` (`−3`).
  - Nach Seitenwechsel auf **Seite `p = 1`** erscheinen exakt `s=0` und `s=4` sowie `MP = 97`; Wirken von `p=1, s=0` (Spruch `5`, `power = 2`) senkt `MP` exakt von `97 -> 91` (`−6`).
  - Nach Seitenwechsel auf **Seite `p = 2`** erscheinen exakt `s=0` und `s=8` sowie `MP = 91`; Wirken von `p=2, s=0` (Spruch `6`, `power = 4`) senkt `MP` exakt von `91 -> 79` (`−12`) und schreibt `Save 1216/1218/1220 = 20` (Start `32` minus 12 Live-Ticks) + Icon `2` auf `c0..c2` (`c3`/`c4` bleiben `0`).
- **Unveränderlichkeit des echten Spruchbuchs:** `Save 1341..1475` und `Save 7899..8033` weisen über alle Zauber und den Reload `GBSCR` exakt **`0` Byte-Diffs** auf.
- **Widerlegung von `save-codec.ts` Zeile 132 (`SPELL_BASE = 7577, SPELL_STRIDE = 12`):**
  - `Save 7577..7578` bleibt durchgehend `[0, 0]`, während direkt dahinter ab **`Save 7579`** (`Stride 10`, `7579..7628`) die dynamischen **Status-Icons** (`[2, 3]`, `[2, 8]`, `[2]` -> `[]`) liegen. `Save 7577` mit `Stride 12` hat im Original **nichts** mit dem Spruchbuch zu tun.

### Verdikt Prüfpunkt 2
- **BESTÄTIGT (3-Seiten-Spruchbuch `Save 1341`/`7899` Stride `27` nativ belegt; `save-codec.ts` Zeile 132 `SPELL_BASE = 7577, SPELL_STRIDE = 12` nativ als Fehl-Mapping widerlegt).**

---

## Vergleich gegen Kit-Stand `f2a77b9`

| Prüfpunkt | Nativ verifiziertes Verhalten | Abdeckung im Kit (`f2a77b9`) | Verdikt vs. `f2a77b9` |
|---|---|---|---|
| **1a (Einzelziel `2`, `3`)** | `1216+2t` / `1246+2t = 25 + 5*power`, Icon `2`/`3`, MP `−3*power` | Offsets im Save-Layout bekannt, aber **kein** `GESORT.IO`-Zauber-Adapter | **LÜCKE in `f2a77b9`** |
| **1b (Party-Buffs `5, 6, 8`)** | Nur lebende Slots (`HP > 0 && class != -1`): `1246`/`1216 = 12+5*power`, `1481 = 25+5*power`, Icons `3`/`2`/`8`; tote/leere Slots `0`; MP `−3*power` | **Kein** `GESORT.IO`-Zauber-Adapter | **LÜCKE in `f2a77b9`** |
| **2 (3-Seiten-Spruchbuch vs. `save-codec.ts` Z. 132)** | Echtes Spruchbuch bei `Save 1341` & `7899` (`Stride 27`, `3 × 9` Slots); `7579..7628` sind Status-Icons | `save-codec.ts` Z. 132 liest fälschlich **`SPELL_BASE = 7577, SPELL_STRIDE = 12`** | **BUG / FEHL-MAPPING in `f2a77b9`** |
