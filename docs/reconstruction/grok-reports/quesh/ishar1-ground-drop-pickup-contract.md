# Ishar 1 — Bodenablage und Aufheben (statischer Vertrag)

Rein statisch aus den ALIS-Listings. Für Ishar 1 gilt die SAV-Schreibsperre: keine Save-Dateien geschrieben oder verändert, keine Emulator-Läufe, Originale unverändert. Keine native Abnahme.

Labels: `known` = im Listing gelesen; `suspected` = abgeleitet; `unknown` = offen.

## 0. Quellen (SHA-256-Präfix, höchstens 12 Zeichen)

| Datei | Präfix | Rolle |
|---|---|---|
| `SOURIS.IO` | `2bbc1362e2f8` | Aufheben `0x00405`–`0x00650`, Ablegen `0x0076a`–`0x008e4` |
| `OBJET.IO` | `03bd357d89c0` | Cursor-Modus, Umwandlung |
| `OBJINT.IO` | `7a4f2275bb38` | Cursor-Entität für Codes `51..93`, Umwandlung |
| `AFFOBJ.IO` | `abe105fad328` | Anzeige, Scan `id <= 110` |
| `MAIN.IO` | `27c5834de005` | Tabellen, Save-Writer `0x0485a`–`0x04864` |
| `PARAM.IO` | `f42ea12ceffa` | Löschschleife der Welttabellen |

Kit-Stand: `d4fa015`.

## 1. Boden-Item-Tabelle

**known.**

| MAIN | Save | Länge | Typ | Inhalt |
|---|---|---|---|---|
| `0x1382 + i` | `34 + i` | 128 Byte | Byte, Schritt 1 | X von Objekt `i` |
| `0x1404 + i` | `162 + i` | 128 Byte | Byte, Schritt 1 | Y von Objekt `i` |
| `0x1486 + i` | `290 + i` | 128 Byte | Byte, Schritt 1 | Zone; `0` = nicht in der Welt |

Belege: `cfwriteb loc:0x1382, 0x0080`, `0x1404, 0x0080`, `0x1486, 0x0080` (`MAIN 0x0485a`–`0x04864`). Index `i` ist die positive Weltobjekt-Nummer.

`AFFOBJ.IO` zeigt nur `i <= 110` (`oinfeg(110)`). Die Blöcke haben 128 Byte, also Indizes `0..127`. Die Löschschleife in `PARAM 0x010ae` läuft bis `<= 126`. Ob Index `127` im Spiel als Bodenobjekt vorkommt: `unknown`.

Es gibt keine vierte Blickrichtungstabelle.

**Aufheben nullt alle drei Felder**, Reihenfolge Zone, X, Y:

- normal: `0x005af` Zone `= 0`, `0x005b9` X `= 0`, `0x005c3` Y `= 0`
- Sonderpfad `0x00492`: dieselben drei Nullungen bei `0x0050c`, `0x00516`, `0x00520`, und zwar auf dem Index vor der späteren Code-Umsetzung

Es bleibt kein Restfeld stehen. **known.**

## 2. Ablegen

**known**, außer wo markiert.

Eintritt `0x0076a`: `MAIN 0x1506 > 0` und `MAIN 0x399e == 0`. Sonst kein Boden-Write (`0x008e5`).

Folgen:

- Negative Codes, einschließlich Stapel `-66..-57`, erfüllen `> 0` nicht: **0 Writes**, Cursor bleibt.
- Code `31` hat vorher einen Entitäts-Sonderpfad `0x00780`–`0x007e7`. Wenn Formmaske `1` trifft, Material `== 1`, Entitätsbyte `0x0d == 29` und zwei Wortvergleiche passen, wird eine Nachricht gesendet und der Pfad endet ohne Bodenablage. Sonst fällt er in die normale Ablage. Die fachliche Bedeutung dieses Sonderpfads wird hier nicht neu benannt.
- `0x007eb`: Treffer auf Maske `128` (anderes Bodenobjekt unter dem Cursor) → **0 Writes**.
- `0x007ff`: Treffer auf Maske `32`. Bei passendem Schlüssel wird der Cursor verbraucht (`0x00836`: `0x1506 = 0`), ohne Boden-Write. Bei unpassendem Schlüssel ebenfalls kein Boden-Write (`0x0083d`).

**Zielzelle:** immer die Frontzelle nach Blickrichtung `MAIN 0x137e`. Keine Verzweigung nach Zone/`map`. **known.**

| Blickrichtung | Ziel |
|---|---|
| 1 | `(X, Y−1)` |
| 2 | `(X+1, Y)` |
| 3 | `(X, Y+1)` |
| 4 | `(X−1, Y)` |

Andere Blickrichtungen springen mit den vorherigen lokalen Bytes nach `L_008a4` (`0x00850`). Inhalt dann `suspected`.

Keine Prüfung auf Wand, Begehbarkeit oder ein bereits liegendes Objekt auf der Zielzelle in diesem Pfad. **known** als fehlende Prüfung; Spielwirkung `suspected`.

**Writes in Reihenfolge** (`i = 0x1506`):

1. `0x008a4`: Zone `0x1486[i] = MAIN 0x1508` (aktuelle Zone) → Save `290+i`
2. `0x008b0`: X `0x1382[i] =` Ziel-X → Save `34+i`
3. `0x008bb`: Y `0x1404[i] =` Ziel-Y → Save `162+i`
4. `0x008c6`: Cursor-Entität löschen
5. `0x008ca`–`0x008db`: Anzeige-Entität wecken, falls vorhanden
6. `0x008de`: `0x1506 = 0`

Keine Blickrichtung wird gespeichert.

## 3. Aufheben

**known.**

Gates `0x00405`–`0x0044d`: Linksklick, Viewport `x < 256`, `y > 72`, kein Vollbild-Panel, Cursor leer (`0x1506 == 0`), dazu zwei weitere Flags `== 0`. Treffer auf Maske `128`. Das Objekt ist nur in nächster Tiefe treffbar, weil die Form nur bei Tiefenindex `0` gesetzt wird.

Normalpfad `L_005a4` (`id` weder `33` noch `> 109`):

1. `id` aus Entitätsbyte `0x0c`
2. Boden-Entität löschen
3. Zone `= 0`, X `= 0`, Y `= 0`
4. Cursor-Entität: `OBJINT` wenn `50 < id < 94`, sonst `OBJET`; Modus `+0x0d = 1`, Tiefe `+2 = 0`
5. `0x1506 = id`
6. Umwandlung erst in der Cursor-Entität

Sonderpfad, wenn `(Material & 127) == 33` oder `> 109` (`0x00492`):

- `33`: Summe der Stärke lebender, vorhandener Figuren `< 62` → Meldung, **keine** Nullung, kein Cursor.
- sonst Nullung des Weltindex `Material & 127`, dann Umsetzung:

| Weltindex | Code danach |
|---|---|
| 110 | 20 |
| 111 | −70 |
| 112 | 12 |
| 113..117 | −29 |
| 118 | 29 |
| 33 (Stärke reicht) | bleibt 33, danach OBJET |
| 119..127 | Default: Entität löschen, Index bleibt |

`119..127` als erreichbare Bodenobjekte: `suspected` nicht Teil der Anzeige `<= 110`.

### Umwandlung, Pendant zu Ishar 2

Ja, es gibt ein Pendant, verteilt auf `OBJET.IO` und `OBJINT.IO`. Mengen sind fest. Kein `rnd`/`oprnd` in diesen Zweigen. **known.**

Cursor `MAIN 0x1506`. Menge am Cursor: `MAIN 0x403a + (Code + 66)`, transient. Persistente Stapelzähler werden hier nicht geschrieben.

| Welt-/Cursorcode beim Start der Cursor-Entität | Zielcode | Menge | Ort |
|---|---|---|---|
| 33 | −43 | keine | `OBJET 0x006d8`, nur wenn Modus `== 1` |
| 34 | −39 | keine | `OBJET 0x00508`, nur wenn Modus `== 1` |
| 72..82 | −54 | keine | `OBJINT 0x000ca`, wenn Modus `!= 0` |
| 83..93 | −57 | `0x403a[9] = 1` | `OBJINT 0x00112`, `0x00118` |
| 94..97 | −60 | `0x403a[6] = 3` | `OBJET 0x00574`, `0x0057a` |
| 98..101 | −62 | `0x403a[4] = 3` | `OBJET 0x00590`, `0x00596` |
| 102..105 | −63 | `0x403a[3] = 3` | `OBJET 0x005ac`, `0x005b2` |
| 106..109 | −64 | `0x403a[2] = 3` | `OBJET 0x005c8`, `0x005ce` |

Nicht umgewandelt, Cursor bleibt der Code: `1..32` außer `33` und `34`, `35..71`, sowie die bereits von `SOURIS` umgesetzten Codes `20`, `12`, `29`, `−70`, `−29`. `25..29` und `32` sind in `OBJET` nur Anzeige.

`51..71` gehen an `OBJINT` und bleiben unverändert.

Mengenwrites sind Zuweisungen.

## 4. Unterschiede zu Ishar 2

| Punkt | Ishar 1 | Ishar 2 |
|---|---|---|
| Tabellen | 3 Byte-Blöcke X/Y/Zone, je 128 Byte, Save `34/162/290` | 4 Blöcke inklusive Blickrichtung, je 200 Byte, Save `336/536/736/8039` |
| Aufheben | alle drei Felder `0` | `736/336/536+id = 0`, Blickrichtung bleibt |
| Ablegen | immer Frontzelle, Zone = aktuelle Zone, keine Blickrichtung gespeichert | `map == 1` Frontzelle, sonst aktuelle Zelle; Blickrichtung gespeichert |
| Negative Ablage | nur `0x1506 > 0` | ebenso nur positive Codes |
| Umwandlung | `OBJET` und `OBJINT`; feste Mengen `1` oder `3`; plus `SOURIS`-Umsetzung `110..118` | nur `OBJET`; teils `oprnd` mit Welt-ID als Seed |
| Cursorcode | `MAIN 0x1506` | `MAIN 0x2d16` |
| Cursormenge | `0x403a + (Code + 66)` | `T4bbc`, `0x4bbc + (Code + 59)` |
| Stapelcodes | `−66..−57` | `−59..−49` |

## 5. Kit-Abgleich `d4fa015`

**known**, nur statisch gelesen. Keine native Abnahme.

- `ishar1-save-layout.ts` leitet die 107 Save-Felder aus dem Writer ab, behandelt Blockinhalte als opak und bietet keinen Boden-Drop und kein Aufheben.
- `save-world-items.ts` und `original-ground-runtime.ts` lesen und schreiben die Ishar-2-Offsets `336/536/736/8039`, Länge 200, und sind auf die IDs `9` und `10` begrenzt.
- In `playtest.tsx` ist eine Ishar-1-Karte nur als Hinweis sichtbar, ohne Bodenaufnahme.

Eine Ishar-1-Abbildung für Boden-Layout, Drop oder Pickup fehlt. **known.**

## 6. Synthetische Testfälle

Start: Cursor leer, sofern nicht anders gesagt. Position `X = 20`, `Y = 30`. Zone `Z = 4`.

| Fall | Start | Aktion | Erwartung |
|---|---|---|---|
| I1 | Objekt `9` in der Welt, Zone `Z` | aufheben, nächste Tiefe | Save `290+9=0`, dann `34+9=0`, dann `162+9=0`; Cursor `9` |
| I2 | Cursor `9` | freien Boden ablegen, Blickrichtung 2 | Save `290+9=Z`, dann `34+9=21`, dann `162+9=30`; Cursor `0` |
| I3 | Cursor `9`, Blickrichtung 1 | ablegen | Ziel `(20, 29)` |
| I4 | Cursor `−57` | Bodenklick | 0 Writes, Cursor bleibt `−57` |
| I5 | Cursor `9`, Bodenobjekt unter dem Cursor | Klick | 0 Writes |
| I6 | Objekt `34` | aufheben | Weltfelder von `34` genullt; Cursor danach `−39`; keine Menge |
| I7 | Objekt `33`, Stärkesumme `>= 62` | aufheben | Weltfelder von `33` genullt; Cursor danach `−43` |
| I8 | Objekt `33`, Stärkesumme `< 62` | aufheben | 0 Weltwrites, Cursor leer |
| I9 | Objekt `80` | aufheben | Cursor danach `−54`, keine Menge |
| I10 | Objekt `90` | aufheben | Cursor danach `−57`, `0x403a[9]=1` |
| I11 | Objekt `95` | aufheben | Cursor danach `−60`, `0x403a[6]=3` |
| I12 | Objekt `100` | aufheben | Cursor danach `−62`, `0x403a[4]=3` |
| I13 | Objekt `103` | aufheben | Cursor danach `−63`, `0x403a[3]=3` |
| I14 | Objekt `108` | aufheben | Cursor danach `−64`, `0x403a[2]=3` |
| I15 | Objekt `110` | aufheben | Weltfelder von `110` genullt; Cursor `20` |
| I16 | Objekt `111` | aufheben | Weltfelder von `111` genullt; Cursor `−70` |
| I17 | Objekt `16` | aufheben | Cursor bleibt `16` |
| I18 | Objekt `60` | aufheben | Cursor bleibt `60` |
| I19 | Cursor `20` nach I15 | ablegen, Blickrichtung 2 | schreibt Slot `20`, nicht Slot `110` |

## 7. Abnahmegrenzen

- Nur Listing-Befunde. Keine native Ausführung, keine Save-Änderung, keine Kit-Abnahme.
- Keine Item-Namen und keine Startkoordinaten.
- Sonderpfad von Code `31` nur als Ablaufgrenze, ohne neue Deutung.
- Kit nur `d4fa015`.
