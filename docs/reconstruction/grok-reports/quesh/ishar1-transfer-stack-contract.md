# Ishar 1 — Porträt-Transfer und Stapel-Merge (statischer Vertrag)

Rein statisch. SAV-Schreibsperre: keine Ishar-1-Save-Datei geschrieben, keine Save-schreibenden Läufe, Originale unverändert. Keine native Abnahme.

Quelle: `FRISE.IO`, SHA-256-Präfix `3bd158963fda`. Der Bereich `0x03fec`–`0x040eb` fehlt im Standard-Listing und wurde mit erhöhtem Ausdruckslimit nachdecodiert.

Kit-Stand: `d4fa015`.

## 1. Porträt-Drop

**known.**

### 1.1 Vorrang des Goldpfads

Linksklick `0x00270`. Zuerst `0x0027d`: `y < 75` und Cursor `== 20` oder `40 < Cursor < 72`. Dieser Pfad endet bei `0x00305` mit Sprung nach `0x00865`, auch wenn das HP-/Klassen-Gate `0x002d8` scheitert. Er hat Vorrang vor der Rucksack-Ablage und legt den Gegenstand nicht in einen Slot.

Die Rucksack-Ablage beginnt erst bei `L_00309` / `L_004a7`, und nur wenn der Goldpfad nicht gegriffen hat.

### 1.2 Rucksack-Ablage `L_04fc7`

`0x004a7`: `y < 62`, Figur `c = x / 64` in `dirb(0x11)`.

Gate `0x004bf`: HP `0x1542[c] > 0` und Klasse `0x1664[c] != -1`. Sonst 0 Writes.

`0x004d9`: Cursor `< -19` oder `> 0`, und Handpanel von `c` nicht offen (`dirtc 0x1a[c] != 1`). Dann `0x004f9` → `L_04fc7`.

Cursor in `-19..-1` erfüllt das nicht. Bei leerem Cursor und geschlossenem Handpanel öffnet `0x00501` das Handpanel, ohne Transfer.

Eigene und andere Figur nutzen denselben Ablauf. Nur die Neuzeichnung `0x05042` prüft, ob der offene Bogen zur Zielfigur gehört.

### 1.3 Suchreihenfolge

1. Nur wenn der Cursor ein Stapel `-66..-57` ist: Slots `s = 0..10` (Rucksack und beide Hände) nach Slot `==` Cursor. Treffer: `L_049e0` Merge, kein neuer Slot.
2. Sonst, und für Nicht-Stapel: Slots `s = 0..8` nach dem ersten Slot `== 0`. Treffer: `0x05030` schreibt den Cursor in den Slot, danach `L_049e0` (bei Nicht-Stapel sofort Rückkehr).
3. Kein freier Slot in `0..8`: `0x05072` `cret`, 0 Writes, Cursor bleibt.

Hände `9..10` werden nur beim Stapel-Merge durchsucht, nicht als neuer Ablageplatz.

Abschluss `L_05073`: Cursor wird nur geleert, wenn alle `0x403a[0..9] == 0`. Sonst bleibt der Rest am Cursor.

### 1.4 Code `31` und Save `10/12`

`L_04fc7` schreibt `0x3e54` / `0x3e56` nicht. Code `31` am Cursor ist positiv und landet im ersten freien Rucksack-Slot `0..8`. Die globalen Akkumulatoren Save `10`/`12` bleiben unverändert und wandern nicht mit der Figur. **known.**

Einmischen in Code `31` passiert nur beim Direktklick auf den Slot, der `31` enthält, nicht über das Porträt.

## 2. Stapel `-66..-57`

**known.** Zähler `0x3e22 + 10c + (Code + 66)`, Save `4971 + 10c + (Code + 66)`. Cursormenge `0x403a + (Code + 66)`, transient.

### 2.1 Caps

`L_049e0`, `0x04a04`–`0x04a32`:

| Code | Cap |
|---|---|
| `-57` | `5` |
| `-58` | `20` |
| `-66..-59` | `10` |

Das stimmt mit den genannten Caps überein. Kein Widerspruch.

Wenn der Zielslot Code `31` ist, kehrt `L_049e0` bei `0x04a03` zurück, ohne zu mergen.

### 2.2 Merge

Sei `dst` der Zähler der Zielfigur, `q` die Cursormenge, `cap` die Grenze.

- `dst + q <= cap` (`0x04a38`): `dst += q` (`0x04a5b`), dann `q = 0` (`0x04a75`).
- sonst: `accepted = cap - dst` (`0x04a87`), `q -= accepted` (`0x04a9e`), `dst = cap` (`0x04aac`). Rest bleibt am Cursor. Kein zweiter Slot.

Ist `dst` schon `cap`, bleibt `q` unverändert; der Zähler wird mit demselben Cap überschrieben.

### 2.3 Entnahme

Leerer Cursor, Slot weder `0` noch `-125`, `L_03f34`.

- Ganzstapel, wenn der Klick im Teilbereich liegt (`0x03fec`): Bogen `148+24·col < x < 159+24·col` und `116+28·row < y < 122+28·row`, oder Handpanel `26+64c+24·(k mod 9) < x < 38+64c+24·(k mod 9)` und `17 < y < 24`. Dann `0x04084`: Cursormenge = Zähler, `0x0409e`: Zähler = 0, danach Slot = 0.
- Sonst Einzelentnahme `0x040b3`: Cursormenge = 1, Zähler -= 1. Ist der Zähler danach `> 0`, bleibt der Slot. Sonst Slot = 0.

### 2.4 Direktablage und Tausch im Raster

Gehaltener Cursor, `dirb(0x20) == 0`, `L_04220`. `0x0423a` ruft zuerst `L_049e0` auf. Dadurch wird ein gehaltener Stapel schon hier in den Zähler der Zielfigur gebucht, außer der angeklickte Slot ist `31`.

Leerer Zielslot `0x04362`:

- Stapel: wenn derselbe Code schon in `0..10` liegt, wird der angeklickte leere Slot nicht beschrieben (`0x0439d` → `0x04421`). Sonst `0x043b0` schreibt den Cursor in den Slot.
- Nicht-Stapel: `0x043b0` schreibt den Cursor in den Slot.

Belegter Zielslot:

- `-125`: `0x04458`, 0 Writes.
- Ziel ist derselbe Stapelcode: `0x04489` → Merge-Pfad wie beim leeren Slot, kein Tausch.
- Ziel `31` und Cursor `-66..-59`: Mischung in Save `10/12`, Cursormenge = 0, Cursor = 0 (`0x0448c`–`0x04590`).
- Sonst Tausch nur, wenn alle `0x403a[0..9] == 0` (`0x04595`). Sonst 0 weitere Slot-Writes; ein vorheriger Teil-Merge in `L_049e0` kann den Zähler aber schon geändert haben.

Tausch `0x045bd` ff.:

- Wenn der alte Slotinhalt ein Stapel ist: `0x0464c` Cursormenge = dessen Zähler, `0x04666` Zähler = 0.
- Wenn der gehaltene Code ein Stapel ist und derselbe Code in `0..10` liegt: angeklickter Slot = 0 (`0x046a5`), der gehaltene Stapel wird nicht in diesen Slot gelegt. Er wurde zuvor in `L_049e0` in den vorhandenen Zähler gebucht, sofern der Klick nicht auf `31` ging.
- Sonst `0x046c5`: Slot = gehaltener Code.
- `0x04736`: Cursor = alter Slotinhalt.

## 3. Hände und `-125`

Ergänzend zu dem Inventarvertrag, ohne Abweichung:

- Zweihand-Codes `-42, -44, -46, -47, -49, -52, -53` (`0x0423e`). Ablage in eine Hand nur, wenn die andere `0` oder `-125` ist, sonst `0x04331` `cret`, 0 Writes. Ist sie frei, setzt `0x042bd` bzw. `0x0430b` die andere Hand auf `-125`.
- Klick mit gehaltenem Gegenstand auf `-125`: `0x04458`, 0 Writes.
- `L_04f70` setzt die Gegenhand von `-125` auf `0`, wenn dort der Marker steht.
- Porträt-Drop schreibt Hände nicht als neuen Platz und setzt kein `-125`.

## 4. Unterschiede zu Ishar 2

| Punkt | Ishar 1 | Ishar 2 |
|---|---|---|
| Porträt-Ablage | `L_04fc7`, `y < 62` | `L_03bef` |
| Vorgeschalteter Sonderpfad | `y < 75` und Code `20` oder `41..71` bucht Gold | `y < 75` und Goldcode `±10` |
| Stapel | `-66..-57`, Caps `5` / `20` / `10` | `-59..-49`, Caps `10` / `20` |
| Merge-Suche | `0..10` | `0..10` |
| Neuer Slot | `0..8` | `0..8` |
| Behälter | Code `31`, Save `10/12` global, Porträt ändert sie nicht | Code `16`, Save `10/12` bleiben beim Porträt-Drop ebenfalls |
| Mischung | Direktklick Stapel `-66..-59` auf Slot `31` | nicht dieser Pfad |

## 5. Kit-Abgleich `d4fa015`

**known**, nur `git show`. Keine native Abnahme.

`original-stack-runtime.ts` verwendet Ishar-2-Stapel `-59..-49` und Caps `10`/`20`. `original-inventory-runtime.ts` ist ebenfalls der Ishar-2-Pfad. `ishar1-save-layout.ts` bildet keinen Transfer und keinen Stapel ab. Eine Ishar-1-Abbildung für Transfer/Stapel fehlt.

## 6. Synthetische Testfälle

Zielfigur `c`, HP `> 0`, Klasse `!= -1`, Handpanel zu, sofern nicht anders gesagt. Slot-Save `498 + 26c + 2s`. Zähler-Save `4971 + 10c + (Code + 66)`.

| Fall | Start | Aktion | Erwartung |
|---|---|---|---|
| T1 | Cursor `9`, Rucksack leer | Porträt, `y < 62` | Slot `0` = `9`; Cursor `0` |
| T2 | Cursor `9`, Slots `0..8` belegt | Porträt | 0 Writes, Cursor bleibt `9` |
| T3 | Cursor `9`, Ziel tot | Porträt | 0 Writes |
| T4 | Cursor `50` | Porträt, `y < 62` | Goldpfad, kein Slot-Write |
| T5 | Cursor `-60`, Menge `3`, gleicher Stapel in Slot `9` mit Zähler `4` | Porträt | kein Slot-Write; Zähler `7`; Cursormenge `0`; Cursor `0` |
| T6 | Cursor `-57`, Menge `3`, gleicher Stapel Zähler `4`, Cap `5` | Porträt | Zähler `5`; Cursormenge `2`; Cursor bleibt `-57` |
| T7 | Cursor `-58`, Menge `2`, kein gleicher Stapel, Slot `0` frei | Porträt | Slot `0` = `-58`; Zähler `2`; Cursor `0` |
| T8 | Cursor `31`, Save `10/12` ungleich 0, Slot `0` frei | Porträt | Slot `0` = `31`; Save `10/12` unverändert; Cursor `0` |
| T9 | Stapel `-60`, Zähler `4` | Ganzstapel-Teilbereich | Cursormenge `4`; Zähler `0`; Slot `0` |
| T10 | Stapel `-60`, Zähler `4` | Klick außerhalb des Teilbereichs | Cursormenge `1`; Zähler `3`; Slot bleibt |
| T11 | Cursor `-66`, Menge `2`, Direktklick auf Slot mit `31` | Raster | Menge in Save `10/12` eingerechnet; Cursor `0` |
| T12 | Cursor Einzelcode, Zielhand `-125` | Handklick | 0 Writes |
| T13 | Cursor Einzelcode, Zielslot anderer Einzelcode, alle Cursormengen `0` | Raster | Slot = gehaltener Code; Cursor = alter Inhalt |

## 7. Abnahmegrenzen

- Nur Listing. Keine native Prüfung, keine Save-Änderung, keine Kit-Abnahme.
- Keine Item-Namen.
- Kit nur `d4fa015`.
