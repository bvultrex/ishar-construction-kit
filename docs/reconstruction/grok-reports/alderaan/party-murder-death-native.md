# Ishar 2 — Native Verifikation: Meucheln, zweistufiger Tod, Sonderfall ID 51 und Game-Over-Schwelle

## Ziel & Kontext
Native Laufzeit- und Save-Verifikation von Ishar 2 (DOSBox-X, kontrollierte private Save-Patches auf Basis des Referenz-Saves) gegen den Disassembly-Vertrag zu `FRISE.IO` (`L_01b88`, `0x01bee..0x01d31`, `L_05e20`, `L_05f26`, `L_00ae6`, `L_00c12`, `csend 0, 18`) sowie Vergleich gegen Kit-Stand `f2a77b9`.

Alle in diesem Bericht genannten Startwerte aus dem Basis-Save sind über `SW-PMD-1..5` (private Referenztabelle) abstrahiert; gezielt veränderte Testwerte sind explizit als **mit Patch** gekennzeichnet.

---

## Offsets & Evidenzlabels

| Bereich | Offset (Save) | Typ | Evidenz |
|---|---|---|---|
| Party-Position `X` / `Y` / Blickrichtung | `3` / `5` / `7` | `u8` | `known` |
| Charakter-XP (`c0..c4`) | `986 + 2*c` | `i16 BE` | `known` |
| Charakter-HP (`c0..c4`) | `996 + 2*c` | `i16 BE` | `known` |
| Gold Tausender / Einer (`c0..c4`) | `1006 + 2*c` / `1026 + 2*c` | `i16 BE` | `known` |
| Inventar-Slot 0 von `c2` | `1096..1097` | `i16 BE` | `known` |
| Charakter-Klasse (`c0..c4`) | `1276 + c` | `i8` (`-1` = leer) | `known` |
| Charakter-ID (`c0..c4`) | `1476 + c` | `i8` (`-1` = leer) | `known` |
| Formationsmatrix (5×5) | `7111..7135` | `u8` (`0` = leer) | `known` |
| Affinitätsmatrix (`5×5`, Paar `(a, b)`) | `7356 + 5*a + b` | `u8` (`0..100`) | `known` |
| Status-Icon-Slots (`10` Bytes pro Charakter) | `7579 + 10*c .. +9` | `u8` | `known` |

---

## Prüfpunkt 1 — Meucheln ohne Abstimmung (`FRISE.IO L_01b88`: Stufe 1 vs. Stufe 2)

### Testaufbau (mit Patch, Basis `SW-PMD-1`, `SW-PMD-2`)
- **Start-Save `PMDA` (`452fd5211586`):** 5er-Party (`c0..c4`). Opfer `c2` **mit Patch**: `XP = 500`, `Gold = 1.234` (`1010 = 1`, `1030 = 234`), Inventar-Slot 0 (`1096`) = `-73`, Status-Icon 0 (`7599`) = `99`. `HP`, `class`, `ID`, Formation aus `SW-PMD-1`.
- **Affinitäten `Save 7356` (mit Patch, `SW-PMD-2`):** Drei Zweige aus `0x01bee..0x01d31` parallel belegt:
  - `c1`: `aff(1,0) = aff(0,1) = 60`, `aff(1,2) = aff(2,1) = 40` (`>50 & <=50` -> erwartet `+30`),
  - `c3`: `aff(3,0) = aff(0,3) = 60`, `aff(3,2) = aff(2,3) = 60` (`>50 & >50` -> erwartet `-20`),
  - `c4`: `aff(4,0) = aff(0,4) = 40`, `aff(4,2) = aff(2,4) = 40` (`<=50 & <=50` -> erwartet `+10`).
- **Ausführung:** Im Party-/Aktionsmenü von `c0` (`Act.`, Koordinate `(8, 132)`) Option 3 Meucheln `(80, 152)` gewählt, anschließend Opfer-Portrait `c2` `(160, 165)` angeklickt (keine Abstimmung, kein Kampf).

### Stufe 1 — Direkt nach Meucheln (ohne Bewegungsschritt): `PMDA` -> `PMDAA` (`70638a2ac13f`) -> Reload `PMDAR` (`0b2e0032e62e`)
- **Sofort geändert (`L_01b88` + `L_05e20` -> `L_05f26(2)`):**
  - `c2` `HP` (`Save 1000`): auf `0` gesetzt (Portrait zeigt Schädel-Symbol).
  - `c2` `XP` (`Save 990`): `500` (mit Patch) -> `0`.
  - `c2` Status-Icon 0 (`Save 7599`): `99` (mit Patch) -> `0`.
  - `c2` Formationszelle (`Save 7120`): auf `0` geleert.
  - **Affinitäten `Save 7356` (`0x01bee..0x01d31`, symmetrisch für `(a, 0)` und `(0, a)`):**
    - `c1`: `60` -> `90` (`+30`, exakt),
    - `c3`: `60` -> `40` (`-20`, exakt),
    - `c4`: `40` -> `50` (`+10`, exakt).
- **Zunächst unverändert (bleibt in Stufe 1 stehen):**
  - `c2` `class` (`Save 1278`): unverändert (aus `SW-PMD-1`, nicht `-1`),
  - `c2` `ID` (`Save 1478`): unverändert (aus `SW-PMD-1`, nicht `-1`),
  - `c2` `Gold` (`Save 1010` / `1030`): bleibt `1.234` (mit Patch),
  - `c2` Inventar-Slot 0 (`Save 1096`): bleibt `-73` (mit Patch).
- **Save/Reload-Check (`PMDAA` -> `PMDAR`):** `0` Fach-Diffs; Schädel-Status, `HP = 0`, `XP = 0`, Affinitäten sowie die noch stehenden Felder `class`, `ID`, `Gold` und Inventar überleben Reload vollständig.

### Stufe 2 — Nach 1 Bewegungsschritt: `PMDAA` -> `PMDAD` (`71e724cbd5d6`) -> Reload `PMDFR` (`eb12467a1cbb`)
- **Auslösung:** Ein tatsächlicher Positionswechsel (`X`: um `1` verändert, Blickrichtung gedreht; ein geblockter Schritt gegen eine Wand ohne Positionsänderung löste `L_00ae6` zuvor wie erwartet **nicht** aus).
- **Geräumt durch `L_00ae6` -> `L_00c12(2)`:**
  - `c2` `class` (`Save 1278`): auf `-1` (`0xff`) gesetzt,
  - `c2` `ID` (`Save 1478`): auf `-1` (`0xff`) gesetzt,
  - `c2` `Gold` (`Save 1010` / `1030`): `1.234` (mit Patch) -> `0.000`,
  - UI-Portrait von `c2` wechselt vom Schädel-Symbol auf das leere Slot-Wappen ohne Namen.
- **Weiterhin unberührt:**
  - `c2` Inventar-Slot 0 (`Save 1096`): bleibt `-73` (mit Patch) — `L_00c12` leert das Slot-Inventar im Save nicht.
- **Save/Reload-Check (`PMDAD` -> `PMDFR`):** `0` Fach-Diffs auf allen Charakter-, Affinitäts-, Gold-, Klassen-, ID- und Inventarfeldern (lediglich laufende Welt-/NPC-Zähler und Stunden-Tick).

### Verdikt Prüfpunkt 1
- **BESTÄTIGT (Stufe 1 + Stufe 2 + Affinitäten + Save/Reload).** Der zweistufige Tod (`L_01b88`/`L_05f26` sofort, `L_00ae6 -> L_00c12` erst bei realem Zellenwechsel) sowie die Affinitätsformeln (`+30`, `-20`, `+10`, symmetrisch) und das stehenbleibende Inventar sind nativ exakt belegt.

---

## Prüfpunkt 2a — Sonderfall `Save 1476+d == 51` (`FRISE.IO 0x01bce..0x01bea`)

### Testaufbau (mit Patch, Basis `SW-PMD-3`)
- **Start-Save `PMDB` (`b16a41834dac`):** 3er-Party (`c0`, `c1`, `c2` lebend; `c3..c4` **mit Patch** geleert auf `HP = 0`, `class = -1`, `ID = -1`). Opfer `c1` **mit Patch** auf `Save 1477 = 51`. `c2` bleibt als dritter lebender Slot erhalten, damit kein Game Over die Save-Inspektion überdeckt; `aff(2,0) = aff(0,2) = 40`, `aff(2,1) = aff(1,2) = 40` (mit Patch).
- **Ausführung:** `c0` meuchelt `c1` (Portrait `(96, 165)`).

### Ergebnis (`PMDB` -> `PMDBA` `c82c5c24533c` -> Reload `PMDCR` `c053b1cc9a05`)
- **Opfer `c1` (Stufe 1):** `HP -> 0`, `XP -> 0`, Formationszelle (`Save 7124`) `-> 0`, Portrait zeigt Schädel.
- **Täter `c0` (`odirb(0x13)`, sofortiger Mit-Tod):** `HP -> 0`, `XP -> 0`, Formationszelle (`Save 7115`) `-> 0`, Portrait zeigt ebenfalls sofort Schädel (`L_05e20 -> L_05f26(0)`).
- **Stufe-1-Erhalt bei beiden:** `class` und `ID` bleiben bei `c0` und `c1` vor dem nächsten Bewegungsschritt stehen.
- **Begleiter `c2`:** bleibt lebend (`HP` unverändert aus `SW-PMD-3`), Affinität `aff(2,0)` / `aff(0,2)` steigt von `40` -> `50` (`+10`).
- **Save/Reload-Check (`PMDBA` -> `PMDCR`):** `0` Fach-Diffs; beide Schädel-Zustände und `c2` bleiben stabil.

### Verdikt Prüfpunkt 2a
- **BESTÄTIGT (inkl. Save/Reload).** Bei `Save 1476+d == 51` stirbt der Täter-Slot `odirb(0x13)` sofort im selben Meuchel-Aufruf mit voller Stufe-1-Bereinigung (`HP = 0`, `XP = 0`, Formation `0`).

---

## Prüfpunkt 2b — Game-Over-Schwelle bei `0` lebenden Slots (`csend 0, 18`)

### Testaufbau (mit Patch, Basis `SW-PMD-4`)
- **Start-Save `PMDC` (`fdf99634dc7a`):** 2er-Party (`c0`, `c1` lebend; `c2..c4` **mit Patch** geleert auf `HP = 0`, `class = -1`, `ID = -1`). Opfer `c1` **mit Patch** auf `Save 1477 = 51`.
- **Ausführung:** `c0` meuchelt `c1` -> `c1` und `c0` fallen gleichzeitig auf `HP = 0`, womit alle 5 Slots `HP <= 0` erreichen (`0` lebende Slots).

### Ergebnis
- Unmittelbar nach dem Meucheln löst `L_05e20` die Game-Over-Sequenz (`csend 0, 18`) aus: der Friedhofs-Game-Over-Bildschirm erscheint direkt ohne Rückkehr ins HUD.
- Ein Disk-/Speichermenü steht nicht mehr zur Verfügung; Speichern ist nach Eintritt von `0` lebenden Slots nicht mehr möglich.

### Verdikt Prüfpunkt 2b
- **BESTÄTIGT.** Bei `0` lebenden Slots tritt sofort Game Over (`csend 0, 18`) ein; Speichern ist ab diesem Zeitpunkt blockiert.

---

## Vergleich gegen Kit-Stand `f2a77b9`

| Prüfpunkt | Nativ verifiziertes Verhalten | Abdeckung im Kit (`f2a77b9`) | Verdikt vs. `f2a77b9` |
|---|---|---|---|
| **1 (Stufe 1: Meucheln `L_01b88`/`L_05f26` + Affinitäten `Save 7356`)** | `HP=0`, `XP=0`, Status-Icons `0`, Formation `0`, Affinitäten symmetrisch `+30/-20/+10`; `class`/`ID`/`Gold`/Inventar bleiben zunächst stehen | Offsets im Save-Layout bekannt, aber **keine** Meuchel-/Stufe-1-/Affinitäts-Logik implementiert | **LÜCKE in `f2a77b9`** (noch nicht umgesetzt) |
| **1 (Stufe 2: Bewegungsschritt `L_00ae6 -> L_00c12`)** | Erst bei realem Positionswechsel: `class=-1`, `ID=-1`, `Gold=0.000`; Inventar bleibt stehen | **Keine** verzögerte Slot-Räumung bei Bewegung implementiert | **LÜCKE in `f2a77b9`** (noch nicht umgesetzt) |
| **2a (Sonderfall `Save 1476+d == 51`)** | Täter `odirb(0x13)` stirbt sofort mit (Stufe 1) | **Keine** ID-51-Sonderregel implementiert | **LÜCKE in `f2a77b9`** (noch nicht umgesetzt) |
| **2b (Game-Over-Schwelle `0` lebende Slots, `csend 0, 18`)** | Sofortiges Game Over ohne Save-Möglichkeit | **Keine** Game-Over-Prüfung/Sequenz bei `0` lebenden Slots implementiert | **LÜCKE in `f2a77b9`** (noch nicht umgesetzt) |
