# Ishar 2: Bodenablage-Randfälle für Code 9 und Gold 10 nativ abgenommen

Stand: 2026-12-21, Kit-Stand `f2a77b9` (eigener Klon, nur gelesen, `git status` leer). Nichts committet. Kontrollierte private Save-Patches (**mit Patch**), nur auf einer privaten Arbeitskopie.

## Ausgangspunkt und Kit-Stand (`f2a77b9`)

Laut `ACCEPTANCE_STATUS.md` waren im Item-Flow für Karte 1 (`CONT1`) zwei Bodenablage-Randfälle für **Code 9** und **Gold 10** noch offen:

1. **Blockierte Bodenablage** (vor einer Wand / unbegehbaren Zelle mit `A = 0xFF` auf `CONT1`),
2. **Überlagerte Bodenobjekte auf derselben Zelle** (Code 9 und Gold 10 gleichzeitig) einschließlich Save/Reload-Stabilität und **Aufnahme-Reihenfolge**.

Im Kit-Stand `f2a77b9` gilt:

- `original-ground-runtime.ts` (`dropOriginalGround`) schreibt für `id ∈ {9, 10}` auf Karte 1 die vier festen Weltobjekt-Bytes (`336+id`, `536+id`, `736+id`, `8039+id`) auf die Frontzelle vor der Gruppe, prüft aber selbst keine `CONT1`-Begehbarkeit („Caller owns the held-object state and collision gate“).
- `originalGroundSprites` liefert überlagerte Objekte auf derselben Zelle mit gleicher Tiefe (`z = 89`) in aufsteigender ID-Reihenfolge (`9`, dann `10`), sodass `10` im DOM über `9` liegt.
- Im Original prüft `SOURIS 0x008cf` vor der Ablage ausschließlich `ctstform(512, 0) == -1` (keine aktive 3D-Form mit Maskenbit `512` unter dem Mauszeiger) und danach `0x2d18 == 1` (Frontzelle) bzw. `≠ 1` (eigene Zelle). `AFFOBJ` erzeugt sichtbare `OBJET`-Entitäten bei jedem Neuaufbau in fester aufsteigender Schleife `id = 0..110`.

## Methode und kontrollierte Patches

- Basis sind vorhandene `CONT1`-Saves an einer Stelle, an der eine Blickrichtung auf eine **begehbare Frontzelle** und eine andere Blickrichtung direkt auf eine **unbegehbare Zelle (`A = 0xFF`)** zeigt (**SW-GDE-1**).
- Mit kontrollierten Patches (**mit Patch**) wurden drei Vorher-Saves erzeugt:
  - **Fall (a1) Code 9 vor unbegehbarer Zelle (`A = 0xFF`):** Blick auf die `A = 0xFF`-Zelle, Code 9 im freien Handplatz (**SW-GDE-2**).
  - **Fall (a2) Gold 10 vor unbegehbarer Zelle (`A = 0xFF`):** Blick auf dieselbe `A = 0xFF`-Zelle, Gold 10 mit hinterlegtem Betrag (mit Patch) zum Aufnehmen und erneuten Ablegen (**SW-GDE-5**).
  - **Fall (b) Überlagerung Code 9 + Gold 10 auf begehbarer Zelle:** Gold 10 liegt bereits auf der Frontzelle (mit Patch), Code 9 liegt im Handplatz (**SW-GDE-7**).
- Jeder Fall wurde nativ in einer eigenen Emulator-Instanz (Original-EXE, Deutsch, kein Kampf) gespielt, unter neuen reinen Buchstaben-Savenamen gespeichert, nach vollständigem Emulator-Neustart neu geladen und byteweise gegen Kit `f2a77b9` geprüft.

## Ergebnisse

### Fall (a): Blockierte Bodenablage vor unbegehbarer Zelle (`A = 0xFF`)

| Objekt | Versuch (mit Patch) | Beobachtetes Verhalten im Original | Ergebnis / Save & Reload |
|---|---|---|---|
| **Code 9** (**SW-GDE-2..4**) | Aus Hand aufnehmen, Klick im 3D-Fenster vor unbegehbarer `A = 0xFF`-Zelle | **Keine Abweisung durch Kartenkollision:** Code 9 wird ohne Meldung direkt auf die unbegehbare Frontzelle abgelegt; Cursor wird frei (normaler Pfeil), Sprite erscheint auf der Frontzelle. | **abgelegt & Reload-stabil** (`345/545/745/8048` gesetzt, `1057` geleert; Reload-Diff nur Uhr + 4 Akteur-Bytes) |
| **Gold 10** (**SW-GDE-5..6**) | Von derselben `A = 0xFF`-Zelle aufnehmen, Klick im 3D-Fenster auf dieselbe Stelle | **Identisch zu Code 9:** Gold 10 wird ohne Meldung direkt auf die unbegehbare Frontzelle abgelegt; Cursor wird frei, Betrag in `14..17` bleibt erhalten. | **abgelegt & Reload-stabil** (`346/546/746/8049` und `14..17` unverändert; Reload-Diff nur Uhr + 9 Akteur-Bytes) |
| **Klick direkt auf bestehendes Bodenobjekt** (**SW-GDE-8**) | Gehaltenen Code 9 direkt auf die Trefferfläche des liegenden Gold 10 klicken | **Abweisung am Cursor (`ctstform(512, 0) ≠ -1`):** Code 9 bleibt ohne Meldung am Cursor; nichts wird geschrieben. Erst ein Klick auf ein freies 3D-Bodenpixel neben der Trefferfläche legt ab. | **blockiert bis Klick auf freies Pixel** |

**Einordnung:** Auf `CONT1` verhindert eine unbegehbare Kartenzelle (`A = 0xFF`) die Bodenablage weder für Code 9 noch für Gold 10, weil `SOURIS 0x008cf` nicht die Kartenmatrix prüft, sondern nur `ctstform(512, 0) == -1`. Eine tatsächliche Ablage-Abweisung tritt dagegen auf, wenn der Klickpunkt auf eine aktive `OBJET`-Form (Maske `512`) trifft. Als Nebenbefund (**SW-GDE-5**) war bei gehaltenem Objekt auf dem Cursor auch der Navigations-Drehpfeil gesperrt.

### Fall (b): Überlagerte Objekte auf derselben Zelle (Code 9 + Gold 10)

1. **Gleichzeitige Ablage (**SW-GDE-7..8**):** Nach Klick auf ein freies Bodenpixel liegen Code 9 und Gold 10 gleichzeitig auf derselben Frontzelle; beide Sprites sind überlagert sichtbar. Weil jedes Weltobjekt eigene, fest nach Objekt-ID indizierte Slots nutzt, überschreiben sie sich nicht (`345/545/745/8048` für Code 9; `346/546/746/8049` + `14..17` für Gold 10).
2. **Save/Reload-Stabilität (**SW-GDE-9**):** Nach vollständigem Emulator-Neustart und Reload bleiben beide Objekte sichtbar auf der Zelle; der Reload-Diff enthält ausschließlich 3 Uhr-Bytes (`45, 48, 49`), `0` Änderungen an Objekt- oder Gold-Offsets.
3. **Aufnahme-Reihenfolge (**SW-GDE-10..11**):**
   - Klick im gemeinsamen Überlappungszentrum nimmt **zuerst Gold 10** auf (Übergabe an Porträt erhöht das Goldkonto, leert `14..17` sowie `346/546/746`, lässt `8049` stehen; Code 9 bleibt sichtbar auf dem Boden).
   - Der zweite Klick nimmt **Code 9** auf (Übergabe an Porträt schreibt Code 9 in den ersten freien Rucksackplatz `1036..1037`, leert `345/545/745`, lässt `8048` stehen).
   - **Gegenprobe mit umgekehrter Ablagereihenfolge:** Auch nach Rückablage von Gold 10 auf den bereits liegenden Code 9 wurde beim Klick ins Überlappungszentrum **erneut Gold 10 zuerst** aufgenommen.
   - **Ergebnis:** Die Aufnahme-Reihenfolge ist weder ablageseitiges LIFO noch FIFO, sondern **feste ID-Reihenfolge (höhere ID zuerst: `10` vor `9`)**, weil `AFFOBJ` alle sichtbaren `OBJET`-Entitäten immer in fester aufsteigender Schleife `0..110` neu aufbaut und `ctstform(512, 0)` die zuletzt erzeugte Entität zuerst trifft.
   - **Reload nach kompletter Aufnahme (**SW-GDE-11**):** Nach Neustart und Reload enthält der Diff ausschließlich 3 Uhr-Bytes (`45, 48, 49`).

## Relevante Offsets und Labels

| SAV-Offset | MAIN-Adresse | Bedeutung | Label |
|---|---|---|---|
| `6..7` | `0x2ab6` | Blickrichtung der Gruppe (`1..4`) | `known` |
| `14..17` | `0x4c94`, `0x4c96` | Ausstehender Goldbetrag für Gold 10 (Tausender, Einheiten); bei Ablage erhalten, bei Übergabe an Porträt genullt | `known` |
| `45`, `48`, `49` | `0x4fc6`, `0x4fca` | Spieluhr (Stunde, Tick) | `known` |
| `345`, `545`, `745`, `8048` | `T2aba/T2b84/T2c4e/T50c8[9]` | Boden-Zeile, -Spalte, -Karte und Blickrichtung von Code 9 (`8048` bei Aufnahme nicht genullt) | `known` |
| `346`, `546`, `746`, `8049` | `T2aba/T2b84/T2c4e/T50c8[10]` | Boden-Zeile, -Spalte, -Karte und Blickrichtung von Gold 10 (`8049` bei Aufnahme nicht genullt) | `known` |
| `1026..1027` | `T2d80[0]` | Gold-Einheiten von Charakterplatz 0 (bei Übergabe von Gold 10 erhöht) | `known` |
| `1036..1037` | `0x2d8e` (c0, Slot 0) | Erster freier Rucksackplatz von Charakterplatz 0 (nimmt Code 9 auf) | `known` |
| `1056..1057` | `0x2d8e` (c0, Hand 10) | Handplatz 10 von Charakterplatz 0 (Quelle für Code 9 mit Patch) | `known` |
| `2700..7400` (einzelne Bytes) | Akteurbereich (`EDPLT`) | Bekannte Akteur-Neuwürfelung beim Laden (`0` bis `16` Bytes je Lauf) | `known` (Mechanismus) |

## Vergleich zum Kit-Stand `f2a77b9`

Alle fünf nativen Übergänge (`a1` Ablage Code 9, `a2` Aufnahme+Ablage Gold 10, `b` Überlagerungsablage Code 9 auf Gold 10, 1. Aufnahme Gold 10, 2. Aufnahme Code 9) wurden mit `dropOriginalGround`, `pickOriginalGround`, `receiveOriginalGround` und `originalGroundSprites` aus Kit `f2a77b9` nachgerechnet:

- **Byte-Diffs:** **0 Abweichungen** außerhalb von Spieluhr (`44..49`) und `EDPLT` (`2700..7400`) in allen fünf Übergängen.
- **Unbegehbare `A = 0xFF`-Zelle auf `CONT1`:** `dropOriginalGround` sperrt `A = 0xFF` nicht — das **stimmt** mit dem Original (`SOURIS 0x008cf`) überein.
- **Klick auf anderes Bodenobjekt während gehaltenem Objekt:** `playtest.tsx` (`originalHeld.id !== sprite.id → return`) blockiert die Ablage auf der Trefferfläche des anderen Objekts — das **stimmt** mit dem nativen `ctstform(512, 0)`-Verhalten überein.
- **Aufnahme-Reihenfolge bei Überlagerung:** `originalGroundSprites` liefert `[9, 10]` in aufsteigender ID-Reihenfolge bei gleichem `z = 89`, sodass `10` im DOM über `9` liegt und im Überlappungsbereich zuerst geklickt wird — **stimmt** mit dem Original (`10` vor `9`, unabhängig von der Ablagereihenfolge) überein.

## Risiken und Grenzen

- Getestet wurde auf Karte 1 (`CONT1`) für Code 9 und Gold 10 an einer unbegehbaren `A = 0xFF`-Zelle sowie auf einer begehbaren Frontzelle. Andere Karten (`map ≠ 1`, Ablage auf eigener Zelle gemäß `SOURIS 0x009c2`) und weitere Objektcodes (`1..110`) waren nicht Gegenstand dieses Pakets.

## Prüfungen und Regeln

- Originale vorher = nachher (alle 311 Dateien hash-identisch), `CONT1`–`CONT7` unverändert.
- Kit-Klon unverändert auf `f2a77b9`, `git status` leer, nichts committet.
- Nur eigene Emulator-Instanz genutzt und sauber beendet, kein Kampf, keine Kerndateien geändert.
- Öffentlicher Bericht ohne Save-Werte, ohne Original-Bytes, ohne Palettenwerte, ohne Namen und ohne Box-Pfade.
