# Ishar 2 — Native Verifikation: 10-Byte-Statusliste (`L_01f41`), `class == -1`-Gate (`L_03ccf`) und Gift-Tick-Tod (`Save 1266`)

## Ziel & Kontext
Native Laufzeit- und Save-Verifikation von Ishar 2 (DOSBox-X, kontrollierte private Save-Patches auf Basis des Referenz-Saves) für die offenen Randfälle zu `FRISE.IO L_01f41` (`Save 7579..7588`), dem `class == -1`-Gate in `L_03ccf` sowie dem Gift-/Schaden-pro-Tick-Lebenszyklus auf `Save 1266` (`MAIN 0x2e92`, `FRISE.IO 0x00a02..0x00a7b` -> `L_05e20`/`L_05f26` -> `L_00ae6`/`L_00c12`), inklusive Vergleich gegen Kit-Stand `f2a77b9`.

Alle Basis-Save-Startwerte sind über `SW-SPD-1..5` (private Referenztabelle) abstrahiert; gezielt veränderte Testwerte sind explizit als **mit Patch** gekennzeichnet.

---

## Offsets & Evidenzlabels

| Bereich | Offset (Save) | Typ | Evidenz |
|---|---|---|---|
| Party-Position `X` / `Y` / Blickrichtung | `3` / `5` / `7` | `u8` | `known` |
| Charakter-XP (`c0..c4`) | `986 + 2*c` | `i16 BE` | `known` |
| Charakter-HP (`c0..c4`) | `996 + 2*c` | `i16 BE` | `known` |
| Gold Tausender / Einer (`c0..c4`) | `1006 + 2*c` / `1026 + 2*c` | `i16 BE` | `known` |
| `c0` Hand 9 (`h9`) | `1054..1055` | `i16 BE` | `known` |
| `c2` Inventar-Slot 0 | `1096..1097` | `i16 BE` | `known` |
| Gift / Schaden pro Tick (`0x2e92`, `c0..c4`) | `1266 + 2*c` | `i16 BE` | `known` |
| Charakter-Klasse (`c0..c4`) | `1276 + c` | `i8` (`-1` = leer) | `known` |
| Charakter-ID (`c0..c4`) | `1476 + c` | `i8` (`-1` = leer) | `known` |
| Formationsmatrix (5×5) | `7111..7135` | `u8` (`0` = leer) | `known` |
| Status-Icon-Slots (`10` Bytes pro Figur) | `7579 + 10*c .. +9` | `u8` | `known` |
| Nachbarbyte (`c1` Status-Icon-Slot 0) | `7589` | `u8` | `known` |
| `c0` Stapelzähler `0x4bd4` für `-57` / `-51` | `7631` / `7637` | `u8` | `known` |

---

## Prüfpunkt 1 — `L_01f41` 10-Byte-Statusliste (`Save 7579..7588`) & `class == -1`-Gate (`L_03ccf`)

### 1a — 9 belegte Status-Slots (`Save 7579..7587` belegt, `Save 7588 = 0`)
- **Start-Save `SPDA` (`a071a2a40051`, Basis `SW-SPD-1`, mit Patch):** `c0` `h9 = -51`, `Save 7637 = 1`, `Save 1266 = 0`, `Save 7579..7587 = [11, 12, 13, 14, 15, 16, 17, 18, 19]`, `Save 7588 = 0`, `Save 7589 = 0`.
- **Ausführung:** `c0`-Charakterblatt geöffnet, `-51` aus Hand 9 aufgenommen, Mund-/Benutzen-Icon `(195, 93)` geklickt.
- **Ergebnis (`SPDAA` `835db71d8753` -> Reload `SPDAR` `6f7b44546eb8`):**
  - `-51` verbraucht (`h9 = 0`, `Save 7637 = 0`), `Save 1266 = 10`.
  - **`Save 7579..7588 = [11, 12, 13, 14, 15, 16, 17, 18, 19, 99]`**: Status `99` landet exakt in Index `9` (`Save 7588`), alle 9 vorherigen Slots `7579..7587` bleiben unverändert, Nachbarbyte `Save 7589` bleibt `0`.
  - **Save/Reload (`SPDAR`):** `Save 7579..7588` und `Save 1266 = 10` bleiben vollständig erhalten; im Reload-Zeitfenster fällt `HP0` um `-20` (2 Gift-Ticks à `-10`).
- **Verdikt 1a:** **BESTÄTIGT (inkl. Save/Reload).**

### 1b — 10 voll belegte Status-Slots (`Save 7579..7588` belegt)
- **Start-Save `SPDB` (`cbca7e6df6a0`, Basis `SW-SPD-1`, mit Patch):** `c0` `h9 = -51`, `Save 7637 = 1`, `Save 1266 = 0`, `Save 7579..7588 = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]`, `Save 7589 = 0`.
- **Ausführung:** identisch zu 1a (`-51` auf Mund-/Benutzen-Icon `(195, 93)`).
- **Ergebnis (`SPDBA` `cad7ca7018cc` -> Reload `SPDBR` `5744e997c0b2`):**
  - `-51` wird **trotzdem regulär verbraucht** (`h9 = 0`, `Save 7637 = 0`) und **`Save 1266 = 10`** gesetzt.
  - **Kein Überschreiben und kein Überlauf:** `L_01f41` (`0x01f6d..0x01fa0`, Schleife `j <= 9`) verwirft den 11. Status (`99`) sauber mit `0` Writes. `Save 7579..7588` bleibt exakt `[11, 12, 13, 14, 15, 16, 17, 18, 19, 20]`, Nachbarbyte `Save 7589` bleibt `0`.
  - **Save/Reload (`SPDBR`):** `Save 7579..7588` und `Save 7589 = 0` bleiben unverändert; `Save 1266 = 10` bleibt aktiv und zieht im Reload-Zeitfenster `-20` HP ab (Gift-Tick läuft unabhängig vom verworfenen Icon `99`).
- **Verdikt 1b:** **BESTÄTIGT (inkl. Save/Reload).**

### 1c — `class == -1`-Gate (`L_03ccf` & UI-Einstieg `0x00683`)
- **Start-Save `SPDC` (`196dbbe4fd14`, Basis `SW-SPD-2`, mit Patch):** `c1` `Save 1277 = -1` (`0xff`), während `HP1 > 0` und `ID1 != -1` aus `SW-SPD-2` erhalten bleiben; `c0` `h9 = -57`, `Save 7631 = 3`.
- **Natives Verhalten:** Im HUD wird `c1` bereits als leeres Slot-Wappen dargestellt. Weder ein Direktklick auf das `c1`-Porträt `(96, 193)` im HUD noch ein Porträt-Klick zum Slot-Wechsel aus dem geöffneten `c0`-Charakterblatt (mit gehaltenem `-57` am Cursor) öffnet das `c1`-Charakterblatt.
- **Statische Einordnung (`known`):** Bereits der Porträt-/Charakterblatt-Öffner bei `FRISE.IO 0x00683` prüft `odirb(0x14) omaintc(0x2e9e) odiff(oimmb(-1))` (`class != -1`) und bricht bei `-1` ab (`cbz24 L_007a9`). Das zusätzliche Gate in `L_03ccf` (`0x03ccf`: `HP(c) > 0 && class(c) != -1`, sonst `cret` mit 0 Writes) ist im Bytecode als defensiver Doppel-Guard belegt, über die normale UI jedoch nicht direkt erreichbar.
- **Verdikt 1c:** **UI-GEBLOCKT (nativ bestätigt, `0x00683` blockiert vor `L_03ccf`; `L_03ccf`-Gate statisch `known`).**

---

## Prüfpunkt 2 — Gift/`PendingDmg`-Tick-Lebenszyklus (`Save 1266+2c`) bis `HP == 0`

### Statischer Kernbefund (`FRISE.IO 0x00a02..0x00a7b`, `known`)
In der Hauptschleife läuft ein 250-Frame-Zähler (`olocw(0x0104)`). Bei `0` prüft `L_00a14` für `c = 0..4`: falls `ID(c) != -1` (`0x2fa2`) und `Save 1266+2c != 0` (`0x2e92`), wird `HP(c) -= Save 1266+2c` ausgeführt (`0x00a2f`).
- **Wichtige Präzisierung:** `Save 1266+2c` wird bei `HP(c) >= 0` **nicht** auf `0` zurückgesetzt (`0x00a3e`: `ceval HP(c) < 0` -> `cbz24 L_00a61`), sondern bleibt als **konstanter Schaden pro Tick** aktiv. Erst bei `HP(c) < 0` klemmt `0x00a4d..0x00a57` `HP(c) = 0` und setzt `Save 1266+2c = 0`; unmittelbar danach ruft `0x00ab0` in jedem Frame `L_05e20` auf, das bei `HP(c) <= 0` über `L_05f26` (inkl. `0x05fcb`: `0x2e92 = 0`) Stufe 1 ausführt.

### 2a — Reines Dekrement bei hohem HP (`SPDD` -> `SPDDA` -> `SPDDB`)
- **Start-Save `SPDD` (`06cd8b33d51c`, Basis `SW-SPD-3`, mit Patch):** `c2` `HP = 80`, `Save 1270 = 5`, `Save 7599 = 99`.
- **Ergebnis:**
  - `SPDDA` (`67fac7c96976`, nach 8 s): `c2` `HP = 65` (`-15`, 3 Ticks à `-5`), **`Save 1270 = 5` (konstant)**, `Save 7599 = 99`.
  - `SPDDB` (`b4d71761a942`, nach weiteren 12 s): `c2` `HP = 60` (`-5`, +1 Tick), **`Save 1270 = 5` (konstant)**, `Save 7599 = 99`.

### 2b — Gift-Tod bis `HP <= 0` -> Stufe 1 & Stufe 2 (`SPDE` -> `SPDEA`/`SPDER` -> `SPDEB`/`SPDFR`)
- **Start-Save `SPDE` (`33f59059dfac`, Basis `SW-SPD-4`, mit Patch):** `c2` `HP = 8`, `XP = 500`, `Save 1270 = 5`, `Save 7599 = 99`, `Gold = 1.234` (`1010 = 1`, `1030 = 234`), Inventar-Slot 0 (`1096`) = `-73`, `Formation 7120 = 3`.
- **Stufe 1 — Direkt nach Gift-Tod ohne Bewegungsschritt (`SPDEA` `f288b1ce5dd5` -> Reload `SPDER` `8f28204bf574`):**
  - Nach 2 Ticks (`8 -> 3 -> -2` geklemmt auf `0`) löst `L_05e20 -> L_05f26(2)` aus: `HP = 0` (Schädel-Portrait im HUD), `Save 1270 = 0`, `Save 7599 = 0`, `XP = 0`, `Formation 7120 = 0`.
  - Unverändert in Stufe 1: `class` (`Save 1278`), `ID` (`Save 1478`), `Gold = 1.234` (mit Patch) und Inventar-Slot 0 (`-73`, mit Patch).
  - **Save/Reload (`SPDER`):** `0` Fach-Diffs.
- **Stufe 2 — Nach 1 realem Zellenwechsel (`SPDEB` `d5a64e3de539` -> Reload `SPDFR` `1b28ce2d6373`):**
  - Nach Drehung + 1 Schritt (`X` um `1` verändert) räumt `L_00ae6 -> L_00c12(2)`: `class -> -1`, `ID -> -1`, `Gold -> 0.000`; UI wechselt vom Schädel auf das leere Slot-Wappen.
  - Inventar-Slot 0 (`Save 1096 = -73`, mit Patch) bleibt **unberührt**.
  - **Save/Reload (`SPDFR`):** `0` Fach-Diffs.

### Verdikt Prüfpunkt 2
- **BESTÄTIGT (Dekrement konstant + Stufe 1 + Stufe 2 + Save/Reload).** `Save 1266+2c` wirkt als konstanter Schaden pro 250-Frame-Tick bis zum Tod (`HP <= 0`), woraufhin exakt derselbe zweistufige Todespfad (`L_05e20 -> L_05f26`, danach bei Bewegung `L_00ae6 -> L_00c12`) greift.

---

## Vergleich gegen Kit-Stand `f2a77b9`

| Prüfpunkt | Nativ verifiziertes Verhalten | Abdeckung im Kit (`f2a77b9`) | Verdikt vs. `f2a77b9` |
|---|---|---|---|
| **1a (`L_01f41`, 9 belegte Slots)** | `99` wird exakt in Index `9` (`Save 7588`) eingetragen, `7579..7587` unverändert | Offsets im Save-Layout bekannt, aber **keine** `L_01f41`/`L_03ccf`-Logik implementiert | **LÜCKE in `f2a77b9`** |
| **1b (`L_01f41`, 10 volle Slots)** | 11. Status `99` sauber verworfen (0 Writes, kein Überlauf in `7589`); `-51` trotzdem verbraucht & `1266 = 10` aktiv | **Keine** `L_01f41`/`L_03ccf`-Logik implementiert | **LÜCKE in `f2a77b9`** |
| **1c (`class == -1`-Gate)** | UI blockiert Öffnen bereits bei `0x00683`; `L_03ccf` führt zusätzlichen Guard `class != -1` | **Kein** `L_03ccf`-Adapter vorhanden | **LÜCKE in `f2a77b9`** |
| **2 (Gift-Tick `Save 1266` bis Tod, Stufe 1 & 2)** | Konstanter Abzug `-Save 1266+2c` pro 250-Frame-Tick; bei `HP <= 0` Stufe 1 (`L_05f26`), nach Zellenwechsel Stufe 2 (`L_00c12`, Inventar bleibt) | **Keine** Gift-Tick-Schleife (`0x00a02`), keine Stufe-1/2-Todeslogik implementiert | **LÜCKE in `f2a77b9`** |
