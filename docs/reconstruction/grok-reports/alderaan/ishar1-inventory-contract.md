# Ishar 1 — Statischer Inventarvertrag (Slot-Layout, Hände/Ausrüstung, HP-/Klassen-Gates, Persistenz)

Stand: 2026-12-29 · Prüfmodus: **rein statisch** aus den Original-Skripten (ALIS-Listings). Für Ishar 1 gilt eine SAV-Schreibsperre: Es wurden **keine** nativen Läufe, **keine** Save-Patches und **keine** Schreibtests durchgeführt. Alle Aussagen sind daher Code-Befunde, keine Spielbeobachtungen.

Hygiene: Die Rüstungswerte je Code aus `L_05268` wurden für die Veröffentlichung entfernt.

Evidenzlabels: `known` = direkt im Listing bzw. in der Writer-/Reader-Folge gelesen; `suspected` = abgeleitet, nicht vollständig verfolgt oder ohne native Bestätigung deutungsabhängig; `unknown` = offen.

## 0. Quellen (SHA-256-Präfix, max. 12 Zeichen)

| Datei | Präfix | Rolle im Vertrag |
|---|---|---|
| `MAIN.IO` | `27c5834de005` | Variablendeklaration `cdim 0x1568`, Save-Writer `0x04816 ff.`, Save-Reader `0x04a43 ff.` |
| `FRISE.IO` | `3bd158963fda` | Party-Leiste, Handpanel, Charakterbogen mit Inventarraster, Hände, Ausrüstung, Stapel |
| `PARAM.IO` | `f42ea12ceffa` | Neues Spiel: Inventar löschen (`0..12`), Startbelegung |
| `MARCHAND.IO` | `77db63b52c23` | Kauf: Ablage in Slots `0..8`, Stapel-Merge in `0..10` |
| `ITAVERNE.IO` | `f3bed78c5fb9` | Nebenbefund: Entfernen von Codes `−56..−20` aus Slots `0..8` |
| `PCAVE.IO` | `b190ee04ebc6` | Nebenbefund: Leser von Slot `11` mit HP-Gate |
| `start.exe` | `3ea63234c97b` | Interpreter (nur Bezug) |

Hinweis zur Decodierung: Das Standard-Listing von `FRISE.IO` bricht bei `0x03fec` ab (Ausdruckslimit). Mit erhöhtem Limit wurde der Bereich `0x03fec..0x040eb` (Stapel-Aufnahme, Teilbereich für Ganzstapel) vollständig decodiert (`known`).

---

## 1. Slot-Layout

| Befund | Beleg | Label |
|---|---|---|
| Inventarbasis `MAIN 0x1568`; `cdim` mit 2-Byte-Elementen und Innenschritt 26 Byte = **13 Wörter je Figur** | `MAIN 0x0008f` | `known` |
| **13 Slots je Figur**, Index `k = 0..12`; Figuren `c = 0..4` | Löschschleife `PARAM 0x007f1..0x0081f` (`k <= 12`, `c <= 4`) | `known` |
| Indexreihenfolge `[c][k]`: erster Index Figur, zweiter Slot | z. B. `PARAM 0x00278` (Figur 0, Slot 9), `FRISE 0x03f41` | `known` |
| `0..8` Rucksack (3×3), `9..10` Hände, `11..12` Ausrüstung | Rasterabbildung `FRISE L_03a64`, Zeichnen `L_04abf`/`L_04c4e`, Handpanel `L_039f9` | `known` |
| Save-Offset **`498 + 26·c + 2·k`**, 2 Byte, **BE16**, vorzeichenbehaftet | Rohblock `cfwriteb loc:0x1568, 130` (`MAIN 0x04882`) und `cfreadb` (`MAIN 0x04aaf`); PC-Interpreter schreibt 2-Byte-Elemente byteswappt (BE) in die Datei | `known` (Writer-Folge + Interpreterverhalten) |
| Leerwert **`0`** | Leerprüfungen z. B. `FRISE 0x04362`, `0x0501d`, `MARCHAND 0x00709` | `known` |
| Sonderwert **`−125`** in einer Hand = Sperrmarker der zweiten Hand bei Zweihand-Gegenstand; gilt nicht als leer und ist nicht aufnehmbar | `FRISE 0x03f4f`, `0x04458`, `0x042bd`/`0x0430b` | `known` |
| Positive Codes = Weltobjekt-Nummern; negative Codes = Inventargegenstände ohne Weltposition | Aufnahme/Ablage in `SOURIS.IO` | `known` |
| Ausrüstungsslots speichern **Code + 5** | `FRISE 0x03d13`, `0x03d7e`; Rückrechnung `− 5` bei `0x03b7f`, `0x03db2` | `known` |
| **Stapelcodes `−66..−57`**, Zähler `MAIN 0x3e22 + 10·c + (Code + 66)`, u8, Save **`4971 + 10·c + (Code + 66)`** | `cdim 0x3e22` Innenschritt 10 (`MAIN 0x00267`), `cfwriteb 0x3e22, 50` (`MAIN 0x049f4`), Index `Code + 66` in `FRISE 0x04084` | `known` |
| Stapel-Caps: **`5`** für `−57`, **`20`** für `−58`, **`10`** für die übrigen `−66..−59` | `FRISE L_049e0`, `0x04a04..0x04a32` | `known` |
| Menge am Cursor: `MAIN 0x403a + (Code + 66)`, 10 Byte, **transient** | `FRISE 0x04084`, `0x040b3` | `known` |

Belegung der Slots je Figur im Save:

| Figur c | Rucksack `0..8` | Hand 9 | Hand 10 | Ausrüstung 11 | Ausrüstung 12 |
|---|---|---|---|---|---|
| 0 | 498..515 | 516..517 | 518..519 | 520..521 | 522..523 |
| 1 | 524..541 | 542..543 | 544..545 | 546..547 | 548..549 |
| c | 498+26c .. | 516+26c | 518+26c | 520+26c | 522+26c |

---

## 2. Hand- und Ausrüstungsabbildung

### 2.1 Klickgeometrie (Mauskoordinaten `x`, `y_up`; `y_up` zählt von unten)

**Party-Leiste / Porträt** (`FRISE 0x004a7 ff.`, `known`):
- Porträtbereich: `y_up < 62`, Figur `c = x / 64`.
- Klick mit gehaltenem Gegenstand (Code `< −19` oder `> 0`) und Handpanel von c **nicht** offen → Rucksack-Ablage `L_04fc7` (erster freier Slot `0..8`; bei Stapel zuerst Merge in vorhandenen gleichen Stapel in `0..10`).
- Klick mit leerem Cursor und Handpanel geschlossen → Handpanel von c öffnen (`0x00501..0x00578`).
- Handpanel offen (`dirtc 0x1a[c] == 1`) und `17 < y_up < 45`: Hand 9 bei `14 + 64c < x < 39 + 64c`, Hand 10 bei `38 + 64c < x < 63 + 64c` → `L_039f9` → `L_03f34`.

**Charakterbogen** (`FRISE 0x00865`: nur bei `0x137f == 1`, `136 < x < 256`, `y_up > 82`; `known`):
- Raster ab `y_up > 115`: `col = (x − 136) / 24`, `row = (y_up − 115) / 28`, Rohindex `g = 3·col + row` (`0x03a71..0x03a8e`).
- Umbelegung (`0x03a9b..0x03ae1`): `g ∈ {10, 13} → Slot 11`; `g = 12 → Slot 10`; `g ∈ {11, 14} → Slot 12`; `g = 9 → Slot 9`; `g = 0..8` unverändert; `g ≥ 15` ohne Wirkung.
- Damit: Spalten 0..2 = Rucksack `0..8`; Spalte 3, Reihe 0 = Hand 9; Spalte 4, Reihe 0 = Hand 10; Reihen 1 der Spalten 3/4 = Slot 11; Reihen 2 der Spalten 3/4 = Slot 12.
- Gezeichnet werden `0..8` bei `(148 + 24·col, 129 + 28·row)`, Hand 10 in Spalte 4 Reihe 0 (`0x04add`), Slot 12 bei `(232, 189)`, Slot 11 bei `(232, 162)` (`L_04abf`). Das bestätigt die Umbelegung (`known`).
- Slots `< 11` → `L_03f34` (gleicher Kernpfad wie Hände im Handpanel); Slots `11..12` → Ausrüstungspfad `0x03b25 ff.`.
- Rand `row = 3` (oberste Pixelzeile) ist nicht gesondert abgefangen; Wirkung `suspected` (Spalte 0/1 → Rucksackslot `3`/`6`, Spalte 2 → Hand 9, Spalte 3 → `g = 12` → Hand 10, Spalte 4 → `g = 15` ohne Wirkung).

### 2.2 Hände `9..10`
- Aufnehmen mit leerem Cursor: Slot ≠ `0` und ≠ `−125` → Cursor = Slot; bei Stapel Teilbereich für Ganzstapel, sonst Einzelentnahme (`L_03f34`, `0x03fec ff.`) (`known`).
- Ablegen in leere Hand: `0x043b0` schreibt Cursor in Slot; Zweihand-Prüfung vorher (`known`).
- **Zweihand-Codes:** `−42, −44, −46, −47, −49, −52, −53` (`0x0423e`) (`known`). Beim Ablegen in eine Hand muss die andere Hand `0` oder `−125` sein, sonst `cret` ohne Write (`0x04331`). Ist sie frei, wird die andere Hand auf `−125` gesetzt und der Sperrmarker gezeichnet (`0x042bd`, `0x0430b`) (`known`).
- Entfernen/Ersetzen: `L_04f70` setzt die andere Hand von `−125` auf `0`, wenn dort der Marker steht (`known`).
- Klick auf eine Hand mit `−125` bei gehaltenem Gegenstand: keine Wirkung (`0x04458`) (`known`).
- **Rüstungsbonus der Hände:** nur Codes `−55`/`−56` in Slot `9` oder `10` ändern `0x16d4[c]` (`0x03fa2`, `0x043be`, `0x04702`, `0x0473d`) (`known`).
- Nach Handänderung im Handpanel wird bei offenem Bogen derselben Figur das Bogenraster neu gezeichnet (`0x03ef7 ff.`) (`known`).

### 2.3 Ausrüstung `11..12`
- **Typbänder (Ablage):** Slot `11` nur Codes `−29..−25`, Slot `12` nur `−39..−35`; alles andere (auch positive Codes) → `cret` ohne Write (`0x03c46..0x03c7e`) (`known`).
- **Ablage nur im Bogenmodus** `dirb 0x20 == 0`; bei `dirb 0x20 != 0` keine Ablage (`0x03c3a`) (`known`; Bedeutung des Modus als Übergabe an einen Akteur `suspected`).
- **Konstitutionsgrenzen** nur für Slot `11` (`0x168c[c]`, Save `748 + c`): Code ≠ `−25` verlangt `≥ 7`, Codes `< −26` verlangen `≥ 13`; sonst Meldung und `cret` (`0x03c7f..0x03ce4`) (`known`). Für Slot `12` keine solche Prüfung (`known`).
- **Speicherung:** Slot = Code + 5 (`0x03d13` leerer Slot, `0x03d7e` Tausch). Beim Herausnehmen Cursor = Inhalt − 5 (`known`).
- **Rüstungswert** `0x16d4[c]` (Save `783 + c`): Die Routine `L_05268` liefert den Rüstungswert zum Code (Einzelwerte nicht aufgeführt); beim Anlegen addiert, beim Ablegen/Tausch für den alten Inhalt subtrahiert (`known`).
- Herausnehmen mit leerem Cursor: Cursor-Icon mit Code Inhalt − 5; Slot → `0`, Rüstung − Tabellenwert (`0x03b3e..0x03bc5`) (`known`).
- Keine Band-Umleitung nach Itemcode wie in Ishar 2: Der Zielslot ergibt sich allein aus der angeklickten Zelle; unpassende Codes werden abgewiesen (`known`).

### 2.4 Stapel in `0..10`
- Aufnehmen (`0x03fd6`, `0x03fec ff.`): Ganzstapel, wenn der Klick im Teilbereich liegt — Bogen: `148 + 24·col < x < 159 + 24·col` und `116 + 28·row < y_up < 122 + 28·row`; Handpanel: `26 + 64c + 24·(k mod 9) < x < 38 + 64c + 24·(k mod 9)` und `17 < y_up < 24`. Dann Cursormenge = Zähler, Zähler = `0`, Slot = `0`. Sonst Einzelentnahme: Cursormenge = `1`, Zähler − 1; Slot bleibt, solange Zähler `> 0` (`known`).
- Ablegen/Merge `L_049e0`: Zähler + Cursormenge ≤ Cap → addieren, Cursormenge = `0`; sonst Zähler = Cap, Cursormenge −= (Cap − Zähler), Rest bleibt am Cursor (`known`). Ausnahme: Zielslot enthält Code `31` → kein Merge hier (`known`).
- Code `31` als Ziel mit gehaltenem Stapel `−66..−59`: Cursormenge wird stellenweise in `0x3e54`/`0x3e56` (Save `10..11`/`12..13`) eingerechnet, Cursor geleert (`0x0448c..0x04591`) (`known`; Deutung als Mischbehälter `suspected`).
- Tausch gegen ein anderes Item ist gesperrt, solange irgendeine Cursormenge `0x403a[0..9] != 0` ist (`0x04595..0x045a8`) (`known`).
- Cursorfreigabe nach Ablage nur, wenn alle `0x403a[0..9] == 0` (`0x04421`, `0x05073`) (`known`).

### 2.5 Unterschiede zu Ishar 2

| Merkmal | Ishar 1 | Ishar 2 |
|---|---|---|
| Slots je Figur | 13 (`0..12`) | 15 (`0..14`) |
| Inventarbasis / Save | `0x1568`, `498 + 26c + 2k` | `0x2d8e`, `1036 + 30c + 2s` |
| Ausrüstung | `11..12`, gespeichert Code + 5 | `11..14`, gespeichert Code + 1 |
| Band-Umleitung nach Code | keine | vorhanden (`0x027b3..0x02826`) |
| Stapelcodes | `−66..−57`, Zähler `4971 + 10c + (Code+66)` | `−59..−49`, Zähler `7629 + 20c + (Code+59)` |
| Caps | 5 (`−57`), 20 (`−58`), sonst 10 | 10 (`−59..−50`), 20 (`−49`) |
| Zweihand-Sperrmarker `−125` | vorhanden | vorhanden |

Alle Ishar-1-Spalten `known`; Ishar-2-Spalten aus den vorliegenden Ishar-2-Berichten übernommen.

---

## 3. HP- und Klassen-Gates

| Pfad | Prüfung | Beleg | Label |
|---|---|---|---|
| Porträtklick unten (`y_up < 62`): Rucksack-Ablage / Handpanel öffnen | `HP 0x1542[c] > 0` **und** `Klasse 0x1664[c] != −1` | `FRISE 0x004bf` | `known` |
| Porträtbereich `61 < y_up < 74` (Bogen/Aktionen) | `HP > 0` und `Klasse != −1` | `FRISE 0x0033d` | `known` |
| Sondercodes am Cursor auf Porträt (`y_up < 75`) | `HP > 0` und `Klasse != −1` | `FRISE 0x002d8` | `known` |
| Oberer Porträtbereich `y_up < 15` | nur `Klasse != −1`, kein HP-Test | `FRISE 0x003f9` | `known` |
| Charakterbogen öffnen | über die gegateten Porträtpfade oben | `0x0033d`, `0x004bf` | `known` |
| Rasterklicks im offenen Bogen (`L_03a64`, `0..12`) | **kein** HP-/Klassen-Test im Handler | `FRISE 0x03a64..0x03ef7` | `known` (fehlende Prüfung) |
| Bogen-Schaltfläche `L_050a7` | `HP 0x1542[dirb 0x12] > 0` und `Klasse != −1` | `FRISE 0x050a7` | `known` |
| Tod `L_00a76` | setzt `HP = 0`, `Klasse = −1`, schließt Handpanel (`dirtc 0x1a[c] = 0`); Inventar wird **nicht** gelöscht | `FRISE 0x00a76`, `0x06dd3` | `known` |
| Tod bei offenem Bogen | Bogen-Flag `0x137f` wird im Todespfad nicht zurückgesetzt (einzige Rücksetzung `L_00b36`) | `FRISE` Schreiber von `0x137f` | `suspected`: Raster bliebe bedienbar |
| Kauf `MARCHAND` | nur `Klasse != −1` für den Käufer | `MARCHAND 0x004ef` | `known` |
| Weltprüfung `PCAVE` | `HP > 0`, dann Slot `11` ≠ `−24` (d. h. Inhalt ≠ Code `−29` + 5) | `PCAVE 0x00149..0x00166` | `known` |

Klasse `−1` (Byte `255`) = leerer Party-Slot (`known`). HP `0x1542 + 2c` ↔ Save `468 + 2c` (BE16); Klasse `0x1664 + c` ↔ Save `728 + c` (`known`).

---

## 4. Persistenz

| Feld | RAM | Save | Breite | Label |
|---|---|---|---|---|
| Inventar `c`, `k` | `0x1568 + 2·(13c + k)` | `498 + 26c + 2k` | BE16 | `known` |
| HP | `0x1542 + 2c` | `468 + 2c` | BE16 | `known` |
| Klasse | `0x1664 + c` | `728 + c` | 1 Byte | `known` |
| Konstitution (Gate Slot 11) | `0x168c + c` | `748 + c` | 1 Byte | `known` |
| Rüstungswert | `0x16d4 + c` | `783 + c` | 1 Byte | `known` |
| Stapelzähler | `0x3e22 + 10c + (Code+66)` | `4971 + 10c + (Code+66)` | u8 | `known` |
| Mischzähler | `0x3e54`, `0x3e56` | `10..11`, `12..13` | BE16 | `known` |
| Code am Cursor | `0x1506` | — | Wort | transient, `known` |
| Cursor-Entität | `0x1742` | — | Wort | transient, `known` |
| Cursormenge | `0x403a + j` | — | 10 Byte | transient, `known` |
| Bogen-/Handpanel-Zustand | `0x137f`, `dirtc 0x1a[c]` | — | — | transient, `known` (nicht in der Writer-Folge) |

- Die Save-Datei ist **5216 Byte**; Writer `MAIN 0x04816..0x04a1c` und Reader `0x04a43..0x04c49` sind blockweise deckungsgleich (Summe 5216) (`known`).
- Speichern ist bei gehaltenem Gegenstand gesperrt: Diskmenü nur bei `0x1506 == 0` (`FRISE 0x0022a`, `0x00913`) (`known`; dass dies der einzige Speicherweg ist: `suspected`). Damit enthält ein Save keinen Cursorzustand (`known` unter dieser Voraussetzung).
- Rekrutierung `FRISE L_03543`: Slots `0..2` = Beute des Akteurs, Slots `3..11` = `0`; **Slot `12` wird nicht geschrieben** (`0x0364c..0x03690`). Da der Todespfad das Inventar nicht löscht, kann Slot `12` eines wiederverwendeten Party-Slots einen Altinhalt behalten (`known` für die fehlenden Writes; Spielwirkung `suspected`). Stapelzähler werden bei der Rekrutierung ebenfalls nicht sichtbar zurückgesetzt (`suspected`).
- Neues Spiel: `PARAM 0x007f1..0x0081f` setzt alle 5 × 13 Inventarwörter auf `0` (`known`).

---

## 5. Abnahmegrenzen

**Statisch `known`:**
- 13 Slots, Aufteilung `0..8` / `9..10` / `11..12`, Save-Formel `498 + 26c + 2k`, BE16, Leerwert `0`, Sperrmarker `−125`.
- Klickgeometrie von Porträt, Handpanel und Bogenraster einschließlich Umbelegung der rechten Spalten.
- Typbänder und Code+5-Speicherung der Slots `11..12`, Konstitutionsgrenzen Slot `11`, Rüstungsberechnung über `L_05268`.
- Zweihand-Codeliste und Sperrlogik.
- Stapelcodes, Zählerformel, Caps `5/20/10`, Einzel-/Ganzstapelaufnahme, Merge mit Rest.
- Lage der HP-/Klassen-Gates; fehlender Gate im Bogenraster.
- Persistenz aller genannten Felder; Transienz von Cursor, Cursor-Entität und Cursormenge.

**`suspected`:**
- Verhalten der obersten Pixelzeile (`row = 3`) im Bogenraster.
- Bedienbarkeit des Bogenrasters, wenn die angezeigte Figur bei offenem Bogen stirbt.
- Altinhalt in Slot `12` und Stapelzählern nach Wiederbelegung eines Party-Slots.
- Deutungen „Mischbehälter“ (Code `31`) und „Übergabe an Akteur“ (`dirb 0x20`).
- Diskmenü als einziger Speicherweg.
- Exakte Pixelkanten (inklusiv/exklusiv) der Klickbereiche.

**Nativ offen (wegen SAV-Schreibsperre nicht geprüft):**
- Sämtliche Klick-, Tausch-, Merge-, Cap-, Zweihand- und Ausrüstungsfälle im laufenden Spiel einschließlich Save/Reload.
- Tatsächliche Byte-Reihenfolge im Save (aus Writer und Interpreter abgeleitet, nicht an einer Datei gegengeprüft).
- Sichtbare Wirkung von Konstitutionsgrenzen und Rüstungsänderungen.

**Nicht Gegenstand:** Abgleich gegen einen Kit-Stand; Kit-Dateien wurden nicht verändert.
