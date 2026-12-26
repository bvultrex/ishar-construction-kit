# Ishar 2 – Statischer Vertrag: Party-Bewegungsschritt, Uhr, Hunger und Passiv-Regeneration (gegen Kit `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `MAIN.IO` (`bfab5e917593`), `GERDEP.IO` (`58d2c57ff3eb`) und `FRISE.IO` (`27117c124caf`), Save-Abbildung über `IO.IO` (`0df1f34cf251`), gegen Kit-Tip `f2a77b9`. Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Alle Beispiel- und Zustandswerte sind rein synthetisch. Keine Original-SAV-Werte, keine Originaltexte, keine Originalnamen.

---

## 1. Positions- und Orientierungsfelder (`known`)

`IO.IO` serialisiert die vier Kamerabytes als Byte-Skalare in 2-Byte-BE16-Slots. Das Nutzbyte liegt jeweils im zweiten Byte des Slots.

| Feld | MAIN | Save-Slot | Nutzbyte | Breite |
|---|---|---|---|---|
| `row` | `0x2ab4` | `2..3` | **`Save 3`** | 1 B |
| `col` | `0x2ab5` | `4..5` | **`Save 5`** | 1 B |
| `facing` | `0x2ab6` | `6..7` | **`Save 7`**, Werte `1..4` | 1 B |
| `map` | `0x2d18` | `8..9` | **`Save 9`** | 1 B |
| Szene | `0x4ef2` | `18..19` | **`Save 19`** | 1 B |

Blickrichtung der Vorwärtszelle (`known`, aus den Schrittzweigen):

| `facing` | vorwärts | rückwärts |
|---|---|---|
| `1` | `col − 1` | `col + 1` |
| `2` | `row + 1` | `row − 1` |
| `3` | `col + 1` | `col − 1` |
| `4` | `row − 1` | `row + 1` |

Grenzen vor der Kollisionsprüfung (`known`): `col` nur in `0..59`, `row` nur in `0..323`. Liegt die Kandidatenzelle außerhalb, wird der Zweig übersprungen: keine Positionsänderung, kein `L_013af`.

Hilfsbytes nach einem erfolgreichen Zellwechsel (`known`):

| MAIN | Save-Nutzbyte | Schreibwert |
|---|---|---|
| `0x5077` (nach `row`-Wechsel) | `Save 67` | `0` |
| `0x50a4` (nach `col`-Wechsel) | `Save 69` | `0` |

Kandidatenzelle liegt in `MAIN 0x4d18` / `0x4d19` und ist nicht gespeichert (`known`).

---

## 2. Befehlseingang und Schritt-Reihenfolge

### 2.1 Quellen (`known`)

`GERDEP.IO` liest zwei Befehlskanäle und setzt den lokalen Befehl `dirb(0x11)`:

| Kanal | Rohwert | `dirb(0x11)` | Bedeutung |
|---|---|---|---|
| `MAIN 0x4f10` | `7` | `1` | vorwärts |
| `MAIN 0x4f10` | `10` | `2` | rückwärts |
| `MAIN 0x4f10` | `9` | `4` | links drehen |
| `MAIN 0x4f10` | `6` | `5` | seitwärts links |
| `MAIN 0x4f10` | `11` | `8` | rechts drehen |
| `MAIN 0x4f10` | `8` | `9` | seitwärts rechts |
| `MAIN 0x4f12` | `8` | `1` | vorwärts |
| `MAIN 0x4f12` | `2` | `2` | rückwärts |
| `MAIN 0x4f12` | `3` | `4` | links drehen |
| `MAIN 0x4f12` | `5` | `5` | seitwärts links |
| `MAIN 0x4f12` | `4` | `8` | rechts drehen |
| `MAIN 0x4f12` | `6` | `9` | seitwärts rechts |

Danach wird der jeweilige Kanal auf `0` gesetzt. Die Zuordnung „links/rechts“ folgt der Drehrichtung, nicht einer Beschriftung.

### 2.2 Vorab-Gate `L_0055e` (`0x00572`, `known`)

`L_0055e` kehrt sofort zurück, wenn mindestens eine Bedingung gilt:

- Charakterblatt offen: `MAIN 0x2ab7 == 1`
- Cursor belegt: `MAIN 0x2d16 != 0`
- Sondermodus: `MAIN 0x4aa0 == 1`
- `MAIN 0x4fd0 == 1`
- `MAIN 0x4fcf == 1`

Dann gibt es **keine** Positions- und **keine** Orientierungsänderung und **kein** `L_013af`. Der lokale Befehl bleibt gesetzt, deshalb zählt ein so abgewiesener Translationsbefehl trotzdem für den Hunger-Zähler (siehe Abschnitt 5).

### 2.3 Drehen (`known`)

Drehen ruft `L_00b72` nicht auf.

- Befehl `4` (links): `1→4`, `4→3`, `3→2`, `2→1`, dann `L_013af`.
- Befehl `8` (rechts): `1→2`, `2→3`, `3→4`, `4→1`, dann `L_013af`.

Ein Drehen schreibt `facing` (`Save 7`) und führt die Nachschritt-Writes von `L_013af` aus, auch ohne Zellwechsel. Drehen erhöht den Hunger-Zähler nicht.

### 2.4 Translation (`known`)

Für Vorwärts, Rückwärts und beide Seitwärtsschritte:

1. Grenzprüfung der Zielachse.
2. Kandidatenzelle setzen und beide Kartenebenen lesen: Ebene A `MAIN 0x0080`, Ebene B `MAIN 0x159c`, jeweils für Kandidat und aktuelle Zelle.
3. `L_00b72` setzt zuerst `dirb(0x16) = 1` und kann es auf `0` setzen.
4. Nur wenn `dirb(0x16) == 1`: Positionsbyte ±1, Hilfsbyte `Save 67` bzw. `Save 69` auf `0`, dann `L_013af`.
5. Ist `dirb(0x16) == 0`: keine Positionsänderung, kein `L_013af`.

Seitwärts links (Befehl `5`):

| `facing` | Ziel |
|---|---|
| `1` | `row − 1` |
| `2` | `col − 1` |
| `3` | `row + 1` |
| `4` | `col + 1` |

Seitwärts rechts (Befehl `9`):

| `facing` | Ziel |
|---|---|
| `1` | `row + 1` |
| `2` | `col + 1` |
| `3` | `row − 1` |
| `4` | `col − 1` |

---

## 3. Kollisions- und Übergangsgates in `L_00b72` (`known`, soweit gelesen)

Reihenfolge innerhalb von `L_00b72`:

1. **Beweglichkeit (`0x00b7c`).** Gesucht wird ein Slot mit `ID != -1` (`MAIN 0x2fa2`, `Save 1476+c`), `HP > 0` (`Save 996+2c`) und Timer `MAIN 0x2e26 == 0` (`Save 1186+2c`). Gibt es keinen solchen Slot, wird `dirb(0x16) = 0` und die Routine kehrt zurück. Das ist die Schlaf-/Handlungsunfähigkeits-Sperre über `Save 1186+2c`.
2. **Kartenschutz (`0x00bbe`).** Wenn `map == 4` und die Kandidaten-Ebene B `> 87`: existiert ein Slot mit `HP > 0` und `MAIN 0x4c7e == 0` (`Save 7734+c`), wird ein Meldungsskript erzeugt, `dirb(0x16) = 0`, Rückkehr. Nur wenn jedes lebende Mitglied das Schutzbyte gesetzt hat, geht die Prüfung weiter.
3. **Entitäten auf Karte `1` (`0x00c14`).** Slots ab Index `50`: gleiche Szene, Typ `< 0` oder `== 99`, und Entitätsposition gleich der **Kandidatenzelle** → blockiert.
4. **Gerichtete Entitäten auf Karte `!= 1` (`0x00c8b`).** Slots ab Index `50`: gleiche Szene, Entitäts-HP-Feld `!= 0`, Entität steht auf der **aktuellen** Zelle, Typ `< 0` oder `== 99`. Dann blockiert die Orientierung `MAIN 0x35ce` abhängig von `facing` und Befehl:

| Orientierung | blockierende Kombinationen (`facing`, Befehl) |
|---|---|
| `1` | `(4,9)`, `(1,1)`, `(3,2)`, `(2,5)` |
| `2` | `(4,2)`, `(1,9)`, `(3,5)`, `(2,1)` |
| `3` | `(4,5)`, `(1,2)`, `(3,1)`, `(2,9)` |
| `4` | `(4,1)`, `(1,5)`, `(3,9)`, `(2,2)` |

5. **Kandidat Ebene A (`0x00e54`).** Werte `-21, -20, -19, -18, -5`: bei Befehl `1` und `map ∈ {1,2,3,7}` wird eine Meldung gesendet und blockiert; sonst wird ohne diese Meldung blockiert. Wert `0` auf `map == 4` ruft `L_012ce` auf und setzt die lokale Ebene A auf `-1`, sodass der spätere Negativtest blockiert. `L_012ce` kann dabei HP lebender Mitglieder auf `0` setzen (siehe unten).
6. **Kandidat Ebene B (`0x00ed5`).** `-126` sendet eine Meldung und blockiert nicht allein dadurch. `-125` blockiert; bei Befehl `1` zusätzlich mit Meldung.
7. **Negative Kandidat-Ebene A (`0x00f14`).** `dirb(0x12) < 0` → blockiert. Das erfasst Wände und den Sonderfall aus Punkt 5. Eine eigene Wasser-Kennung ist in diesem Pfad nicht getrennt ausgewiesen (`unknown`, ob Wasser genau über negative Ebene A läuft).
8. **Türkanten, nur `map > 4` (`0x00f26`).** Richtungsabhängige Codes der **aktuellen** Ebene A rufen `L_0129b` mit der aktuellen Ebene B auf. Danach, falls noch erlaubt, dieselben Codes der **Kandidat**-Ebene A mit der Kandidaten-Ebene B (`0x010ed`).
9. **`L_0129b`.** Wenn `MAIN 0x4ef3 == 1`, keine Türsperre. Wenn der übergebene Index `> 60` und `MAIN 0x4aa4[Index−60] == 0` (`Save 7381 + (Index−60)`), wird blockiert. Geschlossene Tür heißt also Tabellenwert `0`.

`L_012ce` (`map == 4`, Kandidat Ebene A `== 0`, `known`): Zählt lebende Mitglieder, deren Ausrüstungsplatz 13 den Code `-40` trägt. Sind es mehr als eines, setzt es das erste lebende Mitglied ohne diesen Code auf `HP = 0`. Sonst wählt es wiederholt einen Zufallsslot `0..4`, bis ein lebendes Mitglied getroffen ist, und setzt dessen `HP = 0`. Der Schritt selbst bleibt blockiert.

**Lähmung (`known` als Anzeige, nicht als Schritt-Gate):** `GERDEP 0x0026c` setzt ein lokales Flag, wenn kein belegter lebender Slot `MAIN 0x2e86 == 0` (`Save 1256+2c`) hat. Dieses Flag steuert nur eine Bildschirmüberlagerung. In `L_0055e` und `L_00b72` wird `0x2e86` nicht gelesen.

**Überladung (`known` für den gelesenen Pfad):** In `L_0055e` und `L_00b72` wird kein Überladungsfeld gelesen.

### 3.1 Blockierter Schritt und Uhr (`known`)

Ein blockierter Translationsversuch schreibt weder Position noch `L_013af`. Die Uhr wird nicht im Bewegungsskript fortgeschrieben (Abschnitt 4). Ein blockierter Versuch der Befehle `1, 2, 5, 9` erhöht aber den Hunger-Zähler, weil `dirb(0x11)` bis `0x0019d` stehen bleibt. Die Uhr läuft davon unabhängig weiter, solange ihr eigener Block ausgeführt wird und das Charakterblatt geschlossen ist.

---

## 4. Uhr (`known`)

| Feld | MAIN | Save | Breite |
|---|---|---|---|
| Stunde | `0x4fc6` | `44..45`, BE16 | Wort |
| Tag | `0x4fc8` | `46..47`, BE16 | Wort |
| Tick | `0x4fca` | `48..49`, BE16 | Wort |
| Schwelle | `0x4fcc` | nicht gespeichert | Wort |
| Uhrfreigabe | `0x51c6` | nicht gespeichert | Byte |
| Tagesphase | `0x519f` | `Save 90` | Byte |

Der Uhrblock liegt bei `MAIN 0x03f95`. Im Modul steht ein Verweis auf diese Adresse; dass er periodisch pro Frame aufgerufen wird, ist `suspected`. Die Schreibregeln selbst sind `known`:

1. Nur wenn `0x51c6 != 0`.
2. Wenn `MAIN 0x2ab7 == 0` (Blatt geschlossen): Tick `+= 1`. Bei offenem Blatt kein Inkrement, der Überlauf wird trotzdem geprüft.
3. Wenn Tick `>=` Schwelle `0x4fcc`: Stunde `+= 1`, Tick `= 0`.
4. Wenn Stunde `>= 24`: Tag `+= 1`, Stunde `-= 24`.
5. Tagesphase: Stunde in `[8, 20)` → `1`; Stunde `< 6` oder `>= 22` → `3`; sonst `2`.

Die Schwelle wird je nach Laufzeitmodell auf `600` oder `1000` gesetzt. Ein Bewegungsschritt schreibt Stunde, Tag und Tick nicht.

`GERDEP 0x0048a` reagiert nur, wenn sich die Stunde gegenüber dem lokalen Merker geändert hat: Tür `28` öffnet bei Stunde `1` und schließt bei Stunde `4`; danach wird der Merker auf die aktuelle Stunde gesetzt. Das ist eine Folge des Stundenwechsels, kein Schritt-Tick.

---

## 5. Hunger (`known`)

Nach der Befehlsbehandlung, `GERDEP 0x0019d`:

- Nur Befehle `1, 2, 5, 9` erhöhen den lokalen Zähler `dirb(0x1d)`.
- Drehungen und der Leerlauf erhöhen ihn nicht.
- Bei `dirb(0x1d) == 5` wird `dirb(0x1d) = 0` und `dirb(0x1e) += 1`.
- Dann für jeden Slot `0..4` mit Klasse `!= -1` (`Save 1276+c`): wenn `dirb(0x1e) % Attribut == 0`, wobei das Attribut `MAIN 0x2ec6` = `Save 1301+c` ist:
  - `Food > 0` (`MAIN 0x2ef6`, `Save 1326+c`): `Food -= 1`
  - sonst, wenn `HP > 0`: `HP -= 1` (Verhungern)
- Wenn `dirb(0x1e) >= 30`: `dirb(0x1e) = 0`.
- Danach `dirb(0x11) = 0`.

Die beiden Zähler sind lokale Skriptvariablen, keine Save-Felder. Ihr Startwert nach dem Laden ist `suspected` `0`.

Das Attribut `Save 1301+c` ist im Kit als Konstitution beschriftet (`probable` dort). Dass ein Wert `0` die Modulo-Operation definiert ausführt, ist `unknown`.

Verhungern senkt HP nur, solange `HP > 0`, also höchstens bis `0`, nicht darunter. Der Tod wird nicht im Hungerpfad ausgetragen (Abschnitt 7).

---

## 6. Energie, HP-Regeneration, Gift und Zustandstimer

### 6.1 Energie / MP (`known` für den Bewegungspfad)

`MAIN 0x2eee` = `Save 1321+c`. Im Bewegungsschritt, im Uhrblock und im FRISE-Gift-/Positionspfad wird MP weder erhöht noch gesenkt. Eine passive MP-Regeneration pro Schritt oder pro Uhr-Tick gibt es dort nicht.

Gefundene MP-Änderungen liegen außerhalb dieses Vertrags: ein Sonderskript erhöht alle 10 eigenen Schleifen bei lebenden Mitgliedern MP um `1`, solange MP `< 100`, und parallel HP und Nahrung unter derselben Schranke. Das ist keine allgemeine Schrittregel (`known` als Sonderpfad, `suspected` als nicht an Bewegung gekoppelt).

### 6.2 Passive HP-Regeneration (`known` für den Bewegungspfad)

Im regulären Schritt und im FRISE-Hauptdurchlauf gibt es keine HP-Erhöhung. Ein ortsgebundenes Sonderskript erhöht bei geschlossenem Blatt die HP lebender Mitglieder um `1` und deckelt auf MaxHP (`Save 1016+2c`). Das ist keine Schritt- oder Uhrenregel.

Abhängigkeit einer allgemeinen Passiv-Regeneration von Nahrung oder Stunde: im Bewegungspfad nicht vorhanden (`known`). Ob ein anderer, hier nicht gelesener Pfad regeneriert, bleibt `unknown`.

### 6.3 Gift / PendingDmg (`known`)

`MAIN 0x2e92` = `Save 1266+2c`, BE16.

`FRISE 0x00a02`: Wenn der lokale Zähler `0` ist, dann für jeden Slot `0..4` mit `ID != -1` und `PendingDmg != 0`:

1. `HP -= PendingDmg`
2. Wenn danach `HP < 0`: `HP = 0` und `PendingDmg = 0`
3. Wenn `HP >= 0` bleibt, wird `PendingDmg` **nicht** gelöscht und **nicht** dekrementiert. Der Wert wirkt beim nächsten fälligen Durchlauf erneut.

Danach wird der lokale Zähler auf `250` gesetzt. Ist er nicht `0`, wird er um `1` vermindert und kein Giftschaden angewendet.

Das Icon `99` in `Save 7579+10c+j` wird in diesem Tick nicht entfernt. Entfernt wird es über Nachricht `33` an `FRISE`, die `L_06f4d` aufruft. Die Heilung, die Gift löscht, sendet genau diese Nachricht mit Icon `99` (`known` für den Heilpfad). Ob der Tod das Icon über die Slot-Löschung entfernt: Stufe 1 löscht alle 10 Icon-Slots des Charakters (`known`).

### 6.4 Zustandstimer (`known` innerhalb des Blocks)

Am Ende von `FRISE` liegt ein Block ab `0x0717f`. Erhöht einen lokalen Zähler und führt erst bei `>= 10` die Dekremente aus, dann setzt er den Zähler auf `0`. Pro fälligem Durchlauf, für Slots `0..4`, wird ein Timer nur vermindert, wenn er ungleich `0` ist; erreicht er `0`, wird das zugehörige Icon entfernt:

| Timer | MAIN | Save | Iconcode beim Ablauf |
|---|---|---|---|
| | `0x2e56` | `1216+2c` | `2` |
| Schlaf/Handlungsunfähigkeit | `0x2e26` | `1186+2c` | `26` |
| Lähmung | `0x2e86` | `1256+2c` | `23` |
| | `0x2e62` | `1226+2c` | `98` |
| | `0x2e7a` | `1246+2c` | `3` |
| | `0x2faa` | `1481+2c` | `8` |

Die Timer sind nicht an den Bewegungsschritt gekoppelt. Wie oft der Block selbst angesprungen wird, ist `suspected` periodisch und `unknown` in Frames pro Schritt.

---

## 7. Stufe-2-Tod (`known`)

`FRISE 0x00a81` ruft `L_00ae1` → `L_00ae6` auf, wenn

`row !=` gemerkte Zeile **oder** `col !=` gemerkte Spalte **oder** `MAIN 0x4aa0 == 1`.

Der Auslöser ist also eine **seit der letzten Prüfung geänderte Parteiposition**, oder der Sondermodus. Es ist kein Uhr-, Stunden- oder reiner Schleifen-Tick. Ein Drehen ändert `row`/`col` nicht und löst Stufe 2 allein nicht aus. Ein blockierter Schritt ändert die Position nicht und löst Stufe 2 nicht aus.

`L_00ae6` läuft Slots `0..4`. Wenn `HP <= 0` und Klasse `!= -1`, ruft es `L_00c12`. Danach werden die gemerkte Zeile und Spalte auf die aktuelle Position gesetzt.

Schreibreihenfolge in `L_00c12`:

1. `HP = 0` (`Save 996+2c`)
2. `ID = -1` (`Save 1476+c`)
3. Klasse `= -1` (`Save 1276+c`)
4. Gold-Tausender `= 0` (`Save 1006+2c`)
5. Gold-Einer `= 0` (`Save 1026+2c`)
6. `L_05f26`: Schutzbyte, Gift, Timer, Icons und weitere Slotfelder

Stufe 1 (`L_05e20`) läuft in jedem FRISE-Durchlauf nach der Positionsprüfung. Wenn sich HP gegenüber dem gemerkten HP geändert hat und `HP <= 0` sowie Klasse `!= -1`, ruft sie `L_05f26` auf, setzt aber weder ID noch Klasse auf `-1`. Verhungern oder Gift auf `HP = 0` wird deshalb zuerst von Stufe 1 bereinigt; die Stufe-2-Entfernung des Slots wartet auf die nächste Positionsänderung oder den Sondermodus.

---

## 8. Save-Write-Reihenfolge eines Bewegungsschritts

### 8.1 Erfolgreicher Translationsschritt (`known`)

1. Kollision entscheidet `dirb(0x16)`.
2. Positionsbyte: `Save 5` bei `col`-Wechsel oder `Save 3` bei `row`-Wechsel.
3. Hilfsbyte `Save 69 = 0` bzw. `Save 67 = 0`.
4. `L_013af`: `Save 7576`, `Save 7577`, `Save 7578` = `0`; Türen `5`, `9` und `17` in `Save 7381+n` = `0`; danach zellabhängige Ereignis- und Türwrites.
5. Später im selben GERDEP-Durchlauf kann der Hungerpfad `Save 1326+c` oder `Save 996+2c` ändern, aber nur beim fünften Translationsbefehl und nur wenn der Attribut-Teiler passt.
6. Stunde, Tag und Tick werden dabei nicht geschrieben.

### 8.2 Drehen (`known`)

1. `Save 7` = neue Blickrichtung.
2. `L_013af` wie oben.
3. Kein Hunger-Zähler.

### 8.3 Blockierter Translationsversuch (`known`)

Keine Positions-, Hilfsbyte- oder `L_013af`-Writes. Hunger-Zähler kann trotzdem steigen. Uhr nur über ihren eigenen Block.

---

## 9. Abgleich gegen Kit `f2a77b9`

| Bereich | Kit | Bewertung |
|---|---|---|
| Position lesen | `save-actors.ts` liest `row = bytes[3]`, `col = bytes[5]`, `facing = bytes[7]`, `map = bytes[9]`, Szene `bytes[19]` | **vorhanden, passend** (`known`) |
| Schritt / Kollision | `cont-grid.ts` `canStep`: negative Ebene A blockiert, `map == 4` und Ebene A `== 0` blockiert, Ereigniszellen, Ebene B `-125` nur vorwärts, Türkanten nur `map > 4` | **teilweise vorhanden** (`known`) |
| Rückwärts | `playtest.tsx` bewegt rückwärts in die Gegenrichtung | **vorhanden** (`known`) |
| Seitwärtsschritt | keine eigene Seitwärtssteuerung gefunden | **fehlt** (`known`) |
| Drehen | ändert nur den UI-Blick, schreibt `Save 7` nicht und ruft `afterStep` nicht auf | **weicht ab** (`known`) |
| Schlaf-Gate `Save 1186+2c` | nicht in `canStep` | **fehlt** (`known`) |
| Kartenschutz `Save 7734+c` | nicht in `canStep` | **fehlt** (`known`) |
| Gerichtete Entitätssperren | nicht modelliert | **fehlt** (`known`) |
| Nachschritt | `afterStep` schließt Türen `5`, `9`, `17` und behandelt Druckplatten | **teilweise vorhanden**; die drei Bytes `Save 7576..7578` werden dort nicht genannt (`known`) |
| Uhr | `hourTick` setzt Tür `28` bei Stunde `1`/`4`, wird aber von `playtest.tsx` nicht aufgerufen. Kein Tick-/Stunden-/Tagesfortschritt | **Regel teilweise vorhanden, Laufzeit fehlt** (`known`) |
| Hunger / Verhungern | Nahrung `1326` wird gelesen und in der Taverne erhöht; kein Abzug alle 5 Translationsbefehle, kein Verhungern | **fehlt** (`known`) |
| MP / Passiv-Regeneration | keine Schritt- oder Uhren-Regeneration im Kit; das entspricht dem Original-Bewegungspfad | **kein Widerspruch im Schrittpfad** (`suspected`) |
| Gift-Tick | kein 250-Zähler, kein wiederholter Abzug von `Save 1266+2c` | **fehlt** (`known`) |
| Stufe-2-Tod bei Positionswechsel | nicht gefunden | **fehlt** (`known`) |
| `save-codec.ts` / `ishar2-save-layout.ts` | Layout und Patch-Helfer, keine Bewegungs-, Hunger- oder Uhrlaufzeit | **nur Abbildung** (`known`) |

---

## 10. Synthetische Testfälle

Alle Werte sind frei gewählt.

| ID | Ausgang | Aktion | Erwartung Original |
|---|---|---|---|
| **T1** | `row=10`, `col=10`, `facing=1`, `map=2`, Zielzelle frei, ein lebendes Mitglied mit `Save 1186=0` | vorwärts | `Save 5: 10 → 9`, `Save 69 = 0`, danach `L_013af` (`Save 7576..7578 = 0`, Türen `5/9/17 = 0`). Uhr unverändert durch den Schritt. |
| **T2** | wie T1, aber Kandidat Ebene A `< 0` | vorwärts | Position unverändert, kein `L_013af`. Hunger-Zähler der Translation `+1`. |
| **T3** | `facing=2`, alle lebenden belegten Mitglieder `Save 1186+2c != 0` | vorwärts | blockiert durch das Beweglichkeits-Gate. `Save 3` unverändert. |
| **T4** | `map=4`, Kandidat Ebene B `= 90`, ein lebendes Mitglied `Save 7734+c = 0` | vorwärts | blockiert. Position unverändert. |
| **T5** | fünf Translationsbefehle, Zähler vorher `0`, ein Mitglied Klasse `!= -1`, `Save 1301+c = 1`, `Save 1326+c = 4` | der fünfte Translationsbefehl, auch wenn er blockiert | `dirb(0x1e)` wird `1`, `Save 1326+c: 4 → 3`. Bei `Save 1326+c = 0` und `HP = 3`: `HP: 3 → 2`. |
| **T6** | Mitglied `HP = 4`, `PendingDmg = 2`, `ID != -1`; Position unverändert seit letzter Prüfung; Giftzähler `0` | ein FRISE-Durchlauf ohne Positionswechsel | `HP: 4 → 2`, `PendingDmg` bleibt `2`. Stufe 2 läuft nicht. Nach Positionswechsel und falls HP inzwischen `<= 0` und Klasse `!= -1`: `L_00c12` in der Reihenfolge HP `0`, ID `-1`, Klasse `-1`, Gold `0/0`, dann `L_05f26`. |

---

## 11. Offene Punkte

- Reale Zeitbasis eines Uhr-Ticks in Sekunden: `unknown`.
- Ob negative Nahrung vorkommen kann: `unknown`; der Code behandelt `Food > 0` und sonst den Verhungern-Zweig.
- Modulo bei `Save 1301+c == 0`: `unknown`.
- Aufrufhäufigkeit des FRISE-Timerblocks: `unknown`.
- Ob Wasser eine eigene Kennung neben negativer Ebene A hat: `unknown`.
