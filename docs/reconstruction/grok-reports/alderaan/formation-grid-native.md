# Native DOS-Verifikation: 5×5-Formationsgitter `Save 7111..7135` in Ishar 2

## Umfang und Methode

Geprüft wurde das Formationsgitter von Ishar 2 unter DOSBox-X mit kontrollierten synthetischen SAV-Patches auf Basis des Arbeits-Basisspielstands (`SW-FMG-1..SW-FMG-4`). Vorhandene Teilläufe wurden fortgesetzt; Reload-Gegenproben (`N -> R`) wurden ergänzt. Alle gepatchten Läufe sind **mit Patch** und verwenden synthetische Testwerte. Unbereinigte Ausgangswerte des Basisspielstands werden nicht wiedergegeben.

- **Geprüfter Stand (read-only):** `f2a77b9`
- **Gitter:** 25 Bytes `Save 7111..7135`, `MAIN 0x49e6`, Wert `0` = leer, Wert `c+1` = Party-Slot `c` (`known`)

## Koordinaten- und Byte-Layout

`FRISE.IO L_0595d` zeichnet und trifft das Gitter (`known`):

- Horizontale Achse `dirb(0x10)` = `0..4`, links nach rechts: `(x - 259) / 12`, Zeichenposition `263 + 12*dirb(0x10)` (`0x05981`, `0x059ed`).
- Vertikale Achse `dirb(0x11)` = `0..4`, unten nach oben: `((199 - y) - 124) / 11`, Zeichenposition von unten `129 + 11*dirb(0x11)` (`0x0598f`, `0x059fc`). `y` ist die Bildschirmkoordinate von oben; die Maus-Y-Variable ist `199 - y`.
- Außerhalb `0..4` wird der Klick verworfen (`0x05a0a`).
- **Offset:** `Save 7111 + 5*dirb(0x10) + dirb(0x11)` (`known`). Die obere Anzeigezeile ist `dirb(0x11) = 4`, die untere `dirb(0x11) = 0`.
- **Bedienung:** kein Ziehen. Ein Klick mit leerem Cursor auf eine belegte Zelle nimmt den Marker auf (`MAIN 0x2d16 = -(Wert)`, Zelle sofort `0`, `0x05a3f..0x05a84`). Ein Klick mit belegtem Cursor auf eine leere Zelle legt ihn ab (`0x05ab6`). Ein Klick auf eine belegte Zelle tauscht: der bisherige Zellenwert geht an den Cursor, der gehaltene Wert kommt in die Zelle (`0x05b0b..0x05b86`). Der Cursor ist transient und steht nicht im Save.
- Das Formationsfeld wird über den HUD-Bereich um `(309, 10)` geöffnet (`known` aus dem Lauf; die Icon-Zuordnung selbst ist hier nicht weiter zerlegt).

Synthetische Startbelegung **mit Patch** (`FMGA`/`FMGB`, identisch `e19690dd594b`): obere Anzeigezeile von links nach rechts `1, 2, 3, 4, 5`, alle übrigen 20 Zellen `0`. Das entspricht `Save 7115=1`, `7120=2`, `7125=3`, `7130=4`, `7135=5`.

## Verschieben auf ein leeres Feld und Tausch zweier lebender Charaktere

### Lauf `FMGA` → `FMGAA` → `FMGAR` (**mit Patch**)

Klickfolge im geöffneten Gitter:

1. `(265, 27)` nimmt Wert `1` (`c0`) von der oberen linken Zelle (`dirb(0x10)=0`, `dirb(0x11)=4`, `Save 7115`).
2. `(265, 71)` legt Wert `1` auf die untere linke leere Zelle (`dirb(0x10)=0`, `dirb(0x11)=0`, `Save 7111`).
3. `(277, 27)` nimmt Wert `2` (`c1`) von der oberen zweiten Zelle (`Save 7120`).
4. `(313, 27)` tauscht mit Wert `5` (`c4`) in der oberen rechten Zelle (`Save 7135`): `2` landet dort, `5` geht an den Cursor.
5. `(277, 27)` legt Wert `5` auf die inzwischen leere obere zweite Zelle (`Save 7120`).

**Ergebnis `FMGAA` (`4b5d7567af44`):**

- `Save 7115: 1 -> 0`, `Save 7111: 0 -> 1` (Verschieben von `c0` auf ein leeres Feld)
- `Save 7120: 2 -> 5`, `Save 7135: 5 -> 2` (Tausch `c1` ↔ `c4`)
- `Save 1276..1280` und `Save 1476..1480` unverändert; `HP` `Save 996+2*c` unverändert.

**Reload `FMGAA` → `FMGAR` (`34faf085bfc3`):** Gitter, `class`, `ID` und `HP` bitidentisch. **0 Fachwrites** im Gitter. Weitere Abweichungen betreffen nur Uhr-/Laufzeitbytes und Akteur-Bewegung außerhalb `7111..7135`.

**Verdikt:** Verschieben eines lebenden Charakters auf ein leeres Feld und Tausch zweier lebender Charaktere auf besetztem Feld sind **known** und nativ bestätigt. Beide Vorgänge liegen in derselben Sitzung, sind aber über die Slotwerte `1` sowie `2`/`5` eindeutig trennbar.

## Randfall: Klick auf leeres Feld

### Lauf `FMGB` → `FMGBA` → `FMGBR` (**mit Patch**)

`FMGB` ist bytegleich zu `FMGA`. Im geöffneten Gitter: `(289, 49)` und `(313, 71)`, beide leere Zellen bei leerem Cursor, danach Schließen.

**Ergebnis `FMGBA` (`4622d952f480`):** `Save 7111..7135` unverändert. Außerhalb nur Laufzeitbytes `Save 45`, `Save 48..49`.

**Reload `FMGBA` → `FMGBR` (`d061fa12355a`):** **0 Fachwrites**; nur `Save 48..49`.

**Verdikt:** Klick auf ein leeres Feld mit leerem Cursor erzeugt **0 Gitterwrites** (`known`, `0x05a4f` verzweigt ohne Schreiben).

## Randfall: toter Charakter `HP == 0`

Statisch prüft der Klickpfad `L_0595d` (`0x059e5..0x05b8f`) keinen HP-Wert. Er liest nur den Zellenwert und unterscheidet leer / belegt. `L_05f26` löscht den Formationsmarker erst im Todesablauf (`0x0601e`), nicht beim bloßen Vorhandensein von `HP == 0`.

### Lauf `FMGC` → `FMGCA` → `FMGCR` (**mit Patch**)

Start **mit Patch** (`FMGC`, `40c88c3f02fc`): gleiche Gitterbelegung wie `FMGA`, zusätzlich `c2 HP` (`Save 1001`) = `0`, Marker `3` bleibt in `Save 7125`. Das ist ein synthetischer Zustand: ein regulärer Stufe-1-Tod hätte den Marker bereits gelöscht.

Klicks: `(289, 27)` nimmt Wert `3` von der oberen mittleren Zelle (`Save 7125`), `(289, 71)` legt ihn auf die untere mittlere leere Zelle (`Save 7121`).

**Ergebnis `FMGCA` (`58586a8d902e`):** `Save 7125: 3 -> 0`, `Save 7121: 0 -> 3`. `c2 HP` bleibt `0`. `class` und `ID` unverändert.

**Reload `FMGCA` → `FMGCR` (`2ace14d0c4d9`):** **0 Fachwrites**; nur `Save 48..49`.

**Verdikt:** Wenn der Marker eines Slots mit `HP == 0` noch im Gitter steht, lässt er sich nativ wie ein lebender Marker auf ein leeres Feld verschieben (`known` für diesen synthetischen Fall). Das natürliche Todeslöschen des Markers ist ein anderer Pfad und wurde hier nicht erneut ausgelöst.

## Party-Führer / Slot 0, `Save 1476+c`, `Save 1276+c`

In allen drei Läufen und ihren Reloads blieben `Save 1276..1280` (`class`) und `Save 1476..1480` (`ID`) unverändert, auch nachdem der Marker von Slot `c0` (Wert `1`) verschoben wurde. Das Verschieben im Gitter ändert also weder die Slot-Identität noch die ID. Ein eigener Party-Führer-Index außerhalb des Gitters wurde in diesen Läufen nicht geschrieben (`known` für die geprüften Felder).

## Abgleich gegen Stand `f2a77b9` (read-only)

| Prüfpunkt | Original (nativ) | Stand `f2a77b9` | Verdikt |
|---|---|---|---|
| Layout `Save 7111..7135` | 25 Bytes, `5*dirb(0x10)+dirb(0x11)`, Wert `c+1` | `src/lib/ishar/ishar2-save-layout.ts:25-33` leitet das Save-Layout generisch aus `IO.IO` ab, ohne Formationssemantik | **TEILWEISE**: Bytes sind über das generische Layout erreichbar, aber ohne Gitterbedeutung |
| Verschieben auf leeres Feld | `L_0595d` `0x05a3f..0x05afd` | kein Treffer in `src/` für `7111`, `0x49e6` oder eine Formationsbedienung | **LÜCKE** |
| Tausch auf besetztem Feld | `0x05b0b..0x05b86` | nicht vorhanden | **LÜCKE** |
| Klick auf leeres Feld | 0 Writes | nicht vorhanden | **LÜCKE** |
| `HP == 0` mit verbliebenem Marker | Marker bleibt verschiebbar | nicht vorhanden | **LÜCKE** |

## Evidenz

| Offset / Stelle | Bedeutung | Evidenz |
|---|---|---|
| `Save 7111..7135` | 5×5-Formationsgitter, `0` leer, `1..5` = Slot+1 | `known` |
| `Save 7111 + 5*dirb(0x10) + dirb(0x11)` | Zuordnung Klickzelle → Byte | `known` |
| `Save 1276+c`, `Save 1476+c` | `class`, `ID`; bei Gitterbedienung unverändert | `known` |
| `MAIN 0x2d16` | transienter Formationscursor, negativer Zellenwert | `known` (statisch) |
| natürlicher Tod löscht Marker | `L_05f26` `0x0601e` | `known` (statisch; hier nicht neu nativ ausgelöst) |
