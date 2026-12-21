# Ishar 2 — Native Gegenprüfung: Ausrüstungs-Band-Umleitung (`FRISE 0x027b3`–`0x02826`) und Slot-13-Tausch `−49 ↔ −45`

Stand: 2026-12-21 · Vergleichsbasis Kit-Commit: `f2a77b9` · Prüfmodus: native Ausführung in DOSBox-X mit kontrollierten, dokumentierten SAV-Patches (alle gepatchten Startwerte sind ausdrücklich als **mit Patch** markiert; Original-Savewerte sind über `SW-EBR-1`–`SW-EBR-5` referenziert).

## 1. Kurzüberblick & Verdikte

| Prüfpunkt | Szenario (alle Startwerte mit Patch) | Natives Originalverhalten (+ Save/Reload) | Status in Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|
| **1a** | `−89` (Slot-12-Code) auf Slot-13-Band `(232, 52)` | Leitet direkt auf **Slot 12** um (`+1`-Write `−88`), Slot 13 bleibt `0`; aus Rucksack Rüstungs-Delta `+4` (`1336: 0 → 4`); Reload stabil | Band-Umleitung nicht implementiert (nur fester Slot 12 für `−89..−82`) | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **1b** | `−65` (Slot-11-Code) auf Slot-13-Band `(232, 52)` | Leitet direkt auf **Slot 11** um (`+1`-Write `−64`), Slot 13 bleibt `0`; Reload stabil | Slot 11 & Band-Umleitung nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **2** | `−45` (Slot-13-Code) auf Slot-12-Band `(232, 12)` | Leitet in Gegenrichtung direkt auf **Slot 13** um (`+1`-Write `−44`), Slot 12 bleibt `0`, Rüstungs-Delta `0`; Reload stabil | Slot 13 & Band-Umleitung nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **3a** | `−49` (am Cursor mit `T4bbc[10] = 5` über Ganzstapel-Tausch) auf belegten Slot 13 = `−44` (`−45`) | `L_029ec..0x02a66` schreibt `s13 = −48` und legt `−45` auf Cursor, berührt aber weder `7639` (`0`) noch `T4bbc[10]` (`5`). Bei Ablage von `−45` sperrt `L_02fdb..0x03009` wegen `T4bbc[10] != 0` die Cursor-Freigabe (Disk-Menü blockiert, wiederholte Ablage klont `−45`); erst Rücktausch + Ablage von `−49` flusht `T4bbc[10] = 5` nach `7659 = 5` (`2× −45` im Save, Reload stabil) | Slot-13-Tausch `−49 ↔ −45` nicht implementiert | **Original-Engine-Bug nativ belegt · Lücke in Kit `f2a77b9`** |
| **3b** | `−45` (am Cursor) auf belegten Slot 13 = `−48` (`−49` mit `7639 = 5`) | `s13` wird `−44`, `−49` geht auf Cursor und landet im freien Zielslot (`c1` Hand 9) mit **`7659 = 0`** (`T4bbc[10] = 0`); **`7639` auf `c0` bleibt verwaist auf `5`**; Rüstungs-Delta `0`; Reload stabil | Slot-13-Tausch `−49 ↔ −45` nicht implementiert | **Original-Engine-Bug nativ belegt · Lücke in Kit `f2a77b9`** |

## 2. Geprüfte Code-Stellen, Koordinaten & Offset-Evidenz

### 2.1 Ausrüstungsbänder & Umleitung (`FRISE.IO`, `0x026cf`–`0x02a66`)
- Band-Hitboxen im Charakterbogen (`x > 207`, `y_up = 200 - y_screen >= 144`):
  - Slot 13: `(232, 52)` (`known`)
  - Slot 11: `(232, 40)` (`known`)
  - Slot 14: `(232, 26)` (`known`)
  - Slot 12: `(232, 12)` (`known`)
- Umleitungsblock `FRISE 0x027b3`–`0x02826` (`known`): Sobald ein Gegenstand am Cursor liegt (`omainw(0x2d16) != 0`), überschreibt das Original den Zielslot `sdirb(0x12)` unabhängig vom angeklickten Band anhand des Item-Code-Bereichs:
  - `−81..−60` → Slot 11
  - `−89..−82` → Slot 12
  - `−49..−40` → Slot 13
  - `−39..−30` → Slot 14
- Tausch auf belegtem Ausrüstungsslot `FRISE L_029ec`–`0x02a66` (`known`):
  - Ruft `L_0337f` und `L_03349`, schreibt `(0x2d16 + 1)` in den Zielslot, übernimmt `(alt − 1)` nach `0x2d16` und führt Rüstungs-Add/Sub über `L_02bb7`/`L_03f22` auf `amaintc(0x2f0e)` aus.
  - **Weder `0x4bd4` (SAV-Stapelzähler `7639`/`7659`) noch `0x4bbc` (`T4bbc[0..19]`, Cursor-Stapelzähler) werden in `L_029ec`–`0x02a66` gelesen oder geschrieben.**
- Cursor-Freigabe nach Ablage `FRISE L_02fdb`–`0x03009` (`known`):
  - Durchläuft `T4bbc[0..19]`; nur wenn alle 20 Einträge `0` sind, werden `0x2d16 = 0`, `ckill(0x2fc0)` und `cmouson` ausgeführt. Ein stehengebliebener Wert `T4bbc[10] != 0` verhindert damit jede Cursor-Freigabe bei Ablage eines nicht-stapelbaren Gegenstands wie `−45`.

### 2.2 Verwendete SAV-Offsets (Evidenzlabels)

| Offset (dez.) | Größe / Typ | Bedeutung | Evidenz |
|---|---|---|---|
| `1036..1065` | `15 × int16 BE` | `c0` Inventar-Slots `0..14` (`1040..1041` Slot 2, `1054..1055` Hand 9, `1056..1057` Hand 10, `1058..1059` Slot 11, `1060..1061` Slot 12, `1062..1063` Slot 13) | `known` |
| `1066..1095` | `15 × int16 BE` | `c1` Inventar-Slots `0..14` (`1066..1067` Slot 0, `1068..1069` Slot 1, `1084..1085` Hand 9, `1086..1087` Hand 10) | `known` |
| `1336` | `uint8`/`int8` | `c0` Rüstungswert (`amaintc(0x2f0e)`-Eintrag) | `known` |
| `7639` | `uint8` | `c0` Stapelzähler für Code `−49` (`0x4bd4`, Index 10) | `known` |
| `7659` | `uint8` | `c1` Stapelzähler für Code `−49` (`0x4bd4`, Index 10) | `known` |

## 3. Native Prüfergebnisse im Detail

### 3.1 Prüfpunkt 1 — Band-Umleitung auf Zielslot (Fremd-Code auf Slot-13-Band `(232, 52)`)
- **Ausgangslage (mit Patch, `SW-EBR-1`, `SW-EBR-2`):**
  - `EBRA` (`ecfab92f683e`): `c0` Hand 9 = `−89`, Hand 10 = `−65`, Slots `11..13 = 0`, Rüstung `1336 = 0`.
  - `EBRF` (`d8df942c6c5c`): `c0` Rucksack Slot 2 = `−89`, Slot 3 = `−65`, Slots `11..13 = 0`, Rüstung `1336 = 0` (für sauberen Rüstungs-Delta-Nachweis ohne vorherigen Hand-Abzug).
- **1a (`−89` auf `(232, 52)`):**
  - `EBRA → EBRAA` (`f64e8eaf6792`): Hand 9 (`1054..1055`) `−89 → 0`, **Slot 12 (`1060..1061`) `0 → −88`** (`+1`-Speicherung), **Slot 13 (`1062..1063`) unverändert `0`**.
  - `EBRF → EBRFA` (`887be7adcfea`): Rucksack Slot 2 (`1040..1041`) `−89 → 0`, **Slot 12 (`1060..1061`) `0 → −88`**, **Rüstung `1336`: `0 → 4` (`+4`)**, Slot 13 unverändert `0`.
  - Save/Reload `EBRAA → EBRAR` (`0a98e2706388`): Inventar, Rüstung und Stapelzähler zu `0` Bytes verändert (nur Uhr/Welt-Tick).
- **1b (`−65` auf `(232, 52)`):**
  - `EBRAA → EBRAB` (`68fde16c9a55`): Hand 10 (`1056..1057`) `−65 → 0`, **Slot 11 (`1058..1059`) `0 → −64`** (`+1`-Speicherung), **Slot 13 (`1062..1063`) unverändert `0`**, Slot 12 unverändert `−88`.
  - Save/Reload `EBRAB → EBRBR` (`f3923a7c626e`): `0` Inventar-/Rüstungs-Diffs (nur 3 Uhr-Bytes).

### 3.2 Prüfpunkt 2 — Band-Umleitung in Gegenrichtung (`−45` auf Slot-12-Band `(232, 12)`)
- **Ausgangslage (mit Patch, `SW-EBR-3`):**
  - `EBRB` (`dd8ebde870e1`): `c0` Hand 9 = `−45`, Slots `11..13 = 0`, Rüstung `1336 = 0`.
- **Messung:**
  - `EBRB → EBRBA` (`1ba8590e528d`): Hand 9 (`1054..1055`) `−45 → 0`, **Slot 13 (`1062..1063`) `0 → −44`** (`+1`-Speicherung), **Slot 12 (`1060..1061`) unverändert `0`**, Rüstung `1336` unverändert `0`.
  - Save/Reload `EBRBA → EBRCR` (`fe9a1bbde238`): `0` Inventar-/Rüstungs-Diffs (nur 2 Uhr-Bytes).

### 3.3 Prüfpunkt 3 — Direkter Tausch `−49 ↔ −45` auf Slot 13 `(232, 52)`

#### Fall 3a: `−49` (am Cursor mit `T4bbc[10] = 5`) auf belegten Slot 13 = `−44` (`−45`)
- **Ausgangslage (mit Patch, `SW-EBR-4`):**
  - `EBRC` (`3f34e0518fe2`): `c0` Slot 13 = `−44` (angelegter Code `−45`), `7639 = 0`, `1336 = 0`; `c1` Hand 9 = `9`, Hand 10 = `−49`, `7659 = 5`.
- **Natives Verhalten:**
  1. Ganzstapel-Tausch auf `c1` (`9` aus Hand 9 auf `−49` in Hand 10) lädt `−49` auf den Cursor mit `T4bbc[10] = 5` und setzt `7659 = 0`.
  2. Klick auf `c0` Slot-13-Band `(232, 52)` führt `L_029ec`–`0x02a66` aus: `c0` Slot 13 wird `−48`, Cursor `0x2d16` wird `−45`, **`c0` `7639` bleibt `0`**, und **`T4bbc[10]` bleibt `5`**.
  3. Ablage von `−45` auf einen freien Slot schreibt `−45` in den Slot, aber `L_02fdb`–`0x03009` bricht wegen `T4bbc[10] = 5 != 0` vor `0x2d16 = 0` / `cmouson` ab:
     - Der Cursor bleibt mit `−45` gesperrt (kein Mauspfeil, Disk-Menü zum Speichern blockiert).
     - Jeder weitere Klick auf einen leeren Slot erzeugt ein weiteres Duplikat von `−45` (unbegrenzte Duplikation, solange `T4bbc[10] != 0`).
  4. Erst nach Rücktausch von `−49` aus `c0` Slot 13 und Ablage von `−49` auf `c1` wird `T4bbc[10] = 5` nach `c1` `7659 = 5` geflusht und der Cursor freigegeben: `EBRDG` (`645515dc49d4`) dokumentiert persistent **zwei** zusätzliche `−45` (`c0` Slot 2 = `−45` und `c1` Slot 0 = `−45`), `c0` Slot 13 = `−44`, `c1` Slot 1 = `−49`, `7659 = 5`, `7639 = 0`, Rüstung `1336 = 0`.
  5. Save/Reload `EBRDG → EBRDGR` (`71e78b8cc7aa`): `0` Inventar-/Rüstungs-/Stapel-Diffs (nur 2 Uhr-Bytes).

#### Fall 3b: `−45` (am Cursor) auf belegten Slot 13 = `−48` (`−49` mit `7639 = 5`)
- **Ausgangslage (mit Patch, `SW-EBR-5`):**
  - `EBRD` (`3e846d03672c`): `c0` Slot 13 = `−48` (angelegter Code `−49`), `7639 = 5`, `1336 = 0`; `c1` Hand 9 = `−45`, `7659 = 0`.
- **Natives Verhalten (`EBRD → EBRDH`, `63a24d247031`):**
  1. `−45` aus `c1` Hand 9 aufnehmen (`T4bbc[10] = 0`) und auf `c0` Slot-13-Band `(232, 52)` klicken.
  2. `c0` Slot 13 (`1062..1063`) wechselt von `−48` auf **`−44`** (`−45` angelegt, `+1`-Write); `−49` geht auf den Cursor (`T4bbc[10]` bleibt `0`).
  3. Ablage des Cursor-Objekts `−49` in die freie `c1` Hand 9 (`1084..1085`) gibt den Cursor sauber frei (`cmouson`), schreibt **`−49` in `c1` Hand 9**, aber:
     - **`c0` Stapelzähler `7639` bleibt unverändert auf `5`** (verwaiste Restmenge auf `c0`, obwohl `c0` kein `−49` mehr besitzt).
     - **`c1` Stapelzähler `7659` bleibt unverändert auf `0`** (das aus Slot 13 herausgetauschte `−49` verliert seinen Stapelzähler komplett; Mengenbilanz von `5` auf `c0` verwaist + `0` auf `c1`).
     - Rüstung `1336` bleibt unverändert `0`.
  4. Save/Reload `EBRDH → EBRDHR` (`764fda1908ec`): `0` Inventar-/Rüstungs-/Stapel-Diffs (nur Uhr/Welt-Tick).

## 4. Vergleich gegen Kit-Stand `f2a77b9`

- In `f2a77b9` bildet `src/lib/ishar/original-equipment-runtime.ts` bisher ausschließlich `ORIGINAL_PROVEN_EQUIPMENT_SLOT = 12` für die Codes `−89..−82` (`+1`-Write im SAV und Rüstungs-Delta) ab.
- **Konkrete Lücken gegenüber dem nativ belegten Originalverhalten:**
  1. **Band-Umleitung (`FRISE 0x027b3`–`0x02826`) fehlt:** Klicks mit einem Ausrüstungscode auf ein fremdes Ausrüstungsband müssen im Original-Kompatibilitätsmodus auf den dem Item-Bereich zugeordneten Zielslot (`11`, `12`, `13`, `14`) umgeleitet werden (inkl. `+1`-Write und Rüstungs-Delta; Ausgangsband bleibt unberührt).
  2. **Slots 11 und 13 fehlen im Ausrüstungs-Vertrag:** `−65 → Slot 11 (−64)` und `−45 → Slot 13 (−44)` sind nun nativ inkl. Save/Reload belegt.
  3. **Slot-13-Tausch `−49 ↔ −45` (`L_029ec`–`0x02a66`) ist nicht abgebildet:** Hier besteht eine wichtige Entwurfsentscheidung für das Kit: Das Original besitzt an dieser Stelle nachweislich einen **Engine-Bug** (fehlende Synchronisation von `0x4bd4` und `T4bbc[10]` beim Ausrüstungstausch → Cursor-Sperre + `−45`-Duplikation in 3a sowie verwaistes `7639 = 5` + `7659 = 0` in 3b). Für eine korrekte Re-Implementierung sollte das Kit `7639`/`7659` und `T4bbc[10]` beim Slot-13-Tausch konsistent führen (oder den Original-Bug ausdrücklich als zu vermeidenden Defekt dokumentieren).

## 5. Integrität
- Alle 311 Originaldateien wurden vor und nach den Prüfläufen per SHA-256 geprüft und sind bitidentisch.
- Der Kit-Klon blieb durchgehend unverändert auf Commit `f2a77b9`.
