# Ishar 2 — Native Gegenprüfung: Randfälle von `FRISE.IO L_03ccf` & `L_01f41`

Stand: 2026-12-22 · Vergleichsbasis Kit-Commit: `f2a77b9` · Prüfmodus: native Ausführung in DOSBox-X mit kontrollierten, dokumentierten SAV-Patches (alle gepatchten Startwerte sind ausdrücklich als **mit Patch** markiert; Original-Savewerte sind über `SW-IUE-1`–`SW-IUE-6` referenziert).

## 1. Kurzüberblick & Verdikte

| Prüfpunkt | Szenario (alle Startwerte mit Patch) | Natives Originalverhalten (+ Save/Reload) | Status in Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|
| **1a** | Nicht-benutzbarer Stapelcode `−49` (`× 5`, Ganzstapel am Cursor) auf Mund-/Benutzen-Icon `(195, 93)` | **0 Fachwrites**, kompletter Stapel (`5`) bleibt am Cursor; nach Ablage in `c0` Hand 9 (`h9 = −49, 7639 = 5`) und Reload `IUEAR` stabil (`0` Fach-Diffs) | `L_03ccf` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **1b** | Nicht-benutzbarer Stapelcode `−55` (`× 5`, Ganzstapel am Cursor) auf Mund-/Benutzen-Icon `(195, 93)` | **0 Fachwrites**, kompletter Stapel (`5`) bleibt am Cursor; nach Ablage in `c0` Hand 9 (`h9 = −55, 7633 = 5`) und Reload `IUEBR` stabil (`0` Fach-Diffs) | `L_03ccf` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **2** | Einstiegs-Gate `HP <= 0` (`c1` mit `HP = 0`, besetzte Figur) + `−57` (`× 3`, Ganzstapel am Cursor) auf Mund-/Benutzen-Icon `(195, 93)` | `c1`-Blatt lässt sich mit `HP = 0` öffnen; `L_03ccf` lehnt sauber mit **0 Fachwrites** ab (`HP1` bleibt `0`, kompletter Stapel `−57 × 3` bleibt am Cursor); nach Rückablage in `c0` Hand 9 (`h9 = −57, 7631 = 3`) und Reload `IUECR` stabil (`0` Fach-Diffs) | `L_03ccf` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **3a** | `L_01f41` Mehrfach-Status: erst `−51` (`99`), direkt danach Code `16` `(1101, 1)` (`98`) auf `c0` | Schreibt nacheinander **`Save 7579..7580 = [99, 98]`** (`IUEDA`, inkl. `1266 = 10`, `1226 = 6` nach 9 `L_0722b`-Ticks, `Save 10/12 = 0`, `7637 = 0`, `h9 = 16`). Im Reload `IUEDR` läuft `1226` auf `0` aus und `L_06f4d(0, 98)` entfernt nur `98` (`[99, 0]`), während `99` und `1266 = 10` persistent bleiben (`HP0` fällt um `−20`) | `L_01f41` & `L_03ccf` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **3b** | `L_01f41` Duplikat-Schutz: `−51` auf `c0` mit bereits gesetztem `Save 7579 = 99` | `−51` wird normal verbraucht (`h9 = 0, 7637 = 0, 1266 = 10`), aber `L_01f41` Pass 1 bricht bei Treffer ab: **`Save 7579..7580 = [99, 0]`** (kein zweites `99` in `7580`); Reload `IUEER` persistent (`[99, 0]`, `1266 = 10`, `HP0` fällt um `−20`) | `L_01f41` & `L_03ccf` nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |

## 2. Geprüfte Code-Stellen & Offset-Evidenz

### 2.1 Original-Bytecode (`FRISE.IO`)
- **Einstiegs-Gate (`L_03ccf`, `0x03ccf`–`0x03ce5`, `known`):** Prüft `HP(c) > 0` (`MAIN 0x2d5c + 2c`) UND `class(c) != -1` (`MAIN 0x2e9e + c`); bei Nichterfüllung sofort `cret` (`L_03f21`, 0 Save-Writes, Cursor unverändert).
- **Dispatch (`0x03ce9`–`0x03cfe`, `known`):** `cswitch1 MAIN[0x2d16]` akzeptiert nur `{-57, -51, -50, 16}`; alle anderen Codes (inkl. `−49` und `−55`) springen ohne Save-Write und ohne Cursor-Änderung zu `L_03f1d`.
- **Mehrfach-Status & Duplikat-Schutz (`L_01f41`, `0x01f41`–`0x01fa0`, `known`):**
  - Pass 1 (`0x01f46`–`0x01f66`) scannt `Save 7579 + 10c + j` (`j = 0..9`): bei bereits vorhandenem Statusbyte sofort `cret` (0 Writes).
  - Pass 2 (`0x01f6d`–`0x01fa0`) schreibt das neue Statusbyte in den ersten freien Slot `0` (z. B. `j = 1` → `Save 7580`, wenn `Save 7579` belegt ist).

### 2.2 Verwendete SAV-Offsets (Evidenzlabels)

| Offset (dez.) | Breite / Typ | Rolle in den Prüfläufen | Evidenz |
|---|---|---|---|
| `10..13` | `2 × int16 BE` | Code-16-Akkumulatoren `(a, b)` (`0x4c38`, `0x4c3a`) | `known` |
| `996..999` | `2 × int16 BE` | `HP(0)` (`996..997`) und `HP(1)` (`998..999`, Gate `HP <= 0`) | `known` |
| `1054..1057` | `2 × int16 BE` | `c0` Hand 9 (`1054..1055`) und Hand 10 (`1056..1057`) | `known` |
| `1226..1227` | `int16 BE` | `c0` Effekt-Timer `0x2e62` (Status `98`, Startwert `15`) | `known` |
| `1266..1267` | `int16 BE` | `c0` Schaden-pro-Tick `0x2e92` (`−51` × `q` → `q * 10`) | `known` |
| `7579..7588` | `10 × uint8` | `c0` Status-Icon-Slots `0x4b88` (`7579` Slot 0, `7580` Slot 1) | `known` |
| `7631, 7633, 7637, 7639` | `uint8` | `c0` Stapelzähler `0x4bd4` für `−57` (`7631`), `−55` (`7633`), `−51` (`7637`), `−49` (`7639`) | `known` |

## 3. Native Prüfläufe & Hash-Referenzen (alle Startwerte mit Patch)

- **1a (`SW-IUE-2`):** `IUEA` (`fa0a4f7979f1`, mit Patch `c0 h9=9, h10=-49, 7639=5`) → `IUEAA` (`968e8b4579e2`, `0` Fachwrites, `h9=-49, h10=9, 7639=5`) → Reload `IUEAR` (`caeffc6f3375`, `0` Fach-Diffs).
- **1b (`SW-IUE-3`):** `IUEB` (`3a98c137690d`, mit Patch `c0 h9=9, h10=-55, 7633=5`) → `IUEBA` (`438be2a29925`, `0` Fachwrites, `h9=-55, h10=9, 7633=5`) → Reload `IUEBR` (`bbeae3a5fa60`, `0` Fach-Diffs).
- **2 (`SW-IUE-4`):** `IUEC` (`01541fb10100`, mit Patch `c1 HP=0, c0 h9=9, h10=-57, 7631=3`) → `IUECA` (`46bd333d0795`, `0` Fachwrites, `HP1=0, h9=-57, h10=9, 7631=3`) → Reload `IUECR` (`a9ae8e64ef57`, `0` Fach-Diffs).
- **3a (`SW-IUE-5`):** `IUED` (`1ed53ee3d5da`, mit Patch `c0 h9=-51, 7637=1, h10=16, Save 10=1101, Save 12=1`) → `IUEDA` (`e66e7d5d0aef`, `7579..7580=[99, 98]`, `1266=10`, `1226=6`, `Save 10/12=0`, `7637=0`, `h9=16, h10=0`) → Reload `IUEDR` (`f1c72df73708`, `1226: 6 → 0`, `7579..7580=[99, 0]`, `1266=10`, `HP0`-Delta `−20`).
- **3b (`SW-IUE-6`):** `IUEE` (`ac03c24bf1ec`, mit Patch `c0 h9=-51, 7637=1, 7579=99`) → `IUEEA` (`f4a22dc9d5bc`, `h9=0, 7637=0, 1266=10, 7579..7580=[99, 0]`) → Reload `IUEER` (`ed62b10ada53`, `7579..7580=[99, 0]`, `1266=10`, `HP0`-Delta `−20`).

## 4. Vergleich gegen Kit-Stand `f2a77b9`

- In `f2a77b9` fehlt der komplette `L_03ccf`-/`L_01f41`-Adapter (sowohl Ablehnungsfälle für nicht-benutzbare Stapelcodes `−49`/`−55` und das `HP <= 0`-Gate als auch die Mehrfach-Status- und Duplikat-Logik auf `Save 7579..7588`).
- Alle drei Prüfpunkte liefern damit verbindliche, nativ belegte Abnahmekriterien für die spätere Implementierung von `L_03ccf` & `L_01f41` im Kit.

## 5. Integrität
- Alle 311 Originaldateien wurden vor und nach den Prüfläufen per SHA-256 geprüft und sind bitidentisch.
- Der Kit-Klon blieb durchgehend unverändert auf Commit `f2a77b9`.
