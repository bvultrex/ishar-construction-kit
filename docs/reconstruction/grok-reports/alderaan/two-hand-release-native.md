# Ishar 2: Zweihand-Reservierung, `-125`-Freigabe, Schildrüstung und U11 — Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit

Stand: 2026-12-29. Reine Original-Verifikation in einer eigenen DOSBox-X-Instanz (Original-Ausführungsdatei, ohne Kampf) gegen den statischen Code-Abgleich im Kit auf `origin/workbench/playable-slice` Commit `d4fa01598c68` (nur lesend per `git show` / `git grep`, kein Checkout, keine native Kit-Abnahme). Alle Läufe erfolgten auf einer getrennten Arbeitskopie **mit Patch** und synthetischen Testwerten; Ausgangswerte des Basis-Saves `S.SAV` (`49c2bb82ca24`) sind nicht direkt abgedruckt, sondern über `SW-THR-1` bis `SW-THR-6` (sowie Hash-Übersicht `SW-THR-7`) referenziert. Jeder Befund ist mit `known`, `suspected` oder `unknown` markiert.

---

## 1. Quellen, Offsets und statisch bestimmte Zweihand-Codes (`known`)

- **Original-Skripte (SHA256-Präfix, 12 Zeichen):**
  - `FRISE.IO`: `27117c124caf` (`L_02c0f`, `L_02e20`, `0x02c6d`, `0x02e32`, `0x02ea1`, `0x02eea`, `0x02f0b`, `L_0315b`, `L_03b98`, `L_03f22`)
  - `PARAM.IO`: `d06a65de1362` (Waffentabelle `T4a08` ab `0x00f58`, 27 Einträge für Codes `-116..-90`)
  - `IO.IO`: `0df1f34cf251` (Save-Abbildung)
  - `MAIN.IO`: `bfab5e917593`
- **Save-Offsets (`known`):**
  - Inventar Figur `c`, Slot `s` (`0..14`): `Save 1036 + 30*c + 2*s` (BE16, `0x2d8e`); Rucksack `s = 0..8`, Hand 9 = `1054 + 30*c`, Hand 10 = `1056 + 30*c` (für `c0`: `1054..1055` bzw. `1056..1057`, Slot 0 = `1036..1037`).
  - Rüstung Figur `c`: `Save 1336 + c` (Byte, `0x2f0e`).
  - Code-16-Akkumulatoren: `Save 10..11` (`0x4c38`) und `Save 12..13` (`0x4c3a`, BE16).
  - Klasse `Save 1276 + c`, HP `Save 996 + 2*c`.
- **Statisch bestimmte Zweihand-Waffencodes (`PARAM.IO` `d06a65de1362`, `T4a08[code + 116][2] mod 10 == 2`, `known`):**
  - Genau 12 Codes aus `-116..-90`: **`-114`, `-113`, `-111`, `-110`, `-106`, `-105`, `-100`, `-98`, `-97`, `-95`, `-92`, `-91`**.
  - Für die synthetischen Läufe wurden `W2 = -114` (sowie `-113` im Zweihand-auf-Zweihand-Kontrolltausch), der Nicht-Stapel `9`, der Schild `-29` (Rüstungsdelta `+A_shield` laut `FRISE L_03f22` `0x03fe0`; konkreter Einzelwert nicht abgedruckt) und Code `16` verwendet.
- **Synthetische Startwerte (mit Patch, Basis `S.SAV` / `SW-THR-1..6`):**
  - Alle vier Prüf-Saves (`THRK`, `THRL`, `THRM`, `THRN`) setzen die Akkumulatoren auf `Save 10..11 = 123`, `Save 12..13 = 456` und den Rüstungswert der getesteten Figuren auf `20`.

---

## 2. Native Original-Ergebnisse (DOSBox-X, mit Patch)

Alle Interaktionen wurden über den Charakterbogen (Direktklicks auf Rucksackslots `0..8` sowie Hand 9 und Hand 10) ausgeführt, unter neuen reinen Buchstaben-Savenamen gespeichert und nach einem vollständigen Neustart der eigenen DOSBox-X-Instanz per Save/Reload (`N -> R`) auf `0` Fachwrites geprüft.

### 2.1 Übersicht der Prüfpunkte (`known`)

| Prüfpunkt | Patch-Start → Ergebnis-Save (mit Patch) | Natives Originalverhalten (DOSBox-X) | Save/Reload `N -> R` nach Neustart | Bewertung |
|---|---|---|---|---|
| **1a: `-125`-Freigabe Hand 9** (`L_03b98` `0x03bb8`) | `THRK` (`01c460c0ee5e`) → `THRKA` (`c9c40275bace`), `c0` | Start `c0` Slot 0 = `9`, Hand 9 = `-114`, Hand 10 = `-125`. Tausch von `9` auf Hand 9 setzt Hand 9 = `9`, **leert Hand 10 `-125 → 0`** (`Save 1056..1057`) und legt `-114` an den Cursor (Kontrollablage in Slot 1: `Save 1038..1039 = -114`). `Save 10/12` unverändert `(123, 456)`. | `THRKA` → `THRKAR` (`e40bf9948b2e`): **0 Fachwrites** (3 Uhr-Bytes, 29 bekannte Akteur-Bytes) | `known` bestätigt |
| **1b: Spiegelfall Hand 10** (`L_03b98` `0x03bde`) | `THRK` → `THRKA`, `c1` | Start `c1` Slot 0 = `9`, Hand 9 = `-125`, Hand 10 = `-114`. Tausch von `9` auf Hand 10 setzt Hand 10 = `9`, **leert Hand 9 `-125 → 0`** (`Save 1084..1085`) und legt `-114` an den Cursor (Kontrollablage in Slot 1: `Save 1068..1069 = -114`). | Teil von `THRKA → THRKAR`: **0 Fachwrites** | `known` bestätigt |
| **1c: Entnahme mit leerem Cursor (`0x02c6d`)** | `THRK` → `THRKA`, `c2` (Hand 9) & `c4` (Hand 10) | `c2` Start `(-114, -125)`: Entnahme von Hand 9 leert Hand 9 (`0`) **und Hand 10 (`-125 → 0`)**, `-114` in Slot 1 abgelegt. `c4` Start `(-125, -114)`: Entnahme von Hand 10 leert Hand 10 (`0`) **und Hand 9 (`-125 → 0`)**, `-114` in Slot 1 abgelegt. | Teil von `THRKA → THRKAR`: **0 Fachwrites** | `known` bestätigt |
| **1d: Zusatzkontrolle Zweihand auf Zweihand** | `THRK` → `THRKA`, `c3` | Start `c3` Slot 3 = `-113`, Hand 9 = `-114`, Hand 10 = `-125`. Tausch von `-113` auf Hand 9 ersetzt Hand 9 = `-113`, reserviert Hand 10 wieder mit `-125` (`L_03b98` vor `0x02ea1`), `-114` in Slot 4 abgelegt. | Teil von `THRKA → THRKAR`: **0 Fachwrites** | `known` bestätigt |
| **2a: Ablehnung Reservierung (`0x02f0b`) Hand 9** | `THRL` (`56effb2125d3`) → `THRLB` (`59713d7a2737`), `c0` | Start `c0` Slot 0 = `-114`, Hand 9 = `0`, Hand 10 = `9`. Aufgenommenes `-114` auf Hand 9 geklickt → **abgelehnt (`0` Handwrites)**, Hände bleiben `(0, 9)`, Cursor bleibt mit `-114` belegt (nachgewiesen durch Kontrollablage in freien Slot 1: `THRL → THRLB` ändert nur die 4 Bytes von Slot 0 → Slot 1). | `THRLB` → `THRLBR` (`a6c9f00c769e`): **0 Fachwrites** (3 Uhr-Bytes) | `known` bestätigt |
| **2b: Ablehnung Spiegelfall Hand 10 + Positivkontrolle** | `THRLB` → `THRLA` (`941569cae6ea`), `c1` & `c4` | `c1` Start Slot 0 = `-114`, Hände `(9, 0)`: Klick auf Hand 10 **abgelehnt (`0` Handwrites)**, Cursor bleibt `-114`, Kontrollablage in Slot 1 belegt (`1066..1069`). `c4` Positivkontrolle mit freien Händen `(0, 0)`: Ablage von `-114` in Hand 10 setzt Hand 10 = `-114` und **reserviert Hand 9 = `-125`** (`0x02eea`, `Save 1174..1177`). | `THRLA` → `THRLAR` (`6b0373ab62ae`): **0 Fachwrites** (2 Uhr-Bytes) | `known` bestätigt |
| **3: Schild (`-29`) und Rüstung (`Save 1336+c`)** | `THRM` (`22b7cd35bbf2`) → `THRMA`..`THRME`, `c0` | Start `c0` Slot 0 = `-29`, Hände `(0, 0)`, Rüstung `Save 1336 = 20`:<br>• `THRMA` (`f5f8be0b2e4b`): Rucksack 0 → Rucksack 4: **`Save 1336 = 20`** (`±0`).<br>• `THRMB` (`a889dc8afcfb`): Rucksack 4 → Hand 9: **`Save 1336 = 20 + A_shield`** (`+A_shield`).<br>• `THRMC` (`a09817e635e3`): Hand 9 → Rucksack 5: **`Save 1336 = 20`** (`-A_shield`, sinkt wieder).<br>• `THRMD` (`ccc242aaf100`): Rucksack 5 → Hand 10: **`Save 1336 = 20 + A_shield`** (`+A_shield`).<br>• `THRME` (`4cc15536fec0`): Hand 10 → Rucksack 6: **`Save 1336 = 20`** (`-A_shield`, sinkt wieder). | Alle 5 Reloads (`THRMAR` `1aef68f901cb`, `THRMBR` `93ba7db9c03c`, `THRMCR` `e06d0fe5e7ad`, `THRMDR` `b8ca69e0c9bf`, `THRMER` `9689e9849789`): jeweils **0 Fachwrites** (2–3 Uhr-Bytes) | `known` bestätigt |
| **4: U11 — Gehaltenes `16` auf Zweihandwaffe mit `-125` daneben** | `THRN` (`cdaf9c1acb5b`) → `THRNA` (`eee00f7ae0cd`), `c0` & `c1` | `c0` Start Slot 0 = `16`, Hände `(-114, -125)`: Klick mit gehaltenem `16` auf Hand 9 leert **Hand 10 `-125 → 0`** (`L_03b98`), schreibt **Hand 9 `= 16`** (`L_0315b`), legt **`-114` an den Cursor** (Kontrollablage in Slot 1).<br>`c1` Spiegelfall Start Slot 0 = `16`, Hände `(-125, -114)`: Klick mit gehaltenem `16` auf Hand 10 leert **Hand 9 `-125 → 0`**, schreibt **Hand 10 `= 16`**, legt **`-114` an den Cursor** (Kontrollablage in Slot 1).<br>**`Save 10..11 = 123` und `Save 12..13 = 456` bleiben in beiden Fällen unverändert**; Rüstung bleibt `20`. | `THRNA` → `THRNAR` (`feab667463e2`): **0 Fachwrites** (3 Uhr-Bytes) | `known` bestätigt |

### 2.2 U11-Detailbefund (`known`)

Im Original (`FRISE.IO` `27117c124caf`) löst gehaltenes Code `16` auf einer Zweihandwaffe (`-114`) mit `-125` in der Nachbarhand keinen Code-16-Effektzweig aus, weil `0x03046` den **alten Slotcode** (`loc100 == 16`), nicht den Cursor prüft:

1. `0x02e2e` → `L_03580`: Cursor `16` ist kein Stapel → kein Zählerwrite.
2. `0x02e32` → `L_03b98`: leert die Gegenhand (`-125 → 0`), symmetrisch für Ziel Hand 9 (leert Hand 10) und Ziel Hand 10 (leert Hand 9).
3. `0x02e36`: Cursor `16` liegt nicht in `-116..-90` → keine neue Zweihand-Reservierung.
4. `0x03012` → `0x03046` → `L_0315b`: regulärer Nicht-Stapel-Tausch; Zielhand erhält `16`, Cursor erhält `-114`, `Save 10..11` und `Save 12..13` werden nicht geschrieben (`THRN → THRNA`: exakt 14 Inventar-Diff-Bytes für `c0` und `c1` plus 2 Uhr-Bytes, 0 Bytes außerhalb).

---

## 3. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

Dieser Abschnitt stellt das nativ geprüfte Originalverhalten (DOSBox-X) dem **statischen Code-Abgleich im Kit** auf Commit `d4fa01598c68` gegenüber. Es wurde keine Kit-Runtime ausgeführt und keine native Kit-Abnahme durchgeführt.

| Prüfpunkt | Original nativ (DOSBox-X) | Statischer Code-Abgleich im Kit (`d4fa01598c68`) | Statisches Urteil |
|---|---|---|---|
| **1a/1b: `-125`-Freigabe bei Ablage/Tausch (Hand 9 & Hand 10)** | `L_03b98` leert die jeweils andere Hand (`-125 → 0`); bei Zweihand auf Zweihand erneute Reservierung `-125`. | `src/lib/ishar/original-hand-runtime.ts:40–43` delegiert Nicht-Stapel-Handziele an `placeOriginalInventoryItem` (`src/lib/ishar/original-inventory-runtime.ts:42–63`). Dort berechnet Z. `50` `other = slot === 9 ? 10 : 9`, und Z. `57` schreibt `twoHanded ? -125 : 0` nach `other`, wenn `twoHanded || person.slots[other] === -125`. Für Stapel-/gemischte Pfade spiegelt `original-hand-runtime.ts:28–29,56,65` dieselbe Freigabe. | **Übereinstimmung (statisch, `known`)** |
| **1c: Entnahme mit leerem Cursor (`0x02c6d`)** | Entnahme aus Hand 9 oder Hand 10 nullt den Quellslot und löscht `-125` in der Gegenhand; `-125` selbst ist nicht entnehmbar. | `src/lib/ishar/original-inventory-runtime.ts:22–34` (`takeOriginalInventoryItem`): Z. `25` lehnt `-125` ab, Z. `27` nullt den Quellslot, Z. `28–30` setzen bei `slot >= 9` die Gegenhand `other` von `-125` auf `0`. | **Übereinstimmung (statisch, `known`)** |
| **2: Ablehnung Reservierung (`0x02f0b`)** | Belegte Gegenhand (`!= 0 && != -125`) führt zu `0` Writes; Cursor bleibt unverändert belegt. | `src/lib/ishar/original-weapon-profile.ts:10–34` extrahiert `T4a08` ab `PARAM.IO` `0x00f58` (`type % 10 === 2` für `-116..-90`). `original-inventory-runtime.ts:50–51` und `original-hand-runtime.ts:56–57` brechen mit `return null` vor jeder Byte-Kopie ab; UI-Aufrufer (`src/routes/playtest.tsx:983–984,1000–1001`) behalten `originalHeld` bei `null` unverändert. | **Übereinstimmung (statisch, `known`)** |
| **3: Schild (`-29..-26`) und Rüstung (`Save 1336+c`)** | Schild `-29` in Hand 9 oder 10 erhöht `Save 1336+c` um `+A_shield` (`20 → 20 + A_shield`); Entnahme senkt um `-A_shield` (zurück auf `20`); Rucksack `0..8` ändert `Save 1336+c` nicht. | `src/lib/ishar/original-inventory-runtime.ts:8–9` bildet die Schild-Rüstungstabelle für `-29..-26` deckungsgleich zu `FRISE L_03f22` ab (Einzelwerte hier nicht abgedruckt). Ablage in Hand `9/10` (`original-inventory-runtime.ts:54–61`, `original-hand-runtime.ts:7,79`) addiert/tauscht Rüstung an Offset `1336 + carrier` (`original-commerce.ts:4`); Entnahme aus Hand `9/10` (`original-inventory-runtime.ts:28,31`) subtrahiert `originalItemArmour(id)` mod `256`. Rucksackpfade (`original-hand-runtime.ts:44–46`, `original-inventory-runtime.ts:54` bei `handSlot === undefined`) schreiben `1336 + carrier` nicht. | **Übereinstimmung (statisch, `known`)** |
| **4: U11 — Gehaltenes `16` auf Zweihandwaffe mit `-125`** | Leert Gegenhand (`-125 → 0`), legt `16` in Zielhand, legt Zweihandwaffe an den Cursor, lässt `Save 10/12` und Rüstung unverändert (Hand 9 und Hand 10). | `src/lib/ishar/original-inventory-runtime.ts:6–7` schließt `code === 16` in `simpleOriginalInventoryCode` / `transferableOriginalInventoryCode` ein. Damit akzeptieren `takeOriginalInventoryItem` (Z. `25`) sowie `placeOriginalHandItem` → `placeOriginalInventorySlotItem` (`original-hand-runtime.ts:16–43,84–87`) gehaltenes `16`; Z. `26` greift nur für `old === 16 && incomingStack`, sodass Nicht-Stapel `16` auf `old = -114` über `placeOriginalInventoryItem` (`original-inventory-runtime.ts:42–63`) regulär tauscht: Zielhand `= 16` (Z. `53`), Gegenhand `-125 → 0` (Z. `57`), Rückgabe `held: -114` (Z. `62`), `Save 10/12` unberührt. | **Übereinstimmung (statisch, `known`)** |

---

## 4. Ungültige / exploratorische Versuche

Folgende frühe Zwischenversuche aus der Kalibrierungs- und Sondenphase wurden nicht für die Abnahme gewertet und nicht überschrieben:

- **Exploratorische Saves `THRPROBE` (`1b4674d5bdaf`) und `THRX` (`f57182caedbd`):** aus frühen Sonden zur Fenster-/Koordinatenkalibrierung und Handpanel-Klickpunkten; ersetzt durch die kontrollierten Charakterbogen-Läufe `THRK`–`THRN`.
- **Fehlgeschlagener Speicherversuch `THRAA`:** nicht angelegt, weil beim Öffnen des Speichermenüs noch ein Gegenstand am Cursor hing (das Original sperrt das Speichermenü bei belegtem Cursor).
- **Verworfene Ladeversuche (`THRQ` sowie erster Ladeversuch `THRK`):** Tastatureingaben erreichten das Eingabefeld zeitweise nicht; jeweils abgebrochen bzw. eigene DOSBox-X-Instanz sauber neu gestartet, anschließend vollständig wiederholt.

---

## 5. Abnahmegrenzen und Integrität

**Abgedeckt (`known`):**
- Natives Originalverhalten (DOSBox-X, mit Patch) für `-125`-Freigabe auf Hand 9 und Hand 10 (Tausch, Zweihand-auf-Zweihand-Tausch, Entnahme mit leerem Cursor `0x02c6d`), Reservierungs-Ablehnung `0x02f0b` in beiden Richtungen inkl. Positivkontrolle und Kontrollablage, Schild `-29` in Hand 9/10 gegen Rucksack `0..8` inkl. Anstieg und Absinken von `Save 1336+c`, sowie U11 (gehaltenes `16` auf Zweihandwaffe mit `-125` daneben in beiden Richtungen).
- Vollständige Save/Reload-Prüfung `N -> R` nach DOSBox-X-Neustart für alle 9 gültigen Ergebnis-Saves: durchgehend **0 Fachwrites**.
- Statischer Code-Abgleich gegen Kit-Commit `d4fa01598c68` mit Datei- und Zeilenangaben.

**Nicht abgedeckt (`unknown`):**
- Native Ausführung / Browser-Abnahme des Kits (ausdrücklich nicht Teil dieses Auftrags).
- Übrige 10 Zweihand-Waffencodes neben `-114`/`-113` sowie übrige Schildcodes `-28..-26` nativ (statisch aus `PARAM.IO` `d06a65de1362` bzw. `FRISE.IO` `27117c124caf` abgeleitet).
- Rüstungs-Überlaufverhalten mod `256` bei Werten nahe `0` oder `255` sowie andere Rüstungscodes außerhalb `-29..-26` in Handslots.
- Indirekte Slotwrites auf `-125` außerhalb der geprüften `FRISE.IO`-Pfade.

**Integrität:**
- Alle 311 Originaldateien vorher und nachher per SHA256 geprüft: `diff` leer (bitidentisch).
- Kit-Checkout unverändert (`git status` leer), nichts committet, keine Kerndateien geändert.
- Nur eigene DOSBox-X-Instanz verwendet und anschließend sauber beendet; temporäre Hilfsdateien aufgeräumt.
