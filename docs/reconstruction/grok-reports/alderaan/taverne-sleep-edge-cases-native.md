# Ishar 2 — Native Gegenprüfung: Randfälle von `TAVERNE.IO` (Übernachten / Ausruhen)

Stand: 2026-12-22 · Vergleichsbasis Kit-Commit: `f2a77b9` · Prüfmodus: native Ausführung in DOSBox-X mit kontrollierten, dokumentierten SAV-Patches (alle gepatchten Startwerte sind ausdrücklich als **mit Patch** markiert; Original-Savewerte sind über `SW-TSE-1`–`SW-TSE-4` referenziert).

## 1. Kurzüberblick & Verdikte

| Prüfpunkt | Szenario (Startwerte mit Patch) | Natives Ergebnis (+ Save/Reload) | Status in Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|
| **1** | Zwei-Pass-Zahlung ohne `HP`-Gate & Regen-Gate bei `HP == 0` (`t = 2`, Preis `1060`, `c1` auf `HP = 0, cls = 6, Gold = 0.800`) | Beim Betreten der Taverne räumt `FRISE.IO` den toten Slot `c1` **bereits vor `TAVERNE.IO`** aus der Party (`cls = -1, id = -1, Gold = 0, 989 = 0, 7124 = 0`); `TAVERNE.IO` bucht daher `1060` von den verbliebenen `N = 2` lebenden Slots ab (`c0: 0.100 → 0.000`, `c2: 1.000 → 0.040`). Regenerationsformeln (`HP += trunc((MaxHP−HP)/5)`, `Food +15`, `2eee +50/Cap 100`), Regen-Gate (`c1` unverändert) und `+8h` Uhrfortschritt sind nativ inkl. Reload `TSEAR` bestätigt. Der isolierte Zustand „toter besetzter Slot im offenen Tavernen-Menü“ ist per reinem SAV-Patch nicht erreichbar (kein Disk-Menü in `TAVERNE.IO`). | Übernachten & Regeneration nicht implementiert (`original-tavern.ts` deckt nur Mahlzeiten ab) | **Gesamtablauf & Regeneration nativ bestätigt; isoliertes `TAVERNE.IO`-Tote-Zahler-Szenario per reinem SAV-Patch nicht erreichbar · Lücke in Kit `f2a77b9`** |
| **2** | Sonder-Quirk Taverne `t = 14` (`(1, 1020)` statt `2020`, `TAVERNE.IO 0x001cd`) | `MAIN.IO 0x03229`–`0x03280` ist der einzige Aufrufer von `TAVERNE.IO`; auf allen 7 unveränderten Originalkarten `CONT1`–`CONT7` existieren ausschließlich Tavernen mit `t = 2..10` (Karte 3). Ohne Karten-Modifikation ist `t = 14` per reinem SAV-Patch **nicht anfahrbar**. | Übernachten-Preisformel nicht implementiert | **Nativ `unknown` (nicht per reinem SAV-Patch anfahrbar; statisch `known` bei `0x001cd`) · Lücke in Kit `f2a77b9`** |
| **3a** | Nacht-Ereignis Affinitäts-Desertion **an der Schwelle** (`aff(c1, c0) = −2`, `aff(c1, c2) = −2`, `TSEB`) | **Löst deterministisch Desertion aus** (Meldungs-ID `-29`): erst Zahlung (regulär von `c0`/`c2` abgebucht) + Regeneration (`Food +15`), dann Rucksack-Diebstahl (`c0` Slot 0 `1036: −30 → 0`, `c2` Slot 0 `1096: −30 → 0`) und persistente Slot-Räumung von `c1` (`1277 = −1, 998..999 = 0, 1477 = −1, 988..989 = 0, Gold = 0, 7124 = 0, 7111 = 0`); Reload `TSEBR` stabil (`0` Fach-Diffs). | Nacht-Ereignis nicht implementiert | **Original bestätigt · Lücke in Kit `f2a77b9`** |
| **3b** | Nacht-Ereignis Affinitäts-Schwelle **sichere Seite** (`aff(c1, c0) = −1`, `aff(c1, c2) = −2`, `TSEC`) | **Keine Desertion**: `c1` bleibt besetzt (`cls`, `id` und `HP > 0` erhalten, `Food = 100`), `c0`/`c2` behalten `−30` in Slot 0; Reload `TSECR` stabil (`0` Fach-Diffs). | Nacht-Ereignis nicht implementiert | **Exakte Schwelle `<= −2` vs. `>= −1` nativ bestätigt · Lücke in Kit `f2a77b9`** |

## 2. Geprüfte Code-Stellen & Offset-Evidenz

### 2.1 Original-Bytecode (`TAVERNE.IO` & `MAIN.IO`)
- **Tavernen-Einstieg (`MAIN.IO 0x03229`–`0x03280`, `known`):** Einziger `cload 'taverne.IO'`-Aufruf im Spiel; Parameter `t = -B - 1` stammt aus den Kartendaten `CONT1`–`CONT7` (unverändert ausschließlich `B = -3..-11` → `t = 2..10`).
- **Übernachten-Preis & `t = 14`-Quirk (`TAVERNE.IO 0x00199`–`0x001e9`, `known`):** `price = 900 + 80 * t`, einmalige Subtraktion `> 1000 → (1, price - 1000)` (statisch `known`: bei `t = 14` ergäbe `2020` das Paar `(1, 1020)`; nativ ohne Karten-Modifikation `unknown`).
- **Affinitäts-Desertion (`TAVERNE.IO L_0079c`–`0x0091d`, `known`):**
  - Prüft für jeden besetzten Slot `e ∈ 0..4` (`Save 1476 + e != -1`), ob mindestens ein anderer besetzter Slot `f != e` eine Affinität `Save 7356 + 5e + f > -2` (`osup(oimmb(-2))`) hat.
  - Sind alle anderen `<= -2`, springt der Code zu `L_00818`: stiehlt je den ersten Rucksack-Slot `s ∈ 0..8` mit `-56 <= code <= -20` bei jedem anderen besetzten Slot, schreibt `1276+d = 1`, `996+2d = 0`, `1476+d = -1`, sendet Signal `22` an `0x0013` (der die vollständige Slot-Räumung inkl. `1276+d = -1`, `986+2d = 0`, Gold `= 0`, Formationsslot `= 0` finalisiert) und zeigt Meldungs-ID `-29`.

### 2.2 Verwendete SAV-Offsets (Evidenzlabels)

| Offset (dez.) | Breite / Typ | Rolle in den Prüfläufen | Evidenz |
|---|---|---|---|
| `44..49` | `3 × int16 BE` | Stunde (`44`, `+8` nach Tick), Tag (`46`, `+1` bei `>= 24`), Tick (`48`) | `known` |
| `986..995` | `5 × int16 BE` | Charakter-Verknüpfungs-/Statusfeld `986 + 2c` (wird bei Räumung `0`) | `known` |
| `996..1025` | `10 × int16 BE` | `HP` (`996 + 2c`) und `MaxHP` (`1016 + 2c`) | `known` |
| `1006..1015`, `1026..1035` | `2 × 5 × int16 BE` | Gold-Tausender (`1006 + 2c`) und Gold-Rest (`1026 + 2c`) | `known` |
| `1036 + 30c + 2s` | `int16 BE` | Inventar-Slots (`1036` = `c0` Slot 0, `1096` = `c2` Slot 0) | `known` |
| `1276..1280` | `5 × int8` | Charakterklasse (`-1` = leer) | `known` |
| `1321..1325`, `1326..1330` | `2 × 5 × uint8` | Ausdauer-/Balkenfeld `0x2eee` (`1321 + c`) und Food (`1326 + c`) | `known` |
| `1476..1480` | `5 × int8` | Charakter-ID `0x2fa2` (`-1` = leer) | `known` |
| `7111`, `7124` | `uint8` | Formations-/Party-Verwaltungsbytes (`7124: 2 → 0` bei Räumung von `c1`) | `known` |
| `7356 + 5e + f` | `int8` | Affinitätsmatrix `0x4a86` (`7361` = `aff(c1, c0)`, `7363` = `aff(c1, c2)`) | `known` |

## 3. Native Prüfläufe & Hash-Referenzen (alle Startwerte mit Patch)

- **Prüfpunkt 1 (`SW-TSE-2`):** `TSEA` (`8e5e09326064`, mit Patch `c1 HP=0, Gold=0.800`; `c0 HP=20/48, Gold=0.100, Food=50, 2eee=30`; `c2 HP=50/96, Gold=1.000, Food=80, 2eee=60`) → `TSEAA` (`bef970e57f39`, `c1` vor Menü geräumt, `c0 Gold=0.000, HP=25, Food=65, 2eee=80`; `c2 Gold=0.040, HP=59, Food=95, 2eee=100`; `c1` Regen unverändert; `hour 15 → 23`) → Reload `TSEAR` (`41eeea224229`, 0 Fach-Diffs, nur Mitternachts-Rollover).
- **Prüfpunkt 3a (`SW-TSE-3`):** `TSEB` (`c6b2a1df6597`, mit Patch `aff(c1,c0)=-2, aff(c1,c2)=-2, c0/c2 Slot 0=-30`) → `TSEBA` (`196802cb33e3`, Desertion `-29`, `c0/c2 Slot 0=0`, `c1` geräumt: `1277=-1, 998=0, 1477=-1, 988=0, Gold=0, 7124=0, 7111=0`, `c0`/`c2` Gold regulär abgebucht) → Reload `TSEBR` (`267a2c1d5a34`, 0 Fach-Diffs).
- **Prüfpunkt 3b (`SW-TSE-4`):** `TSEC` (`14387f45907b`, mit Patch `aff(c1,c0)=-1, aff(c1,c2)=-2, c0/c2 Slot 0=-30`) → `TSECA` (`681c376b495c`, keine Desertion, `c1` besetzt (`Food=100`), `c0/c2 Slot 0=-30`) → Reload `TSECR` (`d748f7874ed6`, 0 Fach-Diffs).

## 4. Vergleich gegen Kit-Stand `f2a77b9`

- `src/lib/ishar/original-tavern.ts` deckt in `f2a77b9` ausschließlich Tavernen-Mahlzeiten (`odirb(0x12) == 2`) ab.
- **Lücken:** Der gesamte Übernachten-Pfad (`900 + 80*t`, `+8h` inkl. Tageswechsel, Regenerationsformeln + `HP > 0`-Gate sowie das Affinitäts-Nacht-Ereignis mit Schwelle `<= -2` vs. `>= -1`, Rucksack-Diebstahl `-56..-20` und vollständiger Slot-Räumung) fehlt in `f2a77b9`.

**Hygiene:** Absolute Gold-, HP- und ID-Werte nicht gepatchter Felder in 3a/3b sind verallgemeinert; alle übrigen Zahlen sind Patch-Startwerte oder daraus abgeleitet.

## 5. Integrität
- Alle 311 Originaldateien wurden vor und nach den Prüfläufen per SHA-256 geprüft und sind bitidentisch (`CONT1`–`CONT7` unverändert).
- Der Kit-Klon blieb durchgehend unverändert auf Commit `f2a77b9`.
