# Ishar 2 – Native Gegenprüfung: Taverne Rekrutierung (`TAVERNE.IO` + `FRISE.IO`)

- **Datum:** 2026-12-22 (MEZ)
- **Prüfbasis:** Original Ishar 2 (DOSBox, Taverne `t = 2`, ausschließlich gepatchte Start-Spielstände `SW-TRC1` bis `SW-TRC8`, jeweils mit Neuspeicherung `N` und Reload-Prüfung `R`).
- **Vertragsbasis:** Nachtrag 77 (`quesh/taverne-recruit-contract.md`) sowie Abgleich gegen Kit-Commit `f2a77b9` (privater Kit-Export).
- **Integrität:** Alle 311 Originaldateien vor und nach der Prüfung hash-identisch (Manifest-SHA-256: `a7c5d2895314`). Kein Gesamt-Grün; Verdikt pro Prüfpunkt mit Evidenzlabel (`known` / `suspected` / `unknown`). Keine Original-SAV-Werte, keine Original-Spieltexte, keine Namen. **Hygiene:** Originale NPC-Stammdaten (Klasse, HP, Startgold) und daraus bzw. aus der Original-Rassenmatrix abgeleitete Affinitätswerte sind verallgemeinert; alle gepatchten Startwerte und Befunde bleiben erhalten.

---

## 1. Übersicht der Prüffälle & Verdikte

| Fall | Spielstand-Kette (`Start → N → R`, 12-Zeichen-SHA-256) | Prüfpunkt | Fachdiffs `0→N` | Fachdiffs `N→R` | Verdikt |
|---|---|---|---|---|---|
| **1a** | `SW-TRC1` (`b15903b5dfd5`) → `SW-TRC1N` (`802ae9f8e3c4`) → `SW-TRC1R` (`f9db34d9f7bd`) | Standard-Aufnahme, kostenlos, Unentschieden (`2 == 2`), `L_0194b`-Malus, Pool/ID/`3261`, Formation `7111` | 55 | 0 | `known` (Präzisierung bei `7111` & 27-B-Blöcken) |
| **1b** | `SW-TRC2` (`84dcd6fb4184`) → `SW-TRC2N` (`14fbf04dec6a`) → `SW-TRC2R` (`321afc20f527`) | Ziel-Slot = erster `HP == 0` (toter besetzter Slot `c1`) | 43 | 0 | `known` |
| **1c** | `SW-TRC8` (`ee0f35fdbffc`) → `SW-TRC8N` (`ccf43bb89401`) → `SW-TRC8R` (`f67ac09d2fbe`) | Formations-Gitter `7111` Scan-Reihenfolge (`(r0,c4)` & `(r1,c4)` belegt → `(r2,c4)`) | 41 | 0 | `known` |
| **2a** | `SW-TRC3` (`242a101455d7`) → `SW-TRC3N` (`88c62e1df3c3`) → `SW-TRC3R` (`8e719602d6d9`) | Ablehnung: Party voll (`live_count == 5`, Meldung `-10`) | **0** | 0 | `known` |
| **2b** | `SW-TRC4` (`70d0cf44edda`) → `SW-TRC4N` (`37ce2d3125bb`) → `SW-TRC4R` (`0b9281abdbbe`) | Ablehnung: Abstimmung `yes < no` (`1 < 2`, Meldung `-11`, kein `L_0194b`-Malus) | **0** | 0 | `known` |
| **2c** | `SW-TRC5` (`2f39a4c5a6b3`) → `SW-TRC5N` (`6938cc8f4b56`) → `SW-TRC5R` (`2376326072b8`) | Ablehnung: Spieler bricht Bestätigungsdialog `-12` ab (`yes = 1 == no = 1`) | **0** | 0 | `known` |
| **2d** | `SW-TRC6` (`2516cda67e64`) → `SW-TRC6N` (`ed8a78431aba`) → `SW-TRC6R` (`7edbc795b3a5`) | Ablehnung: Sonder-Guard `cand == 52` ohne lebenden `51` (Meldung `13`) | **0** | 0 | `known` |
| **2e** | `SW-TRC7` (`f18206f16510`) → `SW-TRC7N` (`ae5c985f5b5f`) → `SW-TRC7R` (`9175e2efd984`) | Gegenprobe: `cand == 52` mit lebendem `51` (`+10`-Abstimmungs-Override) | 40 | 0 | `known` |

UI-Klickpfad in allen Fällen: Tavernen-Einstieg, Rekrutierungs-Menü `(280, 131)`, Pool-Slot `p = 0` bei `(32, 24)`, Werte-Dialog bestätigen `(126, 136)`, Abstimmungs-/Bestätigungsdialog `OK (126, 136)` bzw. Abbruch/Schließen `(198, 136)`, Auswahl verlassen `(304, 131)` (nur nötig, solange mindestens ein Slot `class == -1` frei bleibt; bei voller Party verlässt `TAVERNE.IO` das Untermenü automatisch), Taverne verlassen `(287, 60)`. Nicht-fachliche Diffs in allen Läufen betreffen ausschließlich Zeit-/Tick-Bytes (`Save 3, 45, 48, 49`).

---

## 2. Detailergebnisse – Prüfpunkt 1: Standard-Aufnahme

### 2.1 Kostenlos & Gold-Übernahme (`known`)
- In `SW-TRC1` (Startwerte mit Patch: Gold `c0..c3 = [(1, 200), (0, 350), (2, 50), (0, 100)]`, `c4 = (0, 0)`) bleiben die Gold-Felder (`Save 1006+2c`, `1026+2c`) aller bestehenden Slots `c0..c3` nach der Aufnahme **bytegleich unverändert**.
- Der Ziel-Slot `s = 4` übernimmt das NPC-eigene Startgold in `Save 1014..1015` / `1034..1035` (Originalwert aus den NPC-Stammdaten, hier nicht veröffentlicht). Identisches Verhalten in `SW-TRC2`, `SW-TRC7` und `SW-TRC8`.

### 2.2 Abstimmung `yes >= no` inkl. Unentschieden-Annahme (`known`)
- In `SW-TRC1` (Startwerte mit Patch: 4 lebende Slots mit `align = [0, -40, 0, +40]`, `c4` leer) stimmen `c0` und `c2` mit Ja sowie `c1` und `c3` mit Nein (`yes = 2, no = 2`).
- Das **Unentschieden (`2 == 2`) gilt als bestanden** und führt zum Bestätigungsdialog `-12` sowie zur Aufnahme in `s = 4`.

### 2.3 `L_0194b`-Affinitäts-Malus `-10` & Start-Affinitäten (`known`)
- In `SW-TRC1` (Startwerte mit Patch in `Save 7356`: `aff(0,1)=25`, `aff(0,3)=6`, `aff(2,1)=15`, `aff(2,3)=10`, `aff(0,2)=20`, `aff(1,3)=20`, jeweils symmetrisch) ergeben sich nach bestätigter Aufnahme:
  - **Ja-vs.-Nein-Paare (jeweils symmetrisch in `7356+5a+b` und `7356+5b+a`):**
    - `(0,1)`: `25 → 15` (`-10`),
    - `(0,3)`: `6 → 0` (`6 - 10` geklemmt auf `0`),
    - `(2,1)`: `15 → 5` (`-10`),
    - `(2,3)`: `10 → 0` (`-10`).
  - **Gleichstimmer-Paare unverändert:** `(0,2) = 20` (Ja/Ja) und `(1,3) = 20` (Nein/Nein).
- **Symmetrische Start-Affinität des Neuzugangs (`0x0159a`–`0x01636`):** Für alle lebenden Slots inkl. `(s, s)` werden `7356+5a+s` und `7356+5s+a` symmetrisch über `base - 3 * abs(align(a) - align(s))` (vorzeichenbehaftetes Byte, ohne Klemmung auf `>= 0`) beschrieben (in `SW-TRC1` für alle vier lebenden Slots und `(4, 4)` formelgemäß nachgemessen; konkrete Werte hängen von der Original-Rassenmatrix ab und sind hier nicht veröffentlicht).

### 2.4 Ziel-Slot = erster `HP == 0` inkl. totem besetztem Slot (`known`)
- In `SW-TRC2` (Startwerte mit Patch: `c0, c2..c4` lebend mit `HP = 30`, `c1` tot besetzt mit `HP = 0, class = 6, cid = 34, gold = 250`) zählt `c1` nicht zu `live_count` (`4 < 5`), stimmt nicht ab (4 Stimmen) und wird als erster Slot mit `HP == 0` (**`s = 1`**) vollständig mit `cand = 45` überschrieben (`cid: 34 → 45`, `class`, `HP/MaxHP` und Gold aus den NPC-Stammdaten von `cand = 45` übernommen).
- **Transparenz-Hinweis Außenwelt-Rendering:** Bereits beim Laden vor bzw. beim Betreten der Taverne rendert das Spiel den toten Slot `c1` mit leerem Porträt; die native Ziel-Slot-Auswahl `s = 1` und vollständige Überschreibung aller Slot-Felder im persistenten Save ist durch `SW-TRC2 → SW-TRC2N → SW-TRC2R` belegt.

### 2.5 Formations-Gitter `Save 7111` – präzisierte Scan-Reihenfolge (`known`)
- **Präzisierung gegenüber Nachtrag 77 §3.5:** Nachtrag 77 beschreibt den Rückwärts-Scan als `row = 4..0, col = 0..4`. Die native Messung zeigt im 5×5-Save-Block `Save 7111 + 5*row + col` jedoch die **transponierte Achsen-Reihenfolge** (**äußere Schleife `col = 4..0` rückwärts, innere Schleife `row = 0..4` vorwärts**, d. h. Offset-Folge `4, 9, 14, 19, 24, 3, 8, 13, ...`):
  - In `SW-TRC1` (Startwerte mit Patch: `r0..r2 = 0`, `r3 = [3,4,0,0,0]`, `r4 = [1,2,0,0,0]`) wird `s + 1 = 5` in **`Save 7111 + 4`** (`row = 0, col = 4`) geschrieben – nicht in `Save 7111 + 22`.
  - In `SW-TRC8` (Startwerte mit Patch: `(r0, c4) = 1` und `(r1, c4) = 2` belegt, Rest `0`) wird `s + 1 = 3` exakt in **`Save 7111 + 14`** (`row = 2, col = 4`) eingetragen.

### 2.6 Pool-Slot, Charakter-ID, NPC-HP & kopierte Felder (`known` / `suspected`)
- **Pool-Slot (`known`):** `Save 8239 + 8*2 + 0` (`Save 8255`) wechselt bei Aufnahme von `cand` (`45` bzw. `52`) auf `-1` (`0xff`).
- **Charakter-ID & NPC-HP (`known`):** `Save 1476 + s = cand` und `Save 3261 + 2*cand = 0` (in `SW-TRC1/2/8`: `Save 3351 → 0`; in `SW-TRC7`: `Save 3365 → 0`).
- **Charakterfelder (`known`):** Name, Rasse, Klasse, Level, HP/MaxHP, 5 Attribute, Alignment, Gold, `Food = 100` (`1326+s`), `Energie = 100` (`1321+s`), `Flag 111+s`, alle 15 Inventar-Slots `0` (`1036+30s`) sowie klassenabhängige Talent-Bytes (`7546..7735`) werden persistent geschrieben und überstehen den Reload `N → R` ohne Fachdiff.
- **Präzisierung 27-Byte-Blöcke `1341 + 27s` & `7899 + 27s` (`known` Endzustand, `suspected` Ursache):** Entgegen einer reinen Nullung (Nachtrag 77 §3.1) enthalten beide 27-Byte-Blöcke bei den getesteten magiebegabten Klassen (Klassen der Kandidaten `cand = 45` und `cand = 52`) im persistenten Save jeweils **4 Nicht-Null-Bytes** am Blockanfang (vermutlich Spruch-/Klassen-Initialisierung im Anschluss an die Nullung in `L_02151`).

---

## 3. Detailergebnisse – Prüfpunkt 2: Ablehnungsfälle & Sonder-Guard `52`/`51`

- **Party voll (`SW-TRC3`, `live_count == 5`, `known`):** Meldung `-10`, **exakt 0 Fachwrites** (nur 3 Zeitbytes `45, 48, 49`), Reload `SW-TRC3N → SW-TRC3R` 0 Fachdiffs. Nach Schließen der Meldung verlässt `TAVERNE.IO` die Rekrutierungs-Ansicht automatisch.
- **Abstimmung gescheitert (`SW-TRC4`, `yes = 1 < no = 2`, `known`):** Meldung `-11`, **exakt 0 Fachwrites**. Ausdrücklich bestätigt: **kein `L_0194b`-Malus** (alle Affinitäten bleiben bei `25`), Pool-Slot `Save 8255` bleibt `45`, Reload 0 Fachdiffs.
- **Spieler lehnt `-12` ab (`SW-TRC5`, `yes = 1 == no = 1`, `known`):** Trotz bestandener Unentschieden-Abstimmung erzeugt Abbruch am Dialog `-12` **exakt 0 Fachwrites** (kein `L_0194b`-Malus, Pool-Slot `45`, Formation und Slots unverändert), Reload 0 Fachdiffs.
- **Sonder-Guard `cand == 52` ohne lebenden `51` (`SW-TRC6`, `known`):** Bei `Save 8255 = 52` und keinem lebenden Slot mit `Save 1476+c == 51` (selbst bei totem/leerem Slot `c2` mit `cid = 51, HP = 0`) erscheint unmittelbar beim Klick auf den Pool-Slot (noch vor dem Werte-Dialog) Meldung `13` und bricht mit **exakt 0 Fachwrites** ab; Reload 0 Fachdiffs.
- **Gegenprobe `cand == 52` mit lebendem `51` (`SW-TRC7`, `known`):** Mit lebendem `c0` (`Save 1476 = 51`) und extremen Ausrichtungen (`align = -40` bzw. `+40` auf `c0, c1`) stimmen beide Abstimmenden dennoch mit **Ja** (`+10`-Override in der Abstimmung bestätigt). Nach Bestätigung erfolgt reguläre Aufnahme in `s = 2` (`Save 1478 = 52`, `Save 3365 = 0`, `Save 8255 = -1`, `Save 7115 = 3`). Die persistente Start-Affinität in `Save 7356` nutzt dabei **nicht** den `+10`-Override, sondern die reguläre Formel (negative Werte, formelgemäß nachgemessen), genau wie in Nachtrag 77 §2 vs. §3.4 getrennt spezifiziert.

---

## 4. Abgleich mit Kit `f2a77b9` (`known`)

Prüfung im privaten Kit-Export von Commit `f2a77b9`:
- `src/lib/ishar/ishar2-save-layout.ts` deckt die benötigten Save-Bereiche ab; `src/lib/ishar/save-actors.ts` liest `Save 3261 + 2*id`.
- `src/lib/ishar/original-tavern.ts` implementiert in `f2a77b9` ausschließlich den Mahlzeit-Pfad (`feedOriginalTavernParty`, `originalTavernMealPrice`, `payOriginalTavernMeal`).
- **Lücke bestätigt:** Weder `original-tavern.ts` noch ein anderes Modul in `f2a77b9` enthält bisher die Tavernen-Rekrutierung (`TAVERNE L_0091e`, `FRISE` Signal `24`, Abstimmung/`L_0194b`, Charakter-Kopie `L_02151`, Formations-Eintrag `7111` oder Pool-Entfernung `8239`). Bei einer künftigen Umsetzung sind zusätzlich zu Nachtrag 77 die beiden nativen Präzisierungen zu berücksichtigen:
  1. Formations-Scan `Save 7111 + 5*row + col` mit äußerer Spalten-Schleife `col = 4..0` und innerer Zeilen-Schleife `row = 0..4` (Offsets `4, 9, 14, 19, 24, 3, ...`).
  2. Klassenabhängige Initialisierung der beiden 27-Byte-Blöcke `1341 + 27s` und `7899 + 27s` (4 Start-Bytes bei magiebegabten Klassen) statt reiner Nullung.
