# Party-Gold-Transfer in Ishar 2 — Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit

## Umfang und Methode

Geprüft wurde der Gold-Transfer zwischen Party-Mitgliedern im Original unter DOSBox-X. Der Abgleich mit dem Kit ist rein statisch, Vergleichsstand `6e4ee7c` (Branch `workbench/playable-slice`). Nach dem erneuten Holen zeigt `origin/workbench/playable-slice` auf `78326d8`; `6e4ee7c` ist dessen Vorfahr. Die hier genannten Gold-Dateien sind zwischen beiden Ständen unverändert. Gelesen wurde nur `6e4ee7c`. Eine native Abnahme des Kits wird nicht behauptet.

Gold liegt je Figur in zwei Wörtern: Tausender `Save 1006+2c`, Einer `Save 1026+2c`. Gelesen wird als Big-Endian. Die Spielarithmetik behandelt diese Wörter als `signed16` (`known`, Listing und Überlauflauf).

Alle Startstände `GLDA`..`GLDG` sind **mit Patch** aus dem Arbeits-Basisspielstand erzeugt. Die genannten Startgoldwerte, HP- und Klassenwerte dieser Läufe sind synthetische Testwerte. Ungepatchte Ausgangswerte des Basisspielstands werden nicht wiedergegeben (`SW-GLD-1`..`SW-GLD-6`).

Hashes sind auf 12 Hexzeichen gekürzt.

| Start | Zweck | Hash | synthetischer Start (Tausender, Einer) |
|---|---|---|---|
| `GLDA` | Teiltransfer `c0` → `c1` | `cb1860d26c04` | `c0 (2, 500)`, `c1 (0, 100)` |
| `GLDB` | Volltransfer mit `1000`-Übertrag `c0` → `c1` | `d5b354d08c65` | `c0 (1, 200)`, `c1 (0, 800)` |
| `GLDC` | Quelle mit `0` Gold | `41f9baa5c801` | `c0 (0, 0)`, `c1 (0, 50)` |
| `GLDD` | Empfänger an der `signed16`-Grenze der Tausender | `9f10149f5a24` | `c0 (1, 0)`, `c1 (32767, 900)` |
| `GLDE` | Ablage auf das eigene Porträt | `88e6c7437c6c` | `c0 (3, 250)`, `c1 (0, 10)` |
| `GLDF` | Ablage auf totes Porträt (`c1 HP = 0`) | `f27eebea019a` | `c0 (2, 0)`, `c1 (0, 40)` |
| `GLDG` | Ablage auf ausgeschiedenes Porträt (`c2 class = -1`) | `3c860fb2e8fe` | `c0 (2, 0)`, `c2 (0, 40)` |

## Transfer-Mechanik

**UI-Aktion (`known`, nativ und statisch).** Vom Charakterblatt öffnet der Goldbereich `FRISE.IO L_0401c` (`0x0401c`), Einstieg über `0x02b56`. Die Auswahl steht in den transienten Wörtern `loc 0x0106` (Einer) und `loc 0x0108` (Tausender). Die Schaltfläche für das gesamte Gold des Charakters kopiert dessen Gold in die Auswahl (`0x0426e`..`0x042a3`). Die Übernahme an den Cursor setzt `MAIN 0x2d16 = -7` (`0x04382`) und wartet in `L_01fa5` auf einen Porträtklick. Danach prüft `0x043a0`: Ziel-HP `> 0` und Zielklasse `!= -1`. Nur dann zieht `L_0689c` den Betrag von der Quelle (`dirb 0x14`) ab und schreibt `L_06865` ihn dem Ziel (`dirb 0x15`) zu. Anschließend räumt `L_02118` den Cursor.

**Welches Wort sich ändert (`known`).** Beide Wörter können sich ändern. Ein Teilbetrag unter `1000` ändert nur die Einer, solange kein Unterlauf der Einer entsteht. Ein Betrag von `1000` oder ein Einerübertrag ändert die Tausender.

**`1000`-Übertrag (`known`).** `L_06865` (`0x06865`..`0x0689b`) addiert beide Wörter und überträgt, wenn die Einer `> 999` sind: Tausender `+= Einer / 1000`, Einer `%= 1000`. `L_0689c` (`0x0689c`..`0x0693d`) borgt bei negativen Einern und setzt `dirb 0x41 = 1`, wenn der Bestand nicht reicht.

**Betragsstufen (`known` statisch, nativ nur Einzelklick).** Plus/Minus ändern die Auswahl um die Schrittweite `loc 0x010a`, Start `1` (`0x04044`). Nach jeweils `25` Wiederholungen wird die Schrittweite verzehnfacht, solange sie `< 100` ist (`0x04524`..`0x04550`). Die Beschleunigung wurde nativ nicht durchgehalten; sie bleibt statisch.

**Transiente Variablen (`known`).** Auswahl `0x0106`/`0x0108`, Schritt `0x010a`, Wiederholzähler `0x010c`, Rechenpaare `0x0112`/`0x0114`/`0x0116`/`0x0118`, Quelle `dirb 0x14`, Ziel `dirb 0x15`, Cursor `MAIN 0x2d16`. Die gehaltene Goldmenge der Bodenablage (`Save 14`/`Save 16`) bleibt in allen GLD-Ständen unverändert. Der Party-Cursor `-7` wird nicht als Save-Wort persistiert.

**Persistenz (`known`).** Erfolgreiche und abgelehnte Ergebnisse bleiben nach Laden und erneutem Speichern in den Goldwörtern erhalten (Reload unten).

## Läufe

### `GLDA` → `GLDAA` — Teiltransfer (**mit Patch**, synthetische Testwerte)

Start `GLDA` `cb1860d26c04`: `c0 (2, 500)`, `c1 (0, 100)`.
Ein Plus-Klick, Übernahme an den Cursor, Ablage auf Porträt `c1`.
Ergebnis `GLDAA` `6247cc979fa6`: `c0 (2, 498)`, `c1 (0, 102)`. Übertragen wurden `2` Einer, kein Tausenderwechsel. **known.**

Der Plus-Klick war als Schritt `1` vorgesehen. Die Auswahl stand danach sichtbar auf `2`, und die Save-Differenz ist `2`. Ob der Klick zweimal gezählt wurde, ist **suspected**. Die übertragene Menge `2` ist **known**.

Weitere Byteabweichungen außerhalb von `Save 45/48/49` betreffen Akteur-Bewegung, nicht die Goldwörter.

### `GLDB` → `GLDBA` — Volltransfer mit Übertrag (**mit Patch**, synthetische Testwerte)

Start `GLDB` `d5b354d08c65`: `c0 (1, 200)`, `c1 (0, 800)`.
Alles auswählen (sichtbar `1200`), an den Cursor, Ablage auf `c1`.
Ergebnis `GLDBA` `207f1d0d492b`: `c0 (0, 0)`, `c1 (2, 0)`.
`800 + 1200 = 2000`, also Einerübertrag in die Tausender. **known.**
Fachwrites nur `Save 1007`, `1009`, `1027`, `1028`, `1029` plus Uhrbytes `45/48/49`.

### `GLDC` → `GLDCA` — Quelle `0` (**mit Patch**, synthetische Testwerte)

Start `GLDC` `41f9baa5c801`: `c0 (0, 0)`, `c1 (0, 50)`.
Auswahl bleibt `0`. `0x04329` nimmt einen Nullbetrag nicht an den Cursor (`0x0433b` → `L_04474`).
Ergebnis `GLDCA` `c2d3007982c9`: unverändert `c0 (0, 0)`, `c1 (0, 50)`. Außerhalb der Uhrbytes `45/49` keine Abweichung. **0 Fachwrites. known.**

### `GLDD` → `GLDDC` — Grenze `signed16` (**mit Patch**, synthetische Testwerte)

Start `GLDD` `9f10149f5a24`: `c0 (1, 0)`, `c1 (32767, 900)`.
Alles auswählen (sichtbar `1000`), Ablage auf `c1`.
Ergebnis `GLDDC` `696819d99333`: `c0 (0, 0)`, `c1 (-32768, 900)`.
Die Tausender des Empfängers laufen von `32767` auf `0x8000`, signed `-32768`. Die Einer bleiben `900`. Es gibt keine Kappung auf `32767`. **known.**

`GLDDA` `b78efe84d223` und `GLDDB` `c2d3007982c9` sind keine gültigen Ergebnisse dieses Laufs: ihre Goldwörter entsprechen dem Null-Gold-Stand von `GLDC`/`GLDCA` (`GLDDB` ist bytegleich mit `GLDCA`). Maßgeblich ist `GLDDC`. `GLDDQ` `6d69fb355b62` ist ein Lade-/Speicherstand von `GLDD` ohne Transfer; Abweichung nur `Save 45/48/49`.

Die Anzeige eines negativen Tausenderworts wurde nicht am Charakterblatt abgelesen. **unknown.**

### `GLDE` → `GLDEB` / `GLDEC` — eigenes Porträt (**mit Patch**, synthetische Testwerte)

Start `GLDE` `88e6c7437c6c`: `c0 (3, 250)`, `c1 (0, 10)`.
Alles auswählen, an den Cursor, Ablage auf das eigene Porträt `c0`.
`GLDEB` `e42ac5c27c4b`: unverändert `c0 (3, 250)`, `c1 (0, 10)`.
`GLDEC` `6c1dc9ad766e`: eigenes Porträt, danach Porträt `c1`; ebenfalls unverändert.
`GLDEA` `2e52d0a5832f` zeigt dieselben Goldwerte.
Außer Uhrbytes keine Abweichung. **0 Fachwrites. known.**

Statisch gibt es keinen Test `Quelle == Ziel`. Das Ziel besteht das Gate `0x043a0`, wenn es lebt und nicht ausgeschieden ist. Dann zieht `L_0689c` den Betrag ab und `L_06865` addiert denselben Betrag auf dieselbe Figur. Netto `0`. **suspected** als Mechanismus, das Nettoergebnis ist **known**.

### `GLDF` → `GLDFA` — totes Porträt (**mit Patch**, synthetische Testwerte)

Start `GLDF` `f27eebea019a`: `c0 (2, 0)`, `c1 (0, 40)`, `c1 HP = 0`.
Alles auswählen, Ablage auf `c1`.
Ergebnis `GLDFA` `78427b7d1e8c`: unverändert. **0 Fachwrites. known.**
Passt zu `0x043a0`: HP muss `> 0` sein. Der Münzcursor blieb nach dem Klick sichtbar; die Goldwörter der Quelle wurden nicht belastet.

### `GLDG` → `GLDGA` — ausgeschiedenes Porträt (**mit Patch**, synthetische Testwerte)

Start `GLDG` `3c860fb2e8fe`: `c0 (2, 0)`, `c2 (0, 40)`, `c2 class = -1`.
Alles auswählen, Ablage auf `c2`.
Ergebnis `GLDGA` `31747c4f596c`: unverändert. **0 Fachwrites. known.**
Passt zu `0x043a0`: Klasse muss `!= -1` sein.

## Reload-Checks nach DOSBox-X-Neustart

Nach einem Neustart der eigenen DOSBox-X-Instanz wurde jeder maßgebliche Ergebnisstand geladen und unter neuem Buchstabennamen gespeichert. `N -> R` bedeutet: Goldwörter, HP und Klasse unverändert, **0 Fachwrites**. Abweichungen nur Uhrbytes `Save 45/48/49` oder Akteur-Bewegung.

| Ergebnis | Reload | Gold nach Reload | Diff |
|---|---|---|---|
| `GLDAA` `6247cc979fa6` | `GLDAAR` `575247ad37fc` | `c0 (2, 498)`, `c1 (0, 102)` | 0 Fachwrites; Uhrbyte `48` und Akteur-Bewegung |
| `GLDBA` `207f1d0d492b` | `GLDBRB` `452a73267cbd` | `c0 (0, 0)`, `c1 (2, 0)` | 0 Fachwrites; nur `Save 48..49` |
| `GLDCA` `c2d3007982c9` | `GLDCRC` `6e15d98ff50b` | `c0 (0, 0)`, `c1 (0, 50)` | 0 Fachwrites; nur `Save 45/48/49` |
| `GLDDC` `696819d99333` | `GLDDCR` `baf24444bbbd` | `c0 (0, 0)`, `c1 (-32768, 900)` | 0 Fachwrites; nur `Save 48..49` |
| `GLDEB` `e42ac5c27c4b` | `GLDEBR` `a4175f3168fd` | `c0 (3, 250)`, `c1 (0, 10)` | 0 Fachwrites; nur `Save 48..49` |
| `GLDFA` `78427b7d1e8c` | `GLDFAR` `da99e5d37268` | `c0 (2, 0)`, `c1 (0, 40)` | 0 Fachwrites; nur `Save 48..49` |
| `GLDGA` `31747c4f596c` | `GLDGAR` `b078a570d436` | `c0 (2, 0)`, `c2 (0, 40)` | 0 Fachwrites; nur `Save 48..49` |

`GLDBAR` `51989c31b2e4` und `GLDCAR` `bb79585de0da` sind verworfene Fehlversuche: das Menü war durch mehrfaches Umschalten geschlossen, der Ladename wurde nicht übernommen, gespeichert wurde der noch geladene Stand von `GLDAA`. Sie sind kein Reload-Beleg und wurden nicht überschrieben.

Der negative Tausenderwert des Überlauflaufs bleibt nach dem Reload erhalten. **known.**

## Statischer Abgleich mit Kit `6e4ee7c`

Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit. Keine native Kit-Abnahme.

| Thema | Kit `6e4ee7c` | Abgleich |
|---|---|---|
| Offsets | `src/lib/ishar/original-commerce.ts`, Zeile 4, `goldThousands` = `1006`, `goldRemainder` = `1026` | stimmt mit `Save 1006+2c` / `Save 1026+2c` |
| Signed-Arithmetik | `src/lib/ishar/original-npc-gold.ts` Zeilen 1–9: `addOriginalGold`, `signed16`, Übertrag nur wenn Einer `> 999` | deckt `L_06865`; Überlauf `32767+1 → -32768` ist damit vereinbar |
| Abzug | `original-npc-gold.ts` Zeilen 11–18: `debitOriginalGold`, `insufficient` | deckt `L_0689c` |
| Auswahl | `src/lib/ishar/original-gold-selection.ts` Zeilen 10–42: Start Schritt `1`, Plus/Minus, Wiederholung `>= 25` verzehnfacht bis `< 100`, Alles-Auswahl | Auswahl arithmetisch vorhanden; Party-Ablage nicht enthalten |
| NPC-Übergabe | `original-npc-gold.ts` Zeilen 20–35: `originalNpcGoldTransfer` schreibt Empfänger in Akteur-Gold `0x378a`/`0x3868`, nicht in Party-Wörter `0x2d68`/`0x2d80` | anderer Pfad als Party-Porträt (`0x043ba`..`0x04437`) |
| Bodenaufnahme | `src/lib/ishar/original-ground-runtime.ts` Zeilen 54–64: `getInt16` auf `1026`/`1006`, Übertrag `> 999` | signed, aber Bodenobjekt, nicht Party-Cursor `-7` |
| Lesen als `uint16` | `original-commerce.ts` Zeile 13 `getUint16`; `src/lib/ishar/save-codec.ts` Zeilen 48–49 `readU16` | Abweichung nach Überlauf: `0x8000` wird als `32768` gelesen, nativ signed `-32768` |
| Party-Drop | keine eigene Funktion für `L_0401c` → Cursor `-7` → Porträtgate `0x043a0` → Abzug Quelle / Gutschrift Ziel | Lücke im Kit für den Party-Transfer selbst |

## Integrität

Die 311 Dateien der Originalablage sind vor und nach den Läufen bitidentisch. Es wurde kein Kampf ausgelöst und das Kampf-Icon nicht benutzt. Kit und Kern blieben unverändert, nichts wurde committet. Bestehende Saves wurden nicht überschrieben.
