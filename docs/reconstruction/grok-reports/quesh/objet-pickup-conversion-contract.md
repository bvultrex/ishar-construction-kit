# OBJET-Umwandlung beim Aufheben vom Boden (statischer Vertrag)

Statische Bytecode-Auswertung, keine native Ausführung und keine native Kit-Abnahme.

Quellen (SHA-256-Präfix):

- `OBJET.IO` `51ec1fdf24be`
- `SOURIS.IO` `78df7c73f880`

Kit-Stand für den Abgleich: `d4fa015` (neuer als `78326d8`). Gelesen nur mit `git show`.

## 1. Aufruf und Voraussetzung

**known.** Reguläres Aufheben (`SOURIS.IO` `0x00445`–`0x0066a`), wenn der Cursor leer ist (`MAIN 0x2d16 == 0`) und ein Bodenobjekt getroffen wird:

1. `0x00498`–`0x0049b`: `id = cmatent & 511`
2. `0x004a6`: `Save[736+id] = 0`
3. `0x004b0`: `Save[336+id] = 0`
4. `0x004ba`: `Save[536+id] = 0`
5. `Save[8039+id]` bleibt unverändert.

Danach Sonderpfad `id ∈ 151..160` (`0x004c4`), sonst `L_00576`: `id` aus dem Bodenobjekt lesen, Bodenobjekt löschen.

Cursor-Entität `L_0062e` (`OBJET.IO`):

- `0x00633`: Entitätsbyte `0x0c` = `id` (nach eventueller Sonderumsetzung)
- `0x0063b`: Entitätswort `0x02` = `0`, daraus `dirb(0x0e) = dirw(0x02) / 100 = 0` (`OBJET` `0x00085`)
- `0x00655`: Entitätsbyte `0x0d` = `1` (Cursor-Modus)
- `0x0065d`: `MAIN 0x2fc0` = Entität
- `0x00663`: `MAIN 0x2d16` = `id` (noch die Welt-ID bzw. der bereits von `SOURIS` umgesetzte Code)

Die Umwandlung läuft erst im danach gestarteten `OBJET.IO`, und nur wenn `dirb(0x0d) != 0`. Beim Aufheben ist das `1`. `dirb(0x0e) == 0` öffnet alle Tiefen-Gates (`< 3`, `< 4`, `< 6`).

`dirb(0x0c)` ist ein vorzeichenbehaftetes Byte. Welt-IDs `0..127` sind damit positiv gleich der ID. Welt-IDs `128..199` erscheinen als `-128..-57` und treffen keine Umwandlungszweige (siehe Tabelle).

### Sonder-IDs 151..160 vor OBJET (`SOURIS`, known)

| Welt-ID | Wirkung vor dem Cursor | OBJET sieht |
|---|---|---|
| 151 | kein Cursor-Spawn | — |
| 152 | Code wird `-15` | `-15` |
| 153 | Code wird `-35` | `-35` |
| 154 | Code wird `-16` | `-16` |
| 155 | Code wird `-17` | `-17` |
| 156 | Code wird `-33` | `-33` |
| 157 | Code wird `-25` | `-25` |
| 158 | kein Cursor-Spawn | — |
| 159 | Code wird `-21` | `-21` |
| 160 | Code wird `6` | `6` |

Diese Umsetzung ist nicht die `OBJET`-Tabelle. Die negativen Codes und `6` werden von `OBJET` im Cursor-Modus nicht weiter umgewandelt.

## 2. Umwandlungsregeln

**known**, sofern nicht anders markiert. Gilt für Cursor-Modus `dirb(0x0d) != 0` und Aufheben mit `dirb(0x0e) == 0`.

Ablauf in `OBJET.IO`:

- `0x0001f`: Modus `1` (und Default) nach `L_00085`
- `0x0008f`: wenn `dirb(0x0e) < 3`, Schalter `0x0009b` über `dirb(0x0c)`; sonst direkt `L_00698`
- Default des Schalters und die Fälle `0..8`, `17..23` gehen nach `L_005e5`
- `L_005e5`: Codes `-116..-90` nur Anzeige, dann `L_00698`; sonst `L_0060c`
- `L_0060c`: Bereich `61..80`
- `L_00698`: wenn `dirb(0x0e) < 4`, Schalter über `7`, `8..16`, `17..22`, `23`
- `L_007d9`: Bereich `35..60` (`> 34` und `< 61`)
- `L_00834`: wenn `dirb(0x0e) < 3`, Anzeige für `2..6`, keine Cursor-Umschreibung
- `L_009bf`: wenn `dirb(0x0e) < 6`, Fall `1`
- `L_00a16`: wenn Modus `== 1`, Cursor folgt der Maus. Liegt `0x2d16` in `-59..-49`, wird `T4bbc[0x2d16+59]` angezeigt. Keine erneute Umwandlung.

| Welt-ID (Dispatch) | Ziel `MAIN 0x2d16` | Menge | Befehle |
|---|---|---|---|
| `1` | `-59` | `T4bbc[0] = 1` | `0x009ff` Anzeige-Operand, `0x00a02` Code, `0x00a08` Menge |
| `2..6` | unverändert = Welt-ID | kein `T4bbc`-Write | Anzeige `L_0098b` / `L_00918` |
| `7` | `-107` | kein `T4bbc`-Write | `0x007cb` Operand, `0x007cf` Code |
| `8` | unverändert | kein `T4bbc`-Write | kein Umwandlungszweig |
| `9`, `10` | unverändert | kein `T4bbc`-Write | `L_003ad`, `L_003db` nur Anzeige |
| `11..15` | `-58` | `T4bbc[1] = 1` | `0x0043f` Code, `0x00445` Menge |
| `16` | unverändert `16` | kein `T4bbc`-Write | `L_00529` Cursor-Schleife, liest `0x4c38`/`0x4c3a` nur zur Anzeige |
| `17..22` | unverändert | kein `T4bbc`-Write | `L_006d0` nur Anzeige |
| `23` | `-108` | kein `T4bbc`-Write | `0x007bd` Operand, `0x007c1` Code |
| `24` | `-18` | kein `T4bbc`-Write | `0x00483` Code |
| `25..29` | `-57` | `T4bbc[2] = 1` | `0x004c3` Code, `0x004c9` Menge |
| `30..34` | `-51` | `T4bbc[8] = 1` | `0x00511` Code, `0x00517` Menge |
| `35..60` | `-10` | kein `T4bbc`-Write; `MAIN 0x4c94` (Save `14`) `= 10`, dann `MAIN 0x4c96` (Save `16`) `= 0` | `0x00822`, `0x00828`, `0x0082e` |
| `61..80` | `-90` oder `-49`, siehe Abschnitt 3 | bei `-90`: kein `T4bbc`-Write; bei `-49`: `T4bbc[10] = oprnd(10)+8` | `0x00652`–`0x00681` |
| `81..127` | unverändert | kein `T4bbc`-Write | kein Treffer |
| `0` | unverändert `0` | kein `T4bbc`-Write | Fall `0` → `L_005e5` |
| `128..199` (Byte negativ) | unverändert = Welt-ID im Wort `0x2d16` | kein `T4bbc`-Write | nur Anzeige oder kein Treffer |

Mengenwrites sind Zuweisungen, keine Addition. Der Index ist `j = Zielcode + 59`.

`Save 7629+20c+j` (`0x4bd4`) wird von `OBJET.IO` in diesen Zweigen nicht geschrieben. **known** (kein Zugriff auf `0x4bd4` im Listing).

Nicht umgewandelte Bereiche: `SOURIS` hat `0x2d16` bereits auf die Welt-ID gesetzt; `OBJET` lässt diesen Wert stehen. **known.**

Boden-Nullung liegt vor dem Spawn und vor jeder Umwandlung. Die Umwandlung ändert `736/336/536+id` nicht. **known.**

Nach negativem Cursor-Code ist ein Zurücklegen auf den Boden nicht Teil dieses Vertrags; frühere Feststellung, dass die Ablage `0x2d16 > 0` verlangt, bleibt unverändert.

## 3. Menge und „Zufall“ bei 61..80

**known** als Bytecode plus C-Referenz des Operators `oprnd`. Kein Nachweis durch Ausführen der DOS-Engine.

`0x00652`: `dirb(0x10) = oprnd` mit Seed = Welt-ID (`dirb(0x0c)` auf dem Ausdrucksstack) und Schranke `2`.

`oprnd` verbraucht einen Stack-Seed und keinen transienten RNG-Zustand:

- Seed als unsigned 16 Bit um 10 Bit links rotieren
- `mixed = unsigned16(rotated * 0x7ab7 - 0x077f)`
- Ergebnis = high16(`unsigned16(Schranke) * mixed`), also `floor(Schranke * mixed / 65536)`, Bereich `0 .. Schranke-1`

Vergleich `dirb(0x10) == 0` (`0x0065d`):

- gleich `0`: `0x0066d` setzt `0x2d16 = -90`. Kein Mengenwrite.
- sonst: `0x0067b` setzt `0x2d16 = -49`, dann `0x00681` setzt `T4bbc[0x2d16+59]` (`j = 10`) auf `oprnd(10)` mit demselben Seed (Welt-ID) plus `8`, also `8..17`.

Damit ist das Ergebnis für eine gegebene Welt-ID fest und deterministisch nachbaubar. Es ist kein `ornd`.

`ornd` kommt in `OBJET` bei `0x00769` (`100 rnd < 20`) und `0x00783` (`100 rnd < 30`) vor. Das ist der Anzeigezweig von `7`/`23` bei `dirb(0x0d) == 0` (Bodenanzeige), nicht der Cursor-Modus des Aufhebens. **known.**

Abgeleitete Zuordnung `61..80` (aus der Formel, keine Stammdatentabelle):

| Welt-ID | `oprnd(2)` | Ziel | Menge |
|---|---|---|---|
| 61 | 0 | -90 | — |
| 62 | 0 | -90 | — |
| 63 | 0 | -90 | — |
| 64 | 0 | -90 | — |
| 65 | 0 | -90 | — |
| 66 | 0 | -90 | — |
| 67 | 0 | -90 | — |
| 68 | 1 | -49 | 16 |
| 69 | 1 | -49 | 15 |
| 70 | 1 | -49 | 14 |
| 71 | 0 | -90 | — |
| 72 | 0 | -90 | — |
| 73 | 0 | -90 | — |
| 74 | 0 | -90 | — |
| 75 | 1 | -49 | 17 |
| 76 | 1 | -49 | 15 |
| 77 | 1 | -49 | 14 |
| 78 | 0 | -90 | — |
| 79 | 0 | -90 | — |
| 80 | 0 | -90 | — |

Die frühere Kurzfassung „zufällig `-90` oder `-49`“ ist damit zu präzisieren: der Operator ist deterministisch über die Welt-ID.

## 4. Write-Reihenfolge

**known.** Für ein reguläres Aufheben einer Welt-ID `id ∉ {151, 158}`:

1. `Save[736+id] = 0`
2. `Save[336+id] = 0`
3. `Save[536+id] = 0`
4. optionale `SOURIS`-Nebenwrites (`2..6`: passender Eintrag `0x50ae`; `17..22` auf Sonderfeldern)
5. Cursor-Entität anlegen, `MAIN 0x2d16 = id` (bzw. `SOURIS`-Sondercode)
6. `OBJET` im Cursor-Modus, falls Umwandlung:
   - zuerst `MAIN 0x2d16 = Zielcode`
   - danach, falls vorgesehen, `T4bbc[Ziel+59]`
   - bei `35..60` nach dem Code: `Save 14 = 10`, dann `Save 16 = 0`

`Save[8039+id]` und `Save 7629+20c+j` bleiben in diesem Schritt unverändert.

## 5. Kit-Abgleich `d4fa015`

**known** als statischer Quelltextvergleich. Keine native Kit-Abnahme.

| Stelle | Befund |
|---|---|
| `original-ground-runtime.ts` `originalGroundSprites` | Nur IDs `9` und `10`, nur `map == 1`. Kommentar: weitere Codes deaktiviert. |
| `pickOriginalGround` | Nullt `336+id`, `536+id`, `736+id`. Lässt `8039+id`. Keine Umwandlung des gehaltenen Codes, keine `T4bbc`-Menge, keine Purse-Writes. Erreichbar nur, wenn das Sprite in der `[9, 10]`-Liste pickbar ist. |
| `save-world-items.ts` | Liest 200 Einträge, Anzeigegrenze `id > 110` ausgeschlossen. Keine Umwandlung. |
| `playtest.tsx` Bodenklick | `pickOriginalGround(...)`, danach `setOriginalHeld({id: sprite.id, ...})`. Gehaltener Code bleibt die Sprite-ID `9` oder `10`. |
| `original-stack-runtime.ts` | Stapelannahme für bereits negative Stapelcodes. Keine Boden-Umwandlung. |

Die Umwandlung fehlt im Kit weiterhin. Für `9` und `10` ist „unverändert“ im Original ebenfalls richtig; die Lücke betrifft die übrigen Welt-IDs, die das Kit gar nicht als Bodenaufnahme anbietet, und jede spätere Anbindung dieser IDs ohne Umwandlung.

## 6. Synthetische Testfälle

Start jeweils: Cursor leer (`0x2d16 = 0`), Bodenfelder der ID gesetzt, `Save[8039+id]` ein beliebiger Restwert `F`, Stapelzähler `Save 7629+20c+j` ein Startwert `S`, `T4bbc` vor dem Aufheben `0` soweit beobachtbar. Ansicht so, dass das Objekt in nächster Tiefe getroffen wird.

Gemeinsame Writes vor der Umwandlung: `Save[736+id]=0`, dann `Save[336+id]=0`, dann `Save[536+id]=0`. `Save[8039+id]` bleibt `F`. `Save 7629+...` bleibt `S`.

| Fall | Welt-ID | Cursor danach | Menge / weitere Writes | Reihenfolge nach den drei Nullungen |
|---|---|---|---|---|
| P1 | 1 | -59 | `T4bbc[0]=1` | `0x2d16=1`, dann `-59`, dann `T4bbc[0]=1` |
| P2 | 7 | -107 | keine Menge | `0x2d16=7`, dann `-107` |
| P3 | 9 | 9 | keine | `0x2d16=9`, keine Umwandlung |
| P4 | 10 | 10 | keine | `0x2d16=10`, keine Umwandlung |
| P5 | 11 | -58 | `T4bbc[1]=1` | `0x2d16=11`, dann `-58`, dann `T4bbc[1]=1` |
| P6 | 15 | -58 | `T4bbc[1]=1` | wie P5 |
| P7 | 16 | 16 | keine; Save 10..13 unverändert | `0x2d16=16` |
| P8 | 23 | -108 | keine Menge | `0x2d16=23`, dann `-108` |
| P9 | 24 | -18 | keine Menge | `0x2d16=24`, dann `-18` |
| P10 | 25 | -57 | `T4bbc[2]=1` | `0x2d16=25`, dann `-57`, dann `T4bbc[2]=1` |
| P11 | 30 | -51 | `T4bbc[8]=1` | `0x2d16=30`, dann `-51`, dann `T4bbc[8]=1` |
| P12 | 35 | -10 | `Save 14=10`, `Save 16=0` | `0x2d16=35`, dann `-10`, dann Save 14, dann Save 16 |
| P13 | 60 | -10 | wie P12 | wie P12 |
| P14 | 61 | -90 | kein `T4bbc`-Write | `0x2d16=61`, dann `-90` |
| P15 | 68 | -49 | `T4bbc[10]=16` | `0x2d16=68`, dann `-49`, dann `T4bbc[10]=16` |
| P16 | 75 | -49 | `T4bbc[10]=17` | `0x2d16=75`, dann `-49`, dann `T4bbc[10]=17` |
| P17 | 80 | -90 | kein `T4bbc`-Write | `0x2d16=80`, dann `-90` |
| P18 | 81 | 81 | keine | `0x2d16=81` |
| P19 | 110 | 110 | keine | `0x2d16=110` |
| P20 | 160 | 6 | `SOURIS` setzt Code 6 vor OBJET | Nullungen, dann `0x2d16=6` |
| P21 | 152 | -15 | `SOURIS`-Umsetzung, OBJET wandelt nicht weiter | Nullungen, dann `0x2d16=-15` |

P10 entspricht dem bestätigten Originalfall `25 → -57`.

## 7. Abnahmegrenzen

- Statischer Vertrag aus Listings. Keine native Ausführung, keine Browser-Abnahme, keine Kit-Abnahme.
- `oprnd`-Formel aus der C-Referenz des Operators, nicht aus einem DOS-EXE-Lauf.
- Kit-Vergleich nur `d4fa015` per `git show`.
- Keine Aussage über Inventarablage nach dem Aufheben, außer dass die Umwandlung selbst die persistenten Stapelzähler nicht schreibt.
- Sonderpfade `151` und `158` erzeugen keinen Cursor; ihr weiteres Verhalten ist hier nicht Gegenstand.
