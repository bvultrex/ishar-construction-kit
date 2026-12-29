# Ishar 1 — Gegenstände benutzen und verbrauchen (statischer Vertrag)

Rein statisch aus den ALIS-Listings. SAV-Schreibsperre: keine Ishar-1-Save-Datei geschrieben, keine Save-schreibenden Läufe, Originale unverändert. Keine native Abnahme.

Labels: `known`, `suspected`, `unknown`.

## 0. Quellen

| Datei | SHA-256-Präfix | Rolle |
|---|---|---|
| `FRISE.IO` | `3bd158963fda` | Benutzen-Icon `L_050a7`, Porträtpfad `0x0027d`, Mischung auf Code `31` |
| `SOURIS.IO` | `2bbc1362e2f8` | setzt beim Aufheben von Weltindex `110` die Gold-Vormerkung |

Kit-Stand: `d4fa015`.

## 1. Einstieg und Gates

**known.**

Zwei getrennte Pfade.

### 1.1 Benutzen-Icon im Inventarpanel

- Panel offen: `MAIN 0x137f == 1`, `136 < x < 256`, `y > 82` (`0x00865`–`0x0088f`) ruft `L_03a64`.
- `L_03a64`: wenn `y > 115`, Raster. Sonst `L_03dd1`.
- `L_03dd1`: `y > 98` und `dirb(0x20) == 0`.
- Icon-Zone: `183 < x < 208`, also `x ∈ 184..207`, `y ∈ 99..115`.
- Aufruf `0x03e23` → `L_050a7`.

Nachbarfelder derselben Zeile: `x ∈ 136..183` Charakterwechsel, `x ∈ 208..231` Prüfen, `x ∈ 232..255` Wegwerfen. Das sind keine Verbrauchspfade.

`dirb(0x20) == 1` wird beim Öffnen einer anderen Panelansicht gesetzt (`0x00dc8`). Dann greift die Icon-Zeile mit `dirb(0x20) == 0` nicht. Die genaue Ansichtsbezeichnung wird hier nicht neu benannt.

Rechtsklick bei offenem Panel (`0x0093f`) ruft `L_00b36` und nicht `L_050a7`. **known.**

### 1.2 Porträt mit gehaltenem Code

`0x0027d`: Linksklick, `y < 75`, und Cursor `== 20` oder `40 < Cursor < 72`.

Figur `c = x / 64`. Gate `0x002d8`: HP `0x1542[c] > 0` und Klasse `0x1664[c] != -1`. Sonst kein Gold-Write und der Cursor bleibt. **known.**

Wenn das Gate gilt: `L_05a52` addiert die vorgemerkten Goldteile, danach `0x002f6` setzt `0x1506 = 0` und löscht die Cursor-Entität.

## 2. Verbrauchsregeln

### 2.1 `L_050a7`

Gate `0x050a7`: HP des angezeigten Charakters `dirb(0x12)` `> 0` und Klasse `!= -1`. Sonst `cret` bei `L_05267`, **0 Writes**.

Schalter `0x050c1` auf `MAIN 0x1506`: nur `-57` und `31`. Jeder andere Code, auch leerer Cursor, springt nach `L_05267`, **0 Writes**, Cursor bleibt.

**`-57` (`L_050d2`):**

1. `0x050d2`: Sättigung `0x16bc[c] += 10` → Save `773 + c`
2. `0x050dc`: `0x403a[-57 + 66] = 0`, also `0x403a[9] = 0`
3. `0x050ea`: wenn Sättigung `> 100`, dann `0x050f9` setzt sie auf `100`
4. `0x05103`: `0x1506 = 0`
5. Cursor-Entität löschen, Maus an

Die gehaltene Menge wird nicht gelesen. Der ganze gehaltene Stapel wird für einmal `+10` verbraucht. Inventarslot und persistenter Stapelzähler `0x3e22` werden nicht geschrieben, weil der Gegenstand schon am Cursor ist. **known.**

HP, mentale Energie und Gift ändert dieser Zweig nicht.

**Code `31` (`L_05112`):** liest das Paar `(a, b) = (MAIN 0x3e54, MAIN 0x3e56)`, Save `10` und `12`, BE16. Kette, jeweils Sprung nach `L_0525b`:

| Bedingung | Wirkung | Save |
|---|---|---|
| `a == 1010` und `b == 1` | `0x16b4[c] = 100` | `768 + c` |
| `a == 1010` und `b == 20` | `0x16bc[c] = 100` | `773 + c` |
| `a == 1010` und `b == 11` | `0x1628[c] = 1100`, Statusbyte `27` über `L_02d18` | `678 + 2c`; Icons `4921 + 10c + j` |
| `a == 2110` und `b == 1` | `0x3eee[c] = 1`, `0x164c[c] = 1` | `5026 + c`, `708 + 2c` |
| `a == 1020` und `b == 1010` | `0x3ef6[c] = 1` | `5031 + c` |
| `a == 1020` und `b == 101` | `0x3f06[c] = 1` | `5041 + c` |
| `a == 0` und `b == 1012` | `0x3efe[c] = 1` | `5036 + c` |
| sonst, wenn `a != 0` oder `b != 0` | `0x1658[c] = 1`, Statusbyte `99` über `L_02d18` | `718 + 2c`; Icons `4921 + 10c + j` |
| `a == 0` und `b == 0` | kein Effekt | — |

Abschluss `L_0525b`: `0x3e54 = 0`, dann `0x3e56 = 0`. **Kein** Write auf `0x1506`. Code `31` bleibt am Cursor. **known.**

`L_02d18`: sucht das Statusbyte in `0x3dec[c][0..9]`. Schon vorhanden: keine weitere Eintragung. Sonst erster freier Platz mit `0`. Alle 10 belegt: 0 Writes.

### 2.2 Porträt-Gold

Wenn `40 < Code < 72` (`0x002b7`):

- `0x002bb`: `MAIN 0x3f0c = 3`
- `0x002c1`: `MAIN 0x3f0e = Code * 7`

Wenn Code `== 20`: diese beiden Zuweisungen entfallen. Beim Aufheben von Weltindex `110` setzt `SOURIS 0x00551` `0x3f0e = 0` und `0x00557` `0x3f0c = 15`. Ob Code `20` auf anderem Weg dieselben Vormerkungen trägt: `suspected`.

`L_05a52`:

1. Einheiten `0x3770[c]` und Tausender `0x154e[c]` lokal laden
2. `Einheiten += 0x3f0e`, `Tausender += 0x3f0c` (`L_074f9`)
3. wenn Einheiten `> 999`: Tausender `+= Einheiten / 1000`, Einheiten `%= 1000`
4. zurückschreiben
5. `0x3f0e = 0`, `0x3f0c = 0`

Danach löscht der Aufrufer den Cursor. Save: Einheiten `3993 + 2c`, Tausender `478 + 2c`, beide BE16. **known.**

## 3. Nicht benutzbare Items und Alchemie

Nicht benutzbare Codes am Benutzen-Icon: Fallthrough in `L_050a7` nach `L_05267`, **0 Writes**, Cursor unverändert. **known.**

Pendant zu Code `16` / Alchemie: **ja**, Code `31` mit Akkumulatoren `0x3e54` / `0x3e56` (Save `10` / `12`). Befüllung, wenn ein Stapel `-66..-59` auf einen Slot mit Code `31` gelegt wird (`FRISE 0x0448c`–`0x04578`): Menge mal `1000`, `100`, `10` oder `1`, je nach `Code + 66`, auf `b` für Indizes `0..3` und auf `a` für Indizes `4..7`. Danach Cursormenge `0` und Cursor `0`. `-57` und `-58` liegen außerhalb `-66..-59` und werden dort nicht eingemischt. **known.**

Die fachliche Bezeichnung „Mischbehälter“ bleibt `suspected`, wie im Save-Map-Nachtrag. Die Akkumulator-Paare oben sind Bytecode-Bedingungen, keine Stammdatentabelle.

Scan: Verbrauchswrites dieses Vertrags liegen in `FRISE.IO`. Andere Skripte schreiben `0x1506` oder `0x403a` für Aufnahme, Handel oder Nachrichten, nicht für das Benutzen-Icon.

## 4. Unterschiede zu Ishar 2 (`L_03ccf`)

| Punkt | Ishar 1 | Ishar 2 |
|---|---|---|
| Icon | `x ∈ 184..207`, `y ∈ 99..115`, zusätzlich `dirb(0x20) == 0` | `x ∈ 184..207`, `y ∈ 99..115` |
| Verbrauch am Icon | nur `-57` und `31` | `-57`, `-51`, `-50` und `16` |
| `-57` | fest `+10` Sättigung, Menge wird nicht multipliziert, ganzer gehaltener Stapel weg | `HP += q * 5` |
| Behälter | Code `31`, bleibt am Cursor, Akkumulatoren danach `0` | Code `16`, bleibt am Cursor, Akkumulatoren danach `0` |
| Porträt | Codes `20` und `41..71` können Gold gutschreiben und den Cursor leeren | Porträt-Drop ist Ablage, kein Verbrauch über `L_03ccf` |
| Cursor | `0x1506` | `0x2d16` |
| Menge | `0x403a + (Code + 66)` | `T4bbc` |

## 5. Kit-Abgleich `d4fa015`

**known**, nur `git show`. Keine native Abnahme.

Unter `src/lib/ishar` gibt es `ishar1-save-layout.ts`, aber keine Ishar-1-Funktion für Benutzen oder Verbrauchen. Treffer zu „use“ betreffen Türbenutzung oder Byte-Verbrauch, nicht diesen Pfad.

## 6. Synthetische Testfälle

Angezeigter Charakter `c`, HP `> 0`, Klasse `!= -1`, sofern nicht anders gesagt. Inventarpanel offen, `dirb(0x20) == 0`.

| Fall | Start | Aktion | Erwartung |
|---|---|---|---|
| U1 | Cursor `-57`, Menge `4`, Sättigung `50` | Klick Benutzen-Icon | Sättigung `60`; `0x403a[9]=0`; Cursor `0` |
| U2 | Cursor `-57`, Menge `1`, Sättigung `95` | Benutzen-Icon | Sättigung `100` (Cap); Cursor `0` |
| U3 | Cursor `-57`, HP `<= 0` | Benutzen-Icon | 0 Writes, Cursor bleibt |
| U4 | Cursor `9` | Benutzen-Icon | 0 Writes, Cursor bleibt `9` |
| U5 | Cursor `0` | Benutzen-Icon | 0 Writes |
| U6 | Cursor `31`, `(a,b)=(0,0)` | Benutzen-Icon | kein Effekt; `a=0`, `b=0`; Cursor bleibt `31` |
| U7 | Cursor `31`, `(a,b)=(1010,1)` | Benutzen-Icon | mentale Energie `= 100`; danach `a=b=0`; Cursor bleibt `31` |
| U8 | Cursor `31`, `(a,b)=(1010,20)` | Benutzen-Icon | Sättigung `= 100`; Cursor bleibt `31` |
| U9 | Cursor `31`, `(a,b)=(1,1)` | Benutzen-Icon | Gift `0x1658[c]=1`, Statusbyte `99` falls Platz; `a=b=0`; Cursor bleibt `31` |
| U10 | Cursor `50`, Gold Einheiten `10`, Tausender `0` | Porträt von `c`, `y < 75` | Vormerkung `0x3f0c=3`, `0x3f0e=350`; Gold `+= 3350`; Vormerkung `0`; Cursor `0` |
| U11 | Cursor `20`, Vormerkung aus Aufheben von `110`: `0x3f0c=15`, `0x3f0e=0` | Porträt | Tausender `+= 15`; Cursor `0` |
| U12 | Cursor `50`, Zielfigur tot | Porträt | 0 Goldwrites, Cursor bleibt |
| U13 | Stapel `-66`, Menge `2`, Ablage auf Slot mit `31` | Slotklick, nicht Benutzen | `b += 2000`; Cursormenge `0`; Cursor `0` |

U10: `50 * 7 = 350`, plus `3 * 1000`.

## 7. Abnahmegrenzen

- Nur Listing. Keine native Prüfung, keine Save-Änderung, keine Kit-Abnahme.
- Keine Item-Namen.
- Bedeutung der Flagbytes `0x3eee`, `0x3ef6`, `0x3efe`, `0x3f06` nicht über die Save-Map hinaus gedeutet.
- Kit nur `d4fa015`.
