# Ishar 2 – Prüfvertrag: Nicht-Stapel auf Code 16 (D1) und `-125`-Freigabe (D2), Kit `f2a77b9`

Stand: statische Prüfung von `FRISE.IO` (`27117c124caf`), Save-Abbildung über `IO.IO` (`0df1f34cf251`), Waffentabelle aus `PARAM.IO` (`d06a65de1362`), gegen Kit `f2a77b9`. Der Remote-Stand von `workbench/playable-slice` ist nach `git fetch` weiterhin `f2a77b9`; D1 und D2 sind dort nicht geändert. Alle Beispielwerte sind synthetisch. Jeder Befund trägt `known`, `suspected` oder `unknown`.

---

## 1. MAIN/IO-Abbildung der betroffenen Pfade (`known`)

| Feld | MAIN | Save | Breite / Endianness | Persistenz |
|---|---|---|---|---|
| Cursor-Code | `0x2d16` | – | Wort | flüchtig, nicht in `IO.IO` |
| Cursor-Stapelmengen `T4bbc[0..19]` | `0x4bbc` | – | Byte | flüchtig, nicht in `IO.IO` |
| Cursor-Entity | `0x2fc0` | – | Wort | flüchtig |
| Akkumulator A | `0x4c38` | `10..11` | BE16, Wort | persistent (`cfwritev omainw`) |
| Akkumulator B | `0x4c3a` | `12..13` | BE16, Wort | persistent (`cfwritev omainw`) |
| Inventarslot `s` von Figur `c` (`s = 0..14`) | `0x2d8e` | `1036 + 30c + 2s` | BE16, Wort | persistent (Block 150 B) |
| Hand 9 / Hand 10 | `0x2d8e` | `1054 + 30c` / `1056 + 30c` | BE16 | persistent |
| Stapelzähler Figur `c`, Index `j` | `0x4bd4` | `7629 + 20c + j` | Byte | persistent (Block 100 B) |
| Rüstung Figur `c` | `0x2f0e` | `1336 + c` | Byte | persistent (Block 5 B) |

Die fachliche Bedeutung von `Save 10/12` ist für diesen Vertrag nicht nötig; geprüft ist nur, ob ein Pfad sie schreibt.

---

## 2. Nicht-Stapel auf ein Feld mit Code 16 (`FRISE 27117c124caf`, `known`)

Einstieg: `L_02c0f` (`0x02c0f`). Ist `0x2d16 == 0`, ist es eine Entnahme. Ist `0x2d16 != 0`, springt `0x02c18` nach `L_02e20`. Aufgerufen wird das für Hand `9/10` auch von der Porträtseite (`0x025e3`) und im Charakterblatt (`0x026c3`, dort auch Rucksack `0..8`).

### 2.1 Vorlauf `L_02e20` (`0x02e20`–`0x02f0b`)

1. `0x02e20`: `loc100` = alter Slotcode, hier `16`.
2. `0x02e2e` → `L_03580`: Ist der Cursor kein Stapel (`0x2d16` nicht in `-59..-49`), Rücksprung bei `0x03592`. Kein Zählerwrite.
3. `0x02e32` → `L_03b98`: Nur wenn der Zielslot `9` oder `10` ist. Steht in der **anderen** Hand `-125`, wird diese auf `0` gesetzt (`0x03bb8` für Hand 10, `0x03bde` für Hand 9). Das geschieht vor jeder weiteren Prüfung.
4. `0x02e36`–`0x02f0b`: Zweihand-Reservierung nur wenn der Cursor in `-116..-90` liegt, `T4a08[Cursor+116][2] mod 10 == 2` und der Zielslot `9` oder `10` ist.
   - Andere Hand `0` oder `-125`: `0x02ea1` setzt Hand 10 auf `-125` (Ziel 9), `0x02eea` setzt Hand 9 auf `-125` (Ziel 10).
   - Andere Hand anders belegt: `0x02f0b` `cret`. Keine weiteren Writes. Eine vorherige Freigabe aus Schritt 3 bleibt nur dann aus, wenn die andere Hand nicht `-125` war; sonst wäre sie `0` oder `-125` und würde nicht abbrechen.

### 2.2 Ziel belegt (`0x02f0c` false → `L_03012`)

- `0x03012`: Ziel `-125` → `L_03348`, Abbruch. Für Ziel `16` nicht zutreffend.
- `0x0301f`: Ziel `16` ist kein Stapel → `0x03046`.
- `0x03046`: Ziel `== 16`.
- `0x03053`: Cursor in `-59..-51` → Effektzweig `0x03069`–`0x03157` (schreibt `Save 10/12`, leert Cursor). **Jeder andere Cursor**, also Nicht-Stapel sowie `-50` und `-49`, springt nach `L_0315b`.

### 2.3 Regulärer Tausch `L_0315b` (`0x0315b`–`0x03347`)

1. `0x03161`–`0x03181`: Ist irgendein `T4bbc[0..19] != 0`, Sprung nach `L_03348` ohne Tausch. Für einen Nicht-Stapel-Cursor sind die Mengen regulär `0`. Für `-50`/`-49` ist die eigene Menge `!= 0`, daher Abbruch.
2. `0x03183`–`0x031a6`: Cursor-Entity wird durch eine Entity mit dem alten Code `16` ersetzt.
3. `0x031fc`: alter Code `16` ist kein Stapel, keine Zählerübernahme.
4. `0x0323d`: Cursor ist kein Stapel, daher kein Nullen des Ziels.
5. `0x0328b`: Zielslot = Cursor-Code (der gehaltene Nicht-Stapel).
6. `0x032d8`: Rüstung `+=` Rüstungswert nur wenn der gehaltene Code in `-29..-26` liegt **und** der Slot `9` oder `10` ist.
7. `0x0330c`: `0x2d16 = loc100`, also **`16`**. Code 16 landet am Cursor.
8. `0x03313`: Rüstung `-=` nur wenn der jetzt gehaltene Code (`16`) in `-29..-26` liegt. Das ist nicht der Fall, Abzug `0`.
9. `0x03347`: `cmousoff`, `0x03348` `cret`.

**`Save 10` und `Save 12` werden in `L_0315b` nicht geschrieben** (`known`). Stapelzähler bleiben unverändert, wenn der alte Code kein Stapel ist.

### 2.4 Rucksack `0..8`

- Direktklick im Charakterblatt (`0x026c3` → `L_02c0f` → `L_02e20`) mit Ziel `16`: gleicher Tausch über `L_0315b`. `L_03b98` ist für Slots `0..8` ein No-Op (`0x03b98` schaltet nur `9` und `10`). Zweihand-Reservierung entfällt, weil `0x02e65` Slot `9` oder `10` verlangt. Rüstung wird nicht geändert, weil beide Rüstungsstellen Slot `9` oder `10` verlangen.
- Porträtablage `L_03bef` (`0x03bef`–`0x03cce`) sucht nur den ersten freien Slot `0..8` und tauscht keinen belegten Slot. Ein belegtes Feld mit `16` wird dort nicht getauscht (`known`).

### 2.5 Abgrenzungen

| Fall | Original | Kit `f2a77b9` |
|---|---|---|
| Nicht-Stapel auf Ziel `16`, Hand `9/10` | Tausch, Cursor danach `16`, `Save 10/12` unverändert | `placeOriginalHandItem` Z. 22–30: `old === 16` fängt jeden Code. Ohne `quantity` wird `NaN` gerechnet; `setInt16` schreibt `0` nach `Save 10` wenn `id >= -55`, sonst nach `Save 12`. Rückgabe `held: null`, Slot bleibt `16`. **D1, known** |
| Nicht-Stapel auf Ziel `16`, Rucksack per Direktklick | gleicher Tausch | `placeOriginalInventoryItem` Z. 47 lehnt belegten Rucksackslot ab (`handSlot === undefined`). Kein Tausch, aber auch keine Nullung. Lücke, kein D1-Datenverlust |
| Stapel `-59..-51` auf Ziel `16` | Effektzweig, `Save 10/12` ändern sich nach Menge | Kit bildet das ab (Z. 24–30) |
| Stapel `-50`/`-49` auf Ziel `16` | `L_0315b`, Abbruch wegen `T4bbc != 0`, Cursor bleibt | Kit Z. 23: unverändert, Cursor bleibt |
| Leerer Cursor | Entnahme `L_02c0f`, kein Tausch | `takeOriginalInventoryItem` lehnt Code `16` ab |
| Gehaltenes `16` | eigener Ablagepfad, nicht D1 | `placeOriginalHandItem` Z. 18 lehnt `id === 16` ab |

Synthetische Kit-Probe (`placeOriginalHandItem`, Figur 0, `Save 10 = 123`, `Save 12 = 456`):

- Code `9` auf Hand 9 `= 16`: `Save 10 = 0`, `Save 12 = 456`, Slot bleibt `16`, `held: null`.
- Einhandwaffe `< -55` auf Hand 9 `= 16`: `Save 10 = 123`, `Save 12 = 0`, Slot bleibt `16`, `held: null`.
- Schild `-29` auf Hand 9 `= 16`: `Save 10 = 0`, Slot bleibt `16`, `held: null`.

---

## 3. `-125`-Freigabe: alle Stellen und Bezug zu Code 16

### 3.1 Stellen, die `-125` schreiben (`known`)

Nur `FRISE 0x02ea1` (Hand 10) und `0x02eea` (Hand 9), und nur beim Ablegen einer Zweihandwaffe auf die jeweils andere Hand, wenn die Gegenhand `0` oder schon `-125` ist. In anderen Skripten wurde kein Literal `-125` als Slotwrite gefunden (`known` für die Literal-Suche; indirekte Writes über berechnete Werte sind `unknown`).

### 3.2 Stellen, die `-125` auf `0` setzen (`known`)

| Stelle | Wann | Welche Hand |
|---|---|---|
| `L_03b98` `0x03bb8` | Ablage oder Entnahme auf Hand **9** (`dirb(0x12) == 9`), und Hand 10 `== -125` | Hand 10 |
| `L_03b98` `0x03bde` | Ablage oder Entnahme auf Hand **10**, und Hand 9 `== -125` | Hand 9 |

Aufrufer von `L_03b98`:

- `0x02e32` bei jeder Ablage/jedem Tausch über `L_02e20`, also auch wenn das Ziel `16` ist und auch wenn später abgebrochen wird.
- `0x02c6d` bei der Entnahme über `L_02c0f`, nachdem der Slotcode in den Cursor übernommen wurde. `0x02c2a` verhindert die Entnahme von `-125` selbst. Wird eine Zweihandwaffe aus einer Hand entnommen, wird die `-125` der anderen Hand gelöscht.

Weitere Nullungen von Handslots, die **nicht** gezielt `-125` prüfen:

- `0x02dbb` setzt den entnommenen Slot selbst auf `0`. Das ist der Quellslot, nicht die reservierte Gegenhand.
- `0x0326b` setzt den Zielslot auf `0`, wenn der gehaltene Code ein Stapel ist und derselbe Stapel schon in einem Slot `0..10` liegt.
- `0x05219` / `0x0523c` setzen Hand 9 bzw. 10 auf `0`, wenn dort der verbrauchte Waffencode steht und `T4a08[…][3] == 1`. Keine der 12 Zweihandwaffen hat Feld 3 `== 1` (`PARAM.IO` `d06a65de1362`, `known`). Dieser Pfad löscht also keine Zweihandwaffe und lässt keine verwaiste `-125` zurück.
- `0x0228b` initialisiert Slots auf `0`.

Codex' Satz „Original leert Hand 10 `-125 -> 0`“ trifft nur zu, wenn das **Ziel Hand 9** ist. Ist das Ziel Hand 10, leert das Original **Hand 9**. Die Formulierung ist damit unvollständig, nicht falsch für die eine Hälfte (`known`).

### 3.3 Ist D2 für Code 16 relevant?

Zwei verschiedene Zustände:

**A. Ziel ist `16`, andere Hand ist `-125`.** Dann würde `L_03b98` die andere Hand vor dem Code-16-Zweig auf `0` setzen, auch bei Stapeln und auch bei späterem Abbruch. Das Kit kehrt in Z. 22–31 vorher zurück und lässt `-125` stehen (synthetisch bestätigt: Stapel `-57` mit Menge 3 auf Hand 9 `= 16`, Hand 10 `= -125` → Hand 10 bleibt `-125`, `Save 12 = 486`).

Erreichbarkeit von A innerhalb FRISE: `-125` entsteht nur, wenn die Gegenhand eine Zweihandwaffe aufnimmt. Wird `16` in eine Hand gelegt, läuft vorher `L_03b98` und löscht eine `-125` der anderen Hand. Deshalb entsteht „eine Hand `16`, andere Hand `-125`“ über die FRISE-Ablage nicht (`known` für FRISE). Für das Gesamtspiel bleibt das `suspected` unerreichbar, weil Ausgangszustände und alle anderen Skripte nicht vollständig ausgeschlossen sind. `PARAM.IO` legt Code `16` initial in einen Rucksackslot, nicht in eine Hand (`known`).

**B. Cursor ist `16`, Ziel ist eine Zweihandwaffe, andere Hand ist `-125`.** Dann ist die Freigabe regulär erreichbar: `L_03b98` setzt die andere Hand von `-125` auf `0`, danach tauscht `L_0315b`, und `16` liegt im Zielslot. Das ist der Fall, in dem „Hand 10 `-125 -> 0`“ bei Ziel Hand 9 wirklich vorkommt. Das Kit lehnt gehaltenes `16` ab (`placeOriginalHandItem` Z. 18 und `placeOriginalInventoryItem` Z. 44 liefern `null`). Es lässt `-125` also nicht als Ergebnis eines ausgeführten Tauschs stehen, sondern führt den Tausch gar nicht aus (`known`).

**Abgleich:** Die frühere Einordnung D2 `suspected` bezog sich auf Zustand A. Codex' knappe Formulierung nennt weder Zielslot noch Cursor. Als Aussage über A ist sie ein defensiver Grenzfall, kein regulärer Code-16-Fehler. Als Aussage über B beschreibt sie einen fehlenden Folgepfad für gehaltenes `16`, nicht ein falsches Stehenlassen von `-125` nach einem Kit-Write. D1 bleibt der bestätigte Datenverlust.

---

## 4. Testfälle für lokale Unit-Tests

Basis, sofern nicht anders gesagt: Figur `c = 0`, belegt, HP `> 0`, alle Stapelzähler `0`, `Save 10 = 123`, `Save 12 = 456`, Rüstung `20`. `W1` = Einhandwaffe in `-116..-90`, `W2` = Zweihandwaffe in `-116..-90`. Kit-Aufruf: `placeOriginalHandItem(bytes, held, carrier, slot, profile)` aus `src/lib/ishar/original-hand-runtime.ts`, Rucksack: `placeOriginalInventoryItem` aus `src/lib/ishar/original-inventory-runtime.ts`.

| ID | Eingang | Original, Writes in Reihenfolge | Cursor nachher | Kit `f2a77b9` heute |
|---|---|---|---|---|
| U1 | Cursor `{id: 9}`, Hand 9 `= 16`, Hand 10 `= 0` | Hand 9 `= 9`; Cursor `= 16`. `Save 10/12` unverändert | `{id: 16}` | `Save 10 = 0`, Slot bleibt `16`, `held: null` |
| U2 | Cursor `{id: 9}`, Hand 10 `= 16`, Hand 9 `= 0` | Hand 10 `= 9`; Cursor `= 16` | `{id: 16}` | `Save 10 = 0`, Slot bleibt `16`, `held: null` |
| U3 | Cursor `{id: W1}`, Hand 9 `= 16`, Hand 10 `= 9` | Hand 9 `= W1`; Cursor `= 16`. Gegenhand unverändert | `{id: 16}` | `Save 12 = 0` wenn `W1 < -55`, Slot bleibt `16`, `held: null` |
| U4 | Cursor `{id: -29}`, Hand 9 `= 16` | Hand 9 `= -29`; Rüstung `= (20 + 6) & 255`; Cursor `= 16` | `{id: 16}` | `Save 10 = 0`, Rüstung bleibt `20`, `held: null` |
| U5 | Cursor `{id: W2}`, Hand 9 `= 16`, Hand 10 `= 0` | Hand 10 `= -125` (`0x02ea1`); Hand 9 `= W2`; Cursor `= 16` | `{id: 16}` | `Save 12 = 0`, keine Reservierung, `held: null` |
| U6 | Cursor `{id: W2}`, Hand 9 `= 16`, Hand 10 `= 9` | Abbruch `0x02f0b`. 0 Writes | `{id: W2}` | schreibt trotzdem `Save 12 = 0`, `held: null` |
| U7 | Cursor `{id: -57, quantity: 3}`, Hand 9 `= 16` | Effektzweig: `Save 12 = 456 + 30 = 486`; Cursor geleert; Slot bleibt `16` | leer | gleich, passt |
| U8 | Cursor `{id: -50, quantity: 2}`, Hand 9 `= 16` | `L_0315b` bricht ab. 0 Writes | unverändert | unverändert, passt |
| U9 | Cursor leer, Hand 9 `= 16` | Entnahme: Hand 9 `= 0`, Cursor `= 16` | `{id: 16}` | `takeOriginalInventoryItem` liefert `null` |
| U10 | Cursor `{id: 9}`, Rucksackslot 2 `= 16`, Direktklick | Slot 2 `= 9`; Cursor `= 16`; keine Rüstung, kein `L_03b98` | `{id: 16}` | kein Direkt-Tausch; Porträtablage legt nur in einen freien Slot |
| U11 | Cursor `{id: 16}`, Hand 9 `= W2`, Hand 10 `= -125` | `L_03b98`: Hand 10 `-125 -> 0`; Hand 9 `= 16`; Cursor `= W2` | `{id: W2}` | `null`, keine Writes |
| U12 defensiv | Cursor `{id: -57, quantity: 3}`, Hand 9 `= 16`, Hand 10 `= -125` | `L_03b98`: Hand 10 `= 0`; dann `Save 12 = 486`; Cursor geleert | leer | Hand 10 bleibt `-125`, `Save 12 = 486` |
| U13 defensiv | Cursor `{id: 9}`, Hand 10 `= 16`, Hand 9 `= -125` | `L_03b98`: Hand 9 `= 0`; dann Tausch Hand 10 `= 9`, Cursor `= 16` | `{id: 16}` | Zustand A; Kit nullt `Save 10` und lässt Hand 9 `= -125` |

Erwartung nach einer D1-Korrektur: U1–U5 wie die Originalspalte, U6 `null` ohne Writes. U12/U13 nur, wenn die defensive Freigabe mit umgesetzt wird. U11 gehört zur Freigabe von gehaltenem `16`, nicht zu D1.

---

## 5. Abnahmegrenzen

Abgedeckt:

- Abbildung der genannten Felder.
- Nicht-Stapel-Tausch auf Ziel `16` für Hand `9/10` und Direktklick auf Rucksack `0..8`, einschließlich Zweihand-Reservierung, Schildrüstung, Ablehnung bei belegter Gegenhand.
- Abgrenzung Stapel-Cursor, `-50`/`-49`, leerer Cursor, Porträtablage.
- Alle literalen `-125`-Schreib- und Löschstellen in FRISE und die Aufrufer von `L_03b98`.
- Kit-Verhalten `f2a77b9` für diese Fälle, per Ausführung der Kit-Funktionen auf synthetischen Bytes.

Nicht abgedeckt:

- Boden-Drop, Verwerfen und Benutzen von Code `16`.
- Ob gehaltenes `16` im Kit wieder ablegbar sein soll.
- Vollständiger Ausschluss anderer Skripte für Zustand A.
- Indirekte Slotwrites ohne Literal `-125`.
- Laufzeit-/UI-Verhalten außerhalb der genannten Funktionen.

---

## 6. Kurzfazit

- **D1 (`known`):** bestätigt. Nicht-Stapel auf Ziel `16` muss über `L_0315b` tauschen. Code `16` kommt an den Cursor, der gehaltene Code in den Slot, `Save 10/12` bleiben unverändert. Das Kit schreibt stattdessen `0` nach `Save 10` oder `Save 12` und verwirft den Cursor.
- **D2:** `L_03b98` leert die **andere** Hand, nicht fest Hand 10. Für Ziel `16` mit anderer Hand `-125` ist der Codepfad vorhanden, der Zustand aber in FRISE nicht regulär erreichbar (`known` FRISE, `suspected` Gesamtspiel). Für gehaltenes `16` auf einer Zweihandwaffe ist die Freigabe regulär; das Kit lehnt gehaltenes `16` ab und schreibt dabei nichts.
