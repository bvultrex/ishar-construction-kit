# Ishar 2 – Native Verifikation: Boden-Ablegen & -Aufheben (`SOURIS.IO` / `OBJET.IO`)

**Stand:** 2026-12-26 (Welle 17)
**Gegenstand:** Native DOSBox-X-Verifikation des statischen Vertrags aus Nachtrag 95 (`ground-drop-pickup-contract.md`: Boden-Ablegen Cursor → Welt und Boden-Aufheben Welt → Cursor in `SOURIS.IO` / `OBJET.IO` / `AFFOBJ.IO`) gegen Kit-Commit `f2a77b9` (privater Kit-Export).
**Evidenzstufen:** Alle Befunde tragen ein explizites Label (`known` / `suspected` / `unknown`); es gibt kein pauschales Gesamt-Grün. Alle Läufe wurden **mit Patch** (synthetische Startwerte) und nativem Save/Reload-Check (`N -> R` = 0 Fachwrites, nur Uhr/Ticks) durchgeführt. Sämtliche Ortsangaben sind relativ zur Partyposition `(r, c)` und Blickrichtung `facing` dargestellt.

---

## 1. Rahmen & Integrität

- **Originale (`known`):** 311/311 Originaldateien vor und nach den Läufen bytegleich unverändert (Gesamt-SHA-256-Präfix `a7c5d2895314`).
- **Save-Layout (`known`):**
  - Welt-Item-Tabellen (200 Einträge, Index `id = 0..199`): `Save[336 + id]` (`row`), `Save[536 + id]` (`col`), `Save[736 + id]` (`map`, `0` = nicht am Boden), `Save[8039 + id]` (`facing`).
  - Alchemie-Zustand: `Save 10..11` (`signed16` BE), `Save 12..13` (`signed16` BE).
  - Inventar Figur `c0`: `Save 1036 + 2 * slot` (Rucksack `slot = 0..8`, Hand `slot = 9/10`); Stapelmengen Figur `c0`: `Save 7629..7639` (z. B. `7631` für `-57`, `7633` für `-55`).
- **Verwendete UI-Klickkoordinaten (320×200):**
  - Handpanel Figur `c0` öffnen: `(40, 134)`; Hand 9: `(24, 168)`.
  - Charakterblatt Figur `c0` öffnen: `(32, 193)`; Rucksack `bp0`: `(148, 70)`; schließen: `(244, 108)`.
  - Porträt Figur `c0` (bei geschlossenem Handpanel): `(32, 160)`.
  - 3D-Boden / Frontzelle im Viewport (`x < 256 && y > 72`): `(128, 110)`.

---

## 2. Übersicht der nativen Läufe (alle mit Patch)

| Referenz | Prüfpunkt | Eingang (12) | `N` (12) | `R` (12) | Reload `N -> R` | Evidenz |
|---|---|---|---|---|---|---|
| `SW-GND1` | Drop Code `9` auf `map == 1` (Frontzelle) | `42f763616243` | `6b1dd88c9751` | `452266f0e37a` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND2` | Drop Code `9` auf `map == 3` (`map != 1`, aktuelle Zelle) | `b1287e7f777e` | `14234e1cb1a9` | `efb712d37d8f` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND3` | Kollisions-Gate (`ctstform(512, 0) != -1`, Code `10` am Boden) | `0c83e5d077fd` | `778af35e7b08` | `78acb937812f` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND4A` | Ablehnung negativer Stapelcode `-55` (`q = 3`) | `1b5fdb90710f` | `3d2b6c9e75a1` | `0412dbcc30fb` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND4B` | Ablehnung Nicht-Stapel `-89` (außerhalb Quest-Trigger) | `e09150fe8cbb` | `ef2bf5c5a6f9` | `1d7c35e1a690` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND5` | Pickup Code `9` (3-Feld-Löschung, `Save 8048 = 4` bleibt) | `695202508d4d` | `b8deae0f9513` | `a6a41e2a6cec` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND6` | Pickup Code `25` → Auto-Konvertierung `-57` (`q = 1`) + Drop-Ablehnung | `537b0cb95fd5` | `70f67eb5bc91` | `3d6ef8d1bf3a` | 0 Fachwrites (nur Uhr) | **known** |
| `SW-GND7` | Code `16` Zyklus: Drop (`N1/R1`) → Pickup (`N2/R2`), Erhalt `Save 10..13` | `21d3c7ca73bf` | `7b5d1a6246e6` / `fb360ffded91` | `894836f32c6b` / `cee3fe1c352b` | je 0 Fachwrites (nur Uhr) | **known** |

---

## 3. Prüfpunkt 1: Ablegen auf den Boden (Cursor → Welt)

### 3.1 Positiver Code `9` auf `map == 1` und `map != 1` (`known`)
- **`SW-GND1` (`map == 1`, `facing = 2`, mit Patch):** Startzustand `c0 h9 = 9`, `World[9] = (map=0, row=0, col=0, fac=0)`.
  - Ablauf: Handpanel `(40, 134)` → `c0 h9` `(24, 168)` → Klick auf freien Boden `(128, 110)` → Speichern (`N`) → Reload → Speichern (`R`).
  - Exakte Fachwrites (`Eingang -> N`):
    - `Save[745] (map): 0 -> 1`
    - `Save[345] (row): 0 -> r + 1` (`Delta row = +1`)
    - `Save[545] (col): 0 -> c` (`Delta col = 0`)
    - `Save[8048] (facing): 0 -> 2`
    - `Save[1055] (c0 h9): 9 -> 0`
  - Cursor kehrt auf den Standardpfeil zurück; das Item ist sichtbar auf der Frontzelle gerendert. `N -> R`: 0 Fachwrites (nur Uhrbytes `45, 48, 49`).
- **`SW-GND2` (`map == 3`, `facing = 3`, mit Patch):** Startzustand `c0 h9 = 9`, `World[9] = (0, 0, 0, 0)`.
  - Ablauf identisch zu `SW-GND1`.
  - Exakte Fachwrites auf den Welt-/Inventarfeldern (`Eingang -> N`):
    - `Save[745] (map): 0 -> 3`
    - `Save[345] (row): 0 -> r` (`Delta row = 0`, aktuelle Zelle!)
    - `Save[545] (col): 0 -> c` (`Delta col = 0`, aktuelle Zelle!)
    - `Save[8048] (facing): 0 -> 3`
    - `Save[1055] (c0 h9): 9 -> 0`
  - (Weitere Diffs im laufenden Innen-/Stadt-Tick betreffen ausschließlich reguläre Hintergrund-NPC-Tics/Uhr; `N -> R` zeigt 0 Fachwrites.)
- **Verdikt 1a (`known`):** Vollständig konform zu Nachtrag 95 (`SOURIS.IO 0x008e3`–`0x00a1a`). Auf `map == 1` landet der Drop auf der Frontzelle `(r + dr, c + dc)`, auf `map != 1` auf der aktuellen Zelle `(r, c)`, jeweils als 4-Feld-Write (`736/336/536/8039 + id`) mit anschließendem Cursor-Reset auf `0`.

### 3.2 Kollisions-Gate (`ctstform(512, 0) != -1`) (`known`)
- **`SW-GND3` (`map == 1`, `facing = 2`, mit Patch):** Startzustand `c0 h9 = 9`, auf der Frontzelle `(r + 1, c)` liegt bereits Boden-Item `10` (`Save[746]=1, Save[346]=r+1, Save[546]=c, Save[8049]=2`).
  - Ablauf: Code `9` aus `c0 h9` aufgenommen → Klick direkt auf das vorhandene Boden-Item `10` bei `(128, 110)` → Screenshot belegt, dass Code `9` unverändert am Cursor über Code `10` verbleibt → Rückgabe in `c0 h9` → Speichern (`N`) → Reload (`R`).
  - Ergebnis: **0 Fachwrites** auf allen Welt-Item- und Inventar-Offsets (Code `9` bleibt `(0, 0, 0, 0)`, Code `10` bleibt unverändert auf der Frontzelle). `N -> R`: 0 Fachwrites.
- **Verdikt 1b (`known`):** Bestätigt. Ein bereits unter der Maus liegendes Boden-Objekt (`ctstform(512, 0) != -1`) blockiert den Boden-Drop ohne Schreibzugriff; das gehaltene Item bleibt am Cursor.

### 3.3 Negative Codes: Stapel `-59..-49` und Nicht-Stapel `< 0` (`known`)
- **`SW-GND4A` (Stapelcode `-55`, `q = 3`, mit Patch):** Startzustand `c0 h9 = -55`, `Save[7633] = 3`.
  - Ablauf: Einzelstück (`q = 1`, Rest `2` in `c0 h9`) aufgenommen → Klick auf freien Boden `(128, 110)` → Screenshot belegt, dass `-55` (`q = 1`) am Cursor bleibt → Rückgabe in `c0 h9` → Speichern (`N`) → Reload (`R`).
  - Ergebnis: **0 Fachwrites** (`Eingang -> N` exakt 2 Uhrbytes `45, 49`; `N -> R` exakt 2 Uhrbytes `48, 49`).
- **`SW-GND4B` (Nicht-Stapel `-89`, außerhalb der 7 Quest-Trigger, mit Patch):** Startzustand `c0 bp0 = -89`.
  - Ablauf: Charakterblatt `(32, 193)` → `bp0 (148, 70)` → schließen `(244, 108)` → Klick auf freien Boden `(128, 110)` → Screenshot belegt, dass `-89` unverändert am Cursor verbleibt → Rückgabe über Porträt `c0 (32, 160)` → Speichern (`N`) → Reload (`R`).
  - Ergebnis: **0 Fachwrites** (`Eingang -> N` exakt 2 Uhrbytes `48, 49`; `N -> R` exakt 3 Uhrbytes `45, 48, 49`).
- **Verdikt 1c (`known`):** Bestätigt. Sowohl Stapelcodes (`-59..-49`) als auch Nicht-Stapel-Negativcodes außerhalb der festen Quest-Trigger werden beim Boden-Drop komplett abgelehnt (0 Fachwrites, Cursor bleibt).

---

## 4. Prüfpunkt 2: Aufheben vom Boden (Welt → Cursor)

### 4.1 3-Feld-Löschung und Erhalt von `Save[8039 + id]` (`known`)
- **`SW-GND5` (`map == 1`, `facing = 2`, mit Patch):** Startzustand `c0 h9 = 0`, Boden-Item `9` auf Frontzelle `(r + 1, c)` mit synthetisch gepatchtem `Save[8048] = 4` (`!= 0` und `!= facing`).
  - Ablauf: Klick auf Boden-Item `9` bei `(128, 110)` → Screenshot belegt Code `9` am Cursor → Ablegen in `c0 h9` → Speichern (`N`) → Reload (`R`).
  - Exakte Fachwrites (`Eingang -> N`):
    - `Save[745] (map): 1 -> 0`
    - `Save[345] (row): r + 1 -> 0`
    - `Save[545] (col): c -> 0`
    - `Save[1055] (c0 h9): 0 -> 9`
    - **`Save[8048] (facing)` bleibt unverändert auf `4`!**
  - `N -> R`: 0 Fachwrites (nur Uhrbytes `45, 48, 49`).
- **Verdikt 2a (`known`):** Vollständig konform zu Nachtrag 95 (`SOURIS.IO 0x004a6`–`0x004ba`). Beim Aufheben werden exakt 3 Felder (`736/336/536 + id`) genullt; `Save[8039 + id]` bleibt als Restwert unverändert stehen.

### 4.2 `OBJET.IO`-Auto-Konvertierung & anschließende Drop-Sperre (`known`)
- **`SW-GND6` (`map == 1`, `facing = 2`, mit Patch):** Startzustand `c0 h9 = 0`, positive Welt-ID `25` auf Frontzelle `(r + 1, c)` mit synthetischem `Save[8064] = 3`.
  - Ablauf: Klick auf Boden-Item `25` bei `(128, 110)` → Screenshot zeigt sofort das konvertierte Stapel-Item mit Menge `1` am Cursor → erneuter Klick auf freien Boden `(128, 110)` → Screenshot nach dem Drop-Versuch ist **pixelidentisch** (Item bleibt unverändert am Cursor!) → Ablegen in `c0 h9` → Speichern (`N`) → Reload (`R`).
  - Exakte Fachwrites (`Eingang -> N`):
    - `Save[761] (WorldMap[25]): 1 -> 0`
    - `Save[361] (WorldRow[25]): r + 1 -> 0`
    - `Save[561] (WorldCol[25]): c -> 0`
    - **`Save[8064] (WorldFac[25])` bleibt unverändert auf `3`!**
    - `Save[1054..1055] (c0 h9): 0 -> -57` (`0xffc7`)
    - `Save[7631] (StackQ für -57): 0 -> 1`
  - `N -> R`: 0 Fachwrites (nur Uhrbytes `48, 49`).
- **Verdikt 2b (`known`):** Bestätigt. Welt-ID `25` wird beim Aufheben durch `OBJET.IO` automatisch zu Stapelcode `-57` (`q = 1`) konvertiert und ist ab diesem Moment nicht mehr auf den Boden ablegbar.

### 4.3 Code `16` (Alchemie-Flasche): Voller Zyklus mit Erhalt von `Save 10..13` (`known`)
- **`SW-GND7` (`map == 1`, `facing = 2`, mit Patch):** Startzustand `c0 bp0 = 16`, synthetisch gepatcht `Save 10 = 1234`, `Save 12 = 5678`, `World[16] = (0, 0, 0, 0)`.
  - **Phase 1 (Boden-Drop → Save `N1` → Reload `R1`):** Entnahme aus `c0 bp0` und Ablegen auf freien Boden (Beobachtung: der Schließklick `(244, 108)` liegt bereits im Viewport `x < 256 && y > 72` und löst unmittelbar den Boden-Drop auf die Frontzelle aus).
    - Fachwrites `Eingang -> N1`: `Save[752]: 0 -> 1`, `Save[352]: 0 -> r + 1`, `Save[552]: 0 -> c`, `Save[8055]: 0 -> 2`, `Save[1037] (c0 bp0): 16 -> 0`.
    - **`Save 10 = 1234`, `Save 12 = 5678` unverändert.**
    - Reload-Check `N1 -> R1`: 0 Fachwrites (nur Uhrbytes `45, 48, 49`).
  - **Phase 2 (Aufheben nach Reload → Porträt-Drop in `c0` → Save `N2` → Reload `R2`):** Klick auf Boden-Item `16` `(128, 110)` (Screenshot belegt Code `16` am Cursor) → Klick auf Porträt `c0 (32, 160)` → Speichern (`N2`) → Reload (`R2`).
    - Fachwrites `N1 -> N2`: `Save[752]: 1 -> 0`, `Save[352]: r + 1 -> 0`, `Save[552]: c -> 0`, `Save[1037] (c0 bp0): 0 -> 16`; **`Save[8055]` bleibt unverändert `2`**.
    - **`Save 10 = 1234`, `Save 12 = 5678` über alle fünf Stände (`Eingang`, `N1`, `R1`, `N2`, `R2`) bitgenau erhalten.**
    - Reload-Check `N2 -> R2`: 0 Fachwrites (nur Uhrbytes `48, 49`).
- **Verdikt 2c (`known`):** Bestätigt. Code `16` durchläuft den vollständigen Zyklus Boden-Drop → Save → Reload → Pickup → Inventar → Save → Reload ohne jeden Verlust von `Save 10..13`.

---

## 5. Prüfpunkt 3: Abgleich gegen Kit-Commit `f2a77b9` (`known`)

Geprüft direkt am privaten Kit-Export von Commit `f2a77b9`:

| Modul / Funktion (`f2a77b9`) | Native Evidenz | Befund im Kit `f2a77b9` | Status |
|---|---|---|---|
| `save-world-items.ts` (`readSaveWorldItems`, `worldItemViewCandidate`) | 4 Tabellen `336/536/736/8039 + id`, `map`-Filter, `facing`-Filter für `map != 1`, Scan `id <= 110` | Stimmt byte- und offsetgenau mit den nativen Writes überein. | **passt** (`known`) |
| `original-ground-runtime.ts` — `pickOriginalGround` (Z. 28–34) | `SW-GND5/6/7`: 3-Feld-Löschung (`336/536/736 -> 0`), `8039 + id` bleibt stehen; `SW-GND6`: Auto-Konvertierung `25 -> -57` (`q = 1`); `SW-GND7`: Code `16` | 3-Feld-Löschung mit Erhalt von `8039 + id` stimmt exakt. **Abweichungen:** (1) harte Whitelist `[9, 10]` in `originalGroundSprites` / `originalGroundPickupBounds` schließt **Code `16`** und alle übrigen IDs `1..110` aus; (2) `originalGroundSprites` bricht für `view.map !== 1` pauschal mit `[]` ab; (3) keine `OBJET.IO`-Auto-Konvertierungen (z. B. `25 -> -57`). | **Lücke** (`known`) |
| `original-ground-runtime.ts` — `dropOriginalGround` (Z. 39–48) | `SW-GND1`: `map == 1` Frontzelle; `SW-GND2`: `map != 1` aktuelle Zelle `(r, c)`; `SW-GND4A/4B`: negative Codes abgelehnt; `SW-GND7`: Code `16` ablegbar | 4-Feld-Write auf Frontzelle für `map == 1` und Ablehnung negativer Codes stimmen. **Abweichungen:** (1) harte Whitelist `[9, 10]` blockiert **Code `16`**; (2) `view.map !== 1` liefert `null` statt Ablage auf aktueller Zelle `(r, c)`; (3) kein `SOURIS`-Entitäts-Sonderpfad für Code `16`; (4) strenger Fail-Closed-Guard bei `336/536/736 != 0` statt blindem Überschreiben (bewusster Duplikatschutz). | **Abweichung / Lücke** (`known`) |
| `original-inventory-runtime.ts` & `playtest.tsx` | `SW-GND7`: Code `16` kann aus `bp0` entnommen und per Porträt-Drop zurückgelegt werden | `transferableOriginalInventoryCode(16) === false` blockiert die Inventar-Entnahme und -Rückgabe von Code `16` bereits vor dem Boden-Drop/Pickup. | **Lücke** (`known`) |

---

## 6. Offene Punkte & Grenzen

- Die sieben festen negativen Quest-Trigger aus `SOURIS.IO L_00a1f` sowie die zwei rezeptspezifischen 3D-Entitäts-Sonderpfade für Code `16` (`T3d2e == 41 / 25`) waren nicht Bestandteil der nativen Prüfpunkte dieser Welle und bleiben gegenüber dem statischen Vertrag nativ ungeprüft (`unknown` im nativen Scope; statisch in Nachtrag 95 beschrieben).
- Alle 3 geforderten Prüfpunkte aus Welle 17 sind nativ mit Save/Reload-Check abgeschlossen (`known`).
