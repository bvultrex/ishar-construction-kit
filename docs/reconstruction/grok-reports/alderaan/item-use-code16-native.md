# Ishar 2 — Native Gegenprüfung: Alchemie-Flasche Code `16` auf dem Mund-/Benutzen-Icon (`FRISE.IO L_03e06`)

Stand: 2026-12-22 · Vergleichsbasis Kit-Commit: `f2a77b9` · Prüfmodus: native Ausführung in DOSBox-X mit kontrollierten, dokumentierten SAV-Patches (alle gepatchten Startwerte sind ausdrücklich als **mit Patch** markiert; Original-Savewerte sind über `SW-C16U-1`–`SW-C16U-8` referenziert).

## 1. Kurzüberblick & Verdikte (alle 8 Fälle)

In allen 8 Fällen (`c = 0`, `HP > 0`, `class != -1`) bleibt der Gegenstand `{id: 16}` nach dem Klick auf das Mund-/Benutzen-Icon (`x ∈ [184..207]`, logisches `y_up = 200 - y_screen ∈ [99..115]`, Bildschirm-Klickpunkt `(195, 93)`) als leerer Kessel **am Cursor** (visuell im Screenshot sowie persistent per Ablage in die freie Hand 10 `1056..1057 = 16` nachgewiesen) und die Akkumulatoren `Save 10` (`0x4c38`) sowie `Save 12` (`0x4c3a`) werden auf **`0`** zurückgesetzt.

| Fall | Eingang `(Save 10, Save 12)` (mit Patch) | Ziel-Offset & natives Ergebnis (+ Save/Reload) | Cursor `{id: 16}` & `Save 10/12` | Status in Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|---|
| **1a** | `(1101, 0)` | `Save 1321` (`0x2eee + c`, 1 B): `50 → 100` (`UCOAA`); Reload `UCOAR` stabil (`0` Fach-Diffs) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **1b** | `(101, 2)` | `Save 1326` (`0x2ef6 + c`, 1 B): `50 → 100` (`UCOBA`); Reload `UCOBR` stabil (`0` Fach-Diffs) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **1c** | `(1101, 1)` | `Save 1226` (`0x2e62 + 2c`, BE16): `50 → 6` im Kurz-Save (`UCOCC`: Überschreiben auf `15` minus 9 `L_0722b`-Ticks vor Save) **und** `Save 7579`: `0 → 98` (`L_01f41(0, 98)`). Nach >15 Ticks (`UCOCA`) läuft `1226` auf `0` aus und `L_07250..0725a` (`L_06f4d(0, 98)`) löscht `98` wieder aus `7579`; Reload `UCOCAR` stabil | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` & `L_01f41` nicht implementiert | **Original bestätigt (inkl. Live-Timer-Ablauf) · Lücke in Kit `f2a77b9`** |
| **1d** | `(1, 1)` | `Save 1186` (`0x2e26 + 2c`, BE16): Kontroll-Start `50 → 0` (`UCODB`, sofortiges Überschreiben auf `1` durch `L_03e81` und Ablauf `1 → 0` im ersten `L_071c7`-Tick statt Restwert `~41`); Standard-Lauf `UCODA` + Reload `UCODAR` stabil (`0` Fach-Diffs) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` nicht implementiert | **Original bestätigt (inkl. 1-Tick-Ablauf) · Lücke in Kit `f2a77b9`** |
| **1e** | `(0, 101)` | `Save 7734` (`0x4c7e + c`, 1 B): `0 → 1` (`UCOEA`); Reload `UCOER` stabil (`0` Fach-Diffs) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **2a** | `(123, 456)` (`a > 0`) | `Save 1266` (`0x2e92 + 2c`, BE16): `0 → 1` **und** `Save 7579`: `0 → 99` (`L_01f41(0, 99)`, `UCOFA`). Im Reload `UCOFR` bleiben `1266 = 1` und `7579 = 99` erhalten, während `HP` (`996..997`) pro Tick um `−1` fällt (`−2` im Reload-Fenster) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` & `L_01f41` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **2b** | `(0, 5)` (`a == 0, b != 0`) | `Save 1266` (`0x2e92 + 2c`, BE16): `0 → 5` **und** `Save 7579`: `0 → 99` (`L_01f41(0, 99)`, `UCOGA`). Im Reload `UCOGR` bleiben `1266 = 5` und `7579 = 99` erhalten, während `HP` (`996..997`) pro Tick um `−5` fällt (`−10` im Reload-Fenster) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` & `L_01f41` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **3** | `(0, 0)` (leerer Kessel) | **0 Fachwrites** (nur `h9 → h10` durch Ablage von `{id: 16}` + Uhrzeit, `UCOHA`); Reload `UCOHR` stabil (`0` Fach-Diffs) | Bleibt am Cursor (`h10 = 16`); `Save 10/12 = 0` | `L_03e06` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |

## 2. Geprüfte Code-Stellen, Koordinaten & Offset-Evidenz

### 2.1 Trigger & Handler (`FRISE.IO`)
- **Mund-/Benutzen-Icon (`L_02a6b` → `L_02a9d` → `0x02ab5 cjsr24 L_03ccf`, `known`):**
  - Logische Koordinaten `x ∈ [184..207]` (`MAIN 0x0076`) und `y_up = 200 - y_screen ∈ [99..115]` (`MAIN 0x0078`), entsprechend Bildschirmbereich `y_screen ∈ [85..101]`, geprüfter Klickpunkt `(195, 93)`.
- **Code-16-Dispatch (`L_03ccf` → `0x03ce9` → `L_03e06`–`0x03f1c`, `known`):**
  - Strikte `if / else if`-Kette auf `(a, b) = (MAIN[0x4c38], MAIN[0x4c3a])` (`Save 10`, `Save 12`, `int16 BE`).
  - Abschluss `L_03f11` setzt stets `0x4c38 = 0` und `0x4c3a = 0`, **löscht `MAIN[0x2d16]` aber nicht** (kein `ckill 0x2fc0`, kein `cmouson`).
- **Status-Icon-Hilfsroutine (`L_01f41`, `0x01f41`–`0x01fa0`, `known`):**
  - Schreibt `98` (Fall 1c) bzw. `99` (Fälle 2a, 2b) in den ersten freien Slot `j ∈ 0..9` von `Save 7579 + 10c + j`, sofern der Wert dort noch nicht steht.
- **Nachgelagerte Timer-Dekremente (`L_0717f` → `L_071c7` / `L_0722b`, `known`):**
  - Alle 10 Frame-Ticks (`odirb(0x8b) >= 10`) dekrementiert `L_071c7` den Timer `0x2e26` (`Save 1186 + 2c`) um `1` und `L_0722b` den Timer `0x2e62` (`Save 1226 + 2c`) um `1`.
  - Erreicht `0x2e62` den Wert `0`, entfernt `L_07250..0725a` über `L_06f4d(c, 98)` den Status `98` wieder aus `Save 7579 + 10c + j`. Das erklärt die native Beobachtung in Fall 1c (`UCOCC` vs. `UCOCA`) und Fall 1d (`UCODB`) exakt.

### 2.2 Verwendete SAV-Offsets (Evidenzlabels)

| Offset (dez.) | Breite / Typ | Rolle in `L_03e06` / Prüfung | Evidenz |
|---|---|---|---|
| `10..11` | `int16 BE` | Akkumulator `a` (`MAIN 0x4c38`), wird bei `L_03f11` auf `0` gesetzt | `known` |
| `12..13` | `int16 BE` | Akkumulator `b` (`MAIN 0x4c3a`), wird bei `L_03f11` auf `0` gesetzt | `known` |
| `996..997` | `int16 BE` | `c0` HP (`MAIN 0x2d5c`), Gate `> 0`; zeigt Tick-Abzug aus `1266` in 2a/2b | `known` |
| `1054..1057` | `2 × int16 BE` | `c0` Hand 9 (`1054..1055`, Start `{id: 16}`) und Hand 10 (`1056..1057`, Ablage-Nachweis `{id: 16}`) | `known` |
| `1186..1187` | `int16 BE` | `c0` Effekt-Timer `0x2e26` (Fall 1d: auf `1` gesetzt, 1-Tick-Ablauf über `L_071c7`) | `known` |
| `1226..1227` | `int16 BE` | `c0` Effekt-Timer `0x2e62` (Fall 1c: auf `15` gesetzt, Countdown über `L_0722b`) | `known` |
| `1266..1267` | `int16 BE` | `c0` Schaden-pro-Tick / PendingDmg `0x2e92` (Fall 2a: `1`, Fall 2b: `5`) | `known` |
| `1321` | `uint8` | `c0` Balkenfeld `0x2eee` (Fall 1a: auf `100` gesetzt) | `known` |
| `1326` | `uint8` | `c0` Nahrungsfeld `0x2ef6` (Fall 1b: auf `100` gesetzt) | `known` |
| `7579..7588` | `10 × uint8` | `c0` Status-Icon-Slots `0x4b88` (Fall 1c: `98`, Fälle 2a/2b: `99`) | `known` |
| `7734` | `uint8` | `c0` Statusflag `0x4c7e` (Fall 1e: auf `1` gesetzt) | `known` |

## 3. Native Prüfläufe & Hash-Referenzen (alle Startwerte mit Patch)

- **1a (`SW-C16U-2`):** `UCOA` (`2f53711d3467`, mit Patch `a=1101, b=0, h9=16, 1321=50`) → `UCOAA` (`d2628af5658b`, `1321=100, a=0, b=0, h9=0, h10=16`) → Reload `UCOAR` (`fa8147aaa892`, 0 Fach-Diffs).
- **1b (`SW-C16U-3`):** `UCOB` (`ae8f7c4a175d`, mit Patch `a=101, b=2, h9=16, 1326=50`) → `UCOBA` (`e0dfb0903afc`, `1326=100, a=0, b=0, h9=0, h10=16`) → Reload `UCOBR` (`9a69e6ce1459`, 0 Fach-Diffs).
- **1c (`SW-C16U-4`):**
  - Kurz-Save: `UCOCP` (`9bb8e0f72bd1`, mit Patch `a=1101, b=1, h9=16, 1226=50`) → `UCOCC` (`5c589f236c88`, `1226=6`, `7579=98`, `a=0, b=0, h9=0, h10=16`) — weist sowohl das Überschreiben `50 → 15` (minus 9 `L_0722b`-Ticks) als auch `L_01f41(0, 98)` direkt im SAV nach.
  - Vollablauf + Reload: `UCOC` (`646ac1b1769f`, mit Patch `a=1101, b=1, h9=16, 1226=0`) → `UCOCA` (`c19036084596`, nach >15 Ticks `1226=0, 7579=0, a=0, b=0, h9=0, h10=16`) → Reload `UCOCAR` (`d52fcb8945be`, 0 Fach-Diffs).
- **1d (`SW-C16U-5`):**
  - Overwrite-Nachweis: `UCODP` (`6ea90c829670`, mit Patch `a=1, b=1, h9=16, 1186=50`) → `UCODB` (`4951df120fb1`, `1186=0, a=0, b=0`) — weist das sofortige Überschreiben `50 → 1` und den 1-Tick-Ablauf über `L_071c7` nach.
  - Standard-Lauf + Reload: `UCOD` (`169cbe60f853`, mit Patch `a=1, b=1, h9=16, 1186=0`) → `UCODA` (`1c2a9c0450e6`, `a=0, b=0, h9=0, h10=16`) → Reload `UCODAR` (`762631098923`, 0 Fach-Diffs).
- **1e (`SW-C16U-6`):** `UCOE` (`7b4ddf568e87`, mit Patch `a=0, b=101, h9=16, 7734=0`) → `UCOEA` (`a4af667a6706`, `7734=1, a=0, b=0, h9=0, h10=16`) → Reload `UCOER` (`f9b69f34b2fa`, 0 Fach-Diffs).
- **2a (`SW-C16U-7`):** `UCOF` (`ba1e35b60d10`, mit Patch `a=123, b=456, h9=16, 1266=0`) → `UCOFA` (`1474e7fca86f`, `1266=1, 7579=99, a=0, b=0, h9=0, h10=16`) → Reload `UCOFR` (`aea9a9e89673`, `1266=1, 7579=99`, `HP`-Delta `−2` im Reload-Tick).
- **2b (`SW-C16U-7`):** `UCOG` (`f19d1e286dd6`, mit Patch `a=0, b=5, h9=16, 1266=0`) → `UCOGA` (`d0e3f3ed4770`, `1266=5, 7579=99, a=0, b=0, h9=0, h10=16`) → Reload `UCOGR` (`6dc82cebfcd7`, `1266=5, 7579=99`, `HP`-Delta `−10` im Reload-Tick).
- **3 (`SW-C16U-8`):** `UCOH` (`ecb35da1a700`, mit Patch `a=0, b=0, h9=16`) → `UCOHA` (`71a057c8a4c9`, 0 Fachwrites, `a=0, b=0, h9=0, h10=16`) → Reload `UCOHR` (`b6069ca9301b`, 0 Fach-Diffs).

## 4. Vergleich gegen Kit-Stand `f2a77b9`

- `src/lib/ishar/ishar2-save-layout.ts` definiert in `f2a77b9` alle hier betroffenen Save-Offsets (`10, 12, 996, 1186, 1226, 1266, 1321, 1326, 7579, 7734`), und `src/lib/ishar/original-hand-runtime.ts` bildet das Befüllen von `Save 10/12` ab.
- **Lücken in `f2a77b9`:**
  1. `FRISE.IO L_03ccf` / `L_03e06` (alle 8 Zweige für Code `16` auf dem Mund-/Benutzen-Icon) und `L_01f41` (`Save 7579 + 10c + j`) sind in `f2a77b9` noch nicht implementiert.
  2. Im Playtest fehlt der UI-Trigger für das Mund-/Benutzen-Icon auf dem gehaltenen Cursor-Item.
  3. Bei einer Umsetzung im Kit müssen alle 8 nativ belegten Regeln exakt eingehalten werden — insbesondere, dass `{id: 16}` **am Cursor verbleibt** und `Save 10/12` stets auf `0` zurückgesetzt werden.

## 5. Integrität
- Alle 311 Originaldateien wurden vor und nach den Prüfläufen per SHA-256 geprüft und sind bitidentisch.
- Der Kit-Klon blieb durchgehend unverändert auf Commit `f2a77b9`.
