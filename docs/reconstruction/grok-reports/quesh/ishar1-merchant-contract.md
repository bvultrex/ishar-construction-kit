# Ishar 1 — Händler- und Handelsvertrag (statisch)

Stand: 2026-12-29 (Europe/Berlin). Rein statisch. SAV-Schreibsperre: keine Ishar-1-Save-Datei geschrieben oder geändert, keine Save-schreibenden Läufe, Originale unverändert. Keine native Abnahme. Sortimente und Originalpreise werden nicht wiedergegeben; alle Preise, Goldstände und Mengen in den Testfällen sind synthetisch.

Evidenzstufen: **known** = im Listing gelesen; **suspected** = abgeleitet, nicht geschlossen; **unknown** = offen.

## 0. Skript und Quellen

| Datei | SHA-256-Präfix | Rolle |
|---|---|---|
| `MARCHAND.IO` | `77db63b52c23` | Händler: Auswahl, Kauf, Zahlung, Ablage, Sortiment (99,9 % decodiert) |
| `MAIN.IO` | `27c5834de005` | Gebäude-Dispatch, Laden von `MARCHAND.IO`, Save-Writer |
| `DEALER.IO` | `a35a764da4fc` | nur Figurendarstellung; kein Gold-, Inventar- oder Kaufzugriff |
| `FRISE.IO` | `3bd158963fda` | Goldtransfer und Goldverteilung zwischen Figuren (kein Verkauf) |

Grundlage: der frühere Ishar-1-Shop-/Tavernenvertrag samt Nachtrag 2026-11-14 (Stapelkauf), die Shop-Korrekturen im Ishar-1-Pickup-Prüfbericht, der Inventarvertrag, sowie die Verträge zu Transfer/Stapel und Item-Nutzung. Diese bestehenden Verträge wurden nicht geändert.

Save-Zuordnung (aus dem MAIN-Save-Writer abgeleitet, **known**):

| RAM | Save | Breite |
|---|---|---|
| Gold-Tausender `0x154e[c]` | `478 + 2c` | BE16 |
| Gold-Einheiten `0x3770[c]` | `3993 + 2c` | BE16 |
| Inventar `0x1568[c][k]` | `498 + 26c + 2k` | BE16 |
| Klasse `0x1664[c]` | `728 + c` | Byte |
| Stapelzähler `0x3e22 + 10c + j`, `j = Code + 66` | `4971 + 10c + j` | Byte |

Cursormenge `0x403a + (Code + 66)` und Cursor `0x1506` sind transient.

## 1. Einstieg und Gates

**Einstieg (known).** MAIN-Ereignis `17` (`0x00330`) speichert den Scanwert nach `0x425b` (`0x003b5`) und startet den Gebäudeablauf `L_03542`. Bei `0x425b == 2` (`0x0381c`) lädt MAIN `MARCHAND.IO`, sucht in der Ortstabelle `0x3fd6` (Zeilen `0..9`, Vergleich von Zone, X und Y) die Händlernummer und übergibt sie in `dirb 0x0c` der gestarteten Händler-Entität (`0x0389a`/`0x038a0`). `MARCHAND` wählt damit per `cswitch2` `0x008b0` einen von 9 Sortimenten (`0..8`).

- Trifft keine Tabellenzeile zu, bleibt `0x425c` unverändert und die zuletzt gesetzte Nummer wird übergeben. **suspected** (kein Treffer im normalen Spielablauf belegt).

**Eröffnungsabfrage (known).** `0x0008e`–`0x00172`: Auswahl `dirb 0x13`. Bestätigung (`1`) führt zum Sortiment; Abbruch (`-1`) oder die zweite Auswahl (`2`) führt zu `L_011e3` (Abschiedsmeldung, `0x1506 = 0`, `0x7b = 1`, Ende). Die Bestätigung verlangt Linksklick `0x007a == 1` und `0x1506 == 0`.

**Sortiment (known).** `L_0086c` leert die Tabelle `dirti 0x28` und belegt sie nach `dirb 0x0c`. Aufbau je Warenplatz `i = 0..8`: Feld `0` Code, Feld `1` Preis-Tausender, Feld `2` Preis-Einheiten, Feld `3` Bündelmenge (Vorbelegung `1`). Die Codes der Sortimente liegen in `-66..-25`. Anzeige bis zu 9 Plätze, Abbruch beim ersten Code `0`.

**Auswahl im Gitter (known).** Schleife `L_002c3`:
- Verlassen: `62 < y < 72`, `x > 287` setzt `dirb 0x13 = 9`; Bereich `74 < y < 101`, `277 < x < 299` setzt `-1`. Beides führt bei Linksklick zu `L_011e3` (`0x00441`).
- Ware: `y > 73`, `147 < x < 256`: `i = (x − 148) / 36`, `+6` bei `y < 116`, `+3` bei `116 ≤ y < 158`. Leerer Platz setzt `i = -7`.
- Übernahme erst bei Linksklick `0x0041b`, wenn `dirb 0x13 != -7`, Bogen-Flag `0x137f != 1` und `0x1506 == 0`. Dann `0x00468` Cursor-Entität, `0x00496` `0x1506 =` Code.

**Empfängerwahl (known).** `L_004a3`:
- Rechtsklick (`0x007a == 2`, `0x004aa`) oder `y > 60` (`0x004d3`): Abbruch über `L_005f6`, Cursor wird gelöscht, kein Save-Write.
- Sonst `c = x / 64` (`0x004e4`).
- **Leerer Platz:** Klasse `0x1664[c] == -1` (`0x004ef`) → still zurück zu `L_004a3`, 0 Writes.
- **Kein HP-Gate:** `MARCHAND.IO` liest `0x1542` nirgends. Eine tote Figur mit Klasse `!= -1` wird nicht abgelehnt. **known** (Abwesenheit).
- Es zählt nur die angeklickte Figur. Kein Party-Durchgang, kein Borgen von anderen Figuren.

## 2. Kaufen

### 2.1 Preis

**known.** Preis = `(Feld 1, Feld 2)` des gewählten Platzes, also Tausender und Einheiten. Keine Modifikatoren durch Klasse, Figur oder Menge. Die Bündelmenge ändert den Preis nicht. Der Kaufpfad schreibt `dirti 0x28` nicht zurück; der Bestand ist unbegrenzt.

### 2.2 Ablauf nach der Empfängerwahl

**known**, Reihenfolge:

1. **Goldprüfung `0x00500`:** Ablehnung, wenn Preis-Tausender `>` Gold-Tausender von `c`, oder beide Tausender gleich und Preis-Einheiten `>` Gold-Einheiten von `c`. Dann Meldung `-21` (`0x0053f`), 0 Writes, zurück zu `L_004a3`. Der Cursor bleibt auf der Ware.
2. **Bündelmenge `0x0056c`** (nur `-66..-57`): `0x403a[Code + 66] =` Feld `3`.
3. **`dirb 0x19 = 1`**, dann `L_006bf` (`0x00586`).
4. **`dirb 0x19 == 1`** (`0x0058a`): Meldung `-43` (`0x0059b`), keine Zahlung, zurück zu `L_004a3`.
5. **Sonst Zahlung `0x005b2`–`0x005ec`:** Preis nach `dirw 0x22`/`0x20`, Gold von `c` nach `dirw 0x1e`/`0x1c`, `L_0062f`, dann `0x005e2` Tausender und `0x005ec` Einheiten von `c`.
6. **`L_005f6`:** bei Stapelcode `0x403a = 0`, dann `0x1506 = 0`, Cursor-Entität gelöscht, zurück zum Gitter `L_002be`.

### 2.3 Zahlung und Borgen `L_0062f`

**known.**
- Gold-Tausender `>` Preis-Tausender (`0x00634`): Einheiten `-=` Preis-Einheiten, Tausender `-=` Preis-Tausender (`0x00640`/`0x00645`).
- Sonst bei gleichen Tausendern und Einheiten `≥` Preis-Einheiten (`0x00692`/`0x0069e`): dieselbe Subtraktion.
- Sonst setzt `L_0062f` nur `dirb 0x15 = 1`. Dieser Fall ist durch die Prüfung `0x00500` ausgeschlossen; der Aufrufer wertet `dirb 0x15` nicht aus.
- **Borgen** bei Einheiten `< 0` (`0x0064a`): Tausender `+=` Einheiten `div 1000`; Einheiten `= 1000 − |Einheiten mod 1000|`; ist das Ergebnis `1000`, wird es `0`, sonst Tausender `−= 1`. Dass die Division gegen 0 abschneidet, ist **suspected**.
- Ergebnis liegt in `0..999` Einheiten, sofern der Ausgangswert normiert war. Unnormierte Saves (`Einheiten ≥ 1000`) werden nicht normiert. **known** (keine Normierung im Code).

### 2.4 Ablage `L_006bf`

**known.** Das Item geht in einen Slot der gewählten Figur, nicht an den Cursor als Endzustand.

- **Stapel `-66..-57`:** zuerst Slots `0..10` (Rucksack und Hände) nach Slot `==` Code. Treffer: `L_007a1`, kein Slot-Write.
- **Sonst und ohne Treffer:** erster Slot `== 0` in `0..8`. Treffer: `0x0071b` Slot `=` Code, dann `L_007a1`.
- **Kein freier Slot:** `0x00740` `cret`, `dirb 0x19` bleibt `1` → `-43`, 0 Writes.

### 2.5 Stapelmenge und Caps `L_007a1`

**known.** Nicht-Stapel kehrt sofort zurück.

| Code | Cap `D` |
|---|---|
| `-57` | `5` |
| `-58` | `20` |
| `-66..-59` | `10` |

Bündelmenge `qty` aus Feld `3` (Vorbelegung `1`; konkrete Sortiments-Bündelmengen werden nicht wiedergegeben).

- `Zähler + qty ≤ D` (`0x007e8`): `0x0080a` Zähler `+= qty`, `0x403a = 0`.
- Sonst Teilfüllung: Rest `= D − Zähler` (`0x00836`), `0x403a −= Rest` (`0x0084c`), `0x0085a` Zähler `= D`.

**Erfolg `L_00741` (known):**
- Nicht-Stapel: `dirb 0x19 = 0`.
- Stapel: `dirb 0x19 = 0` nur, wenn `0x403a != qty`, also mindestens eine Einheit aufgenommen wurde.
- Danach Schleife `0..9` über `0x403a`: bei einem Wert `!= 0` sofortige Rückkehr. Das ändert `dirb 0x19` nicht.

Folgen:
- **Voller Stapel** (`Zähler = D`): nichts aufgenommen, `-43`, kein Goldabzug, kein Slot-Write. `0x0085a` schreibt `D` erneut, gleicher Wert.
- **Teilfüllung** (`1 ≤ aufgenommen < qty`): voller Bündelpreis wird bezahlt; der Rest in `0x403a` wird in `L_005f6` verworfen.
- **Randfall (suspected):** inkonsistenter Save, Zähler `≥ D` ohne Slot mit diesem Code. `0x0071b` schreibt den Slot, danach `-43` ohne Zahlung. Der Slot-Write bleibt bestehen.

### 2.6 Persistente Write-Reihenfolge beim Kauf

**known.**
1. `0x0071b`: Slot `498 + 26c + 2k`, nur bei neuem Slot.
2. `0x0080a` oder `0x0085a`: Stapelzähler `4971 + 10c + (Code + 66)`, nur Stapelcode.
3. `0x005e2`: Gold-Tausender `478 + 2c`.
4. `0x005ec`: Gold-Einheiten `3993 + 2c`.

## 3. Verkauf / Ankauf

**known: kein Verkaufspfad.**

- `MARCHAND.IO`: Die einzigen Schreibzugriffe auf Gold sind `0x005e2`/`0x005ec`, beide nach der Subtraktion `L_0062f`. Der einzige Inventar-Write ist `0x0071b` (Code in freien Slot). Kein Slot wird geleert. Die Auswahl verlangt `0x1506 == 0`, ein gehaltener Gegenstand kann also nicht abgegeben werden. Schaltflächen nur Bestätigung/Abbruch und Verlassen.
- Scan aller Ishar-1-Listings nach Schreibzielen `0x154e`/`0x3770`:
  - `MARCHAND`: Kaufabzug.
  - Tavernen- und Gebäudedienste (`ITAVERNE`, `INTMAIS`, `STAGE`): Zahlung mit Subtraktion bzw. Nullsetzen bei Unterdeckung, keine Gutschrift.
  - Speicherdialog (`SOS` und Sprachvarianten): Gebührenabzug.
  - `PARAM`: Startwerte.
  - `FRISE`: Nullsetzen beim Ausscheiden, Kopie von Startwerten, Goldtransfer zwischen Figuren, Verteilung auf die Gruppe, Gutschrift gehaltener Goldcodes. Keiner dieser Pfade nimmt einen Gegenstand gegen Gold an.
- `DEALER.IO` greift weder auf Gold noch auf Inventar zu.

## 4. Abgleich mit dem früheren Ishar-1-Shopvertrag

| Aussage dort | Befund | Stufe |
|---|---|---|
| Einstieg über MAIN-Tabelle, Nummer in `dirb 0x0c`, `cswitch2` `0x008b0`, 9 Sortimente | bestätigt; ergänzt: Scanwert `0x425b == 2` | known |
| Nur Gold der gewählten Figur, Klasse `!= -1` | bestätigt; ergänzt: kein HP-Gate | known |
| Zu wenig Gold → `-21`, nichts ändert sich | bestätigt | known |
| Stapel: vorhandener Stapel `0..10`, sonst freier Slot `0..8`; voll → `-43` | bestätigt | known |
| Zahlung mit Borgen `L_0062f` | bestätigt | known |
| Nachtrag: Zuwachs um `qty`, begrenzt auf `D`; Teilfüllung zum vollen Preis; voller Stapel ohne Abbuchung | bestätigt | known |
| Kein Verkauf | bestätigt, zusätzlich per Scan aller Listings | known |
| Bestand unbegrenzt | bestätigt (kein Write auf `dirti 0x28` im Kaufpfad) | known |
| Gitterkoordinaten, „1-px-Flip“ suspected | Klickformel gelesen (`0x0033e`–`0x00371`); ein Pixelversatz wurde nicht geprüft | suspected bleibt |

Keine inhaltliche Abweichung gefunden. Ergänzungen: kein HP-Gate, Verhalten bei fehlendem Tabellentreffer, Abbruch per Rechtsklick oder `y > 60` in der Empfängerwahl, Reihenfolge Slot → Zähler → Gold.

## 5. Unterschiede zu Ishar 2 (`MARCHAND.IO`)

| Punkt | Ishar 1 | Ishar 2 |
|---|---|---|
| Sortimente | 9 (`0..8`), bis zu 9 Plätze | 17 Selektoren (`1..17`), bis zu 6 Plätze |
| Stapelcodes | `-66..-57` | `-59..-49` |
| Caps | `5` / `20` / `10` | `20` / `10` |
| Gold, Inventar, Stapel im Save | `478 + 2c`, `3993 + 2c`, `498 + 26c + 2k`, `4971 + 10c + j` | `1006 + 2c`, `1026 + 2c`, `1036 + 30c + 2s`, `7629 + 20c + j` |
| Einzelzahler, kein HP-Gate, Klasse `-1` still | gleich | gleich |
| Teilfüllung zum vollen Preis, Rest verworfen | gleich | gleich |
| Verkauf | keiner | keiner |

## 6. Kit-Abgleich `d4fa015`

**known**, nur `git show`. Keine native Abnahme.

- `src/lib/ishar/original-commerce.ts`: Ishar-2-Offsets (`1006`, `1026`, `1036`, Stride `30`, Stapel `7629`, Stride `20`), Stapel `-59..-49`, Caps `20`/`10`, und `objectCode < -89` wird abgelehnt. Für Ishar 1 nicht verwendbar: Ishar-1-Sortimente enthalten Codes bis `-66`, und `-57` hat Cap `5`.
- `src/lib/ishar/original-merchants.ts`: erwartet den Ishar-2-Dispatch `0x00884` mit 17 Selektoren und 6 Plätzen. Ishar 1 hat `0x008b0`, 9 Sortimente, bis zu 9 Plätze.
- `src/lib/ishar/original-shop-entry.ts`: Scanbereiche eines anderen Profils, nicht die Ishar-1-Tabelle `0x3fd6`.
- `src/lib/ishar/ishar1-save-layout.ts`: leitet nur das Ishar-1-Save-Layout ab, ohne Kauflogik.
- Eine Ishar-1-Händlerabbildung ist nicht vorhanden. Der Scope-Vermerk „Kaufen, kein Verkaufen“ passt zum Befund in §3.

## 7. Synthetische Testfälle

Figur `c` mit Klasse `!= -1`, sofern nicht anders gesagt. Ware als `(Code, [Preis-Tausender, Preis-Einheiten], qty)`. Gold als `(Tausender, Einheiten)`.

| Fall | Start | Aktion | Erwartung |
|---|---|---|---|
| M1 Nicht-Stapel mit Borgen | Gold `(2, 100)`, Slot `0` belegt, Slot `1 = 0` | Ware `(-30, [1, 800], 1)`, Porträt `c` | Slot `1 = -30`; Gold `(0, 300)`; andere Figuren unverändert |
| M2 Einzelzahler | `c` Gold `(0, 299)`, andere Figur reich | Ware `(-30, [0, 300], 1)` | `-21`; alle Save-Bytes unverändert |
| M3 Leerer Platz | Klasse `= -1` | Porträt | still, 0 Writes, Ware bleibt am Cursor |
| M4 Tote Figur | HP `0`, Klasse `!= -1`, Gold reicht, Slot frei | Porträt | Kauf wird ausgeführt (kein HP-Gate) |
| M5 Stapel neu | kein `-60` in `0..10`, Slot `0 = 0`, Zähler `0`, Gold `(0, 500)` | Ware `(-60, [0, 300], 1)` | Slot `0 = -60`; Zähler `1`; Gold `(0, 200)` |
| M6 `-58` neu | kein `-58`, Slot frei, Zähler `0` | Ware `(-58, [0, 250], 20)` | Slot `= -58`; Zähler `20`; Gold − `(0, 250)` |
| M7 Teilfüllung | `-57` in Slot `9`, Zähler `3`, Gold `(1, 0)` | Ware `(-57, [0, 400], 5)` | Zähler `5`; kein Slot-Write; Gold `(0, 600)`; voller Preis |
| M8 Voller Stapel | `-57` vorhanden, Zähler `5`, Gold reicht | Ware `-57` | `-43`; Gold, Slot, Zähler unverändert |
| M9 Voller Rucksack | `0..8` belegt, Code nicht in `0..10` | beliebige Ware, Gold reicht | `-43`; 0 Save-Writes |
| M10 Abbruch | Ware am Cursor | Rechtsklick oder `y > 60` | Cursor gelöscht; 0 Save-Writes |
| M11 Goldprüfung vor Stapelprüfung | `-57` voll, Gold zu klein | Ware `-57` | `-21`, nicht `-43`; 0 Writes |
| M12 Exakt passend | Gold `(1, 200)` | Ware `(-30, [1, 200], 1)` | Gold `(0, 0)` |

## 8. Abnahmegrenzen

- Nur Listings und Save-Writer. Keine native Prüfung, keine Save-Änderung, keine Kit-Abnahme.
- Keine Originalpreise, Sortimente oder Texte.
- Offen: fehlender Tabellentreffer in `0x3fd6` (suspected), Divisionsrichtung beim Borgen (suspected), Pixelversatz der Gitterkoordinaten (suspected).
