# Ishar 2 – Native Verifikation: `OBJET.IO`-Pickup-Konvertierung (Bereich `61..80`)

**Stand:** 2026-12-29 (Welle 19)
**Gegenstand:** Native DOSBox-X-Probe des statischen Vertrags aus Nachtrag 105 (`objet-pickup-conversion-contract.md`: `OBJET.IO`-Umwandlung beim Aufheben von Welt-IDs aus der Bodentabelle, Schwerpunkt `68 -> -49` ×16 sowie Stichproben aus `61..80`) gegen Kit-Commit `d4fa015` (privater Kit-Export, nur statischer Abgleich, keine native Kit-Abnahme).
**Evidenzstufen:** Jeder Befund trägt ein explizites Label (`known` / `suspected` / `unknown`); es gibt kein pauschales Gesamt-Grün. Alle 8 Durchläufe wurden **mit Patch** (synthetische Startwerte) und nativem Save/Reload-Check (`N -> R` = 0 Fachwrites, ausschließlich Uhr/Ticks) ausgeführt. Alle Ortsangaben sind relativ zur Partyposition `(r, c)` und Blickrichtung `facing` dargestellt.

---

## 1. Rahmen, Integrität & Save-Layout

- **Originale (`known`):** 311/311 Originaldateien vor Beginn und nach Abschluss aller Läufe bytegleich unverändert (Prüfsummen-Präfix `a7c5d2895314`).
- **Save-Layout (`known`):**
  - Welt-Item-Tabellen (Index `id = 0..199`): `Save[336 + id]` (`row`), `Save[536 + id]` (`col`), `Save[736 + id]` (`map`, `0` = nicht am Boden), `Save[8039 + id]` (`facing`).
  - Inventar Figur `c`: `Save[1036 + 30*c + 2*slot]` (`signed16` BE; Rucksack `slot = 0..8`, Hände `slot = 9/10`).
  - Persistente Stapelzähler Figur `c` für Codes `-59..-49`: `Save[7629 + 20*c + (Code + 59)]`; für Code `-49` also `Save[7629 + 20*c + 10]` (`c0`: `Save[7639]`, `c1`: `Save[7659]`).
- **Synthetische Ausgangslage aller Läufe (mit Patch):** Party auf `map == 1` an relativer Ausgangszelle `(r, c)` mit Frontzelle `(r + dr, c + dc)`; zu prüfende Welt-ID auf der Frontzelle mit synthetischem Restwert in `Save[8039 + id]` (ungleich aktueller Party-Blickrichtung); Figuren `c0` und `c1` lebendig mit bereinigten Inventar- und Stapelwerten gemäß Testfall.
- **Verwendete UI-Klickkoordinaten (320×200):** Frontzellen-Bodenobjekt `(128, 120)`, Porträt `c0` `(32, 160)`, Porträt `c1` `(96, 160)`, Handpanel `c0` `(40, 134)`, Hand 9 `c0` `(24, 168)`.

---

## 2. Übersicht der nativen Läufe (alle mit Patch)

| Referenz | Prüfpunkt / Szenario (synthetisch, mit Patch) | Eingang (12) | `N` (12) | `R` (12) | Reload `N -> R` | Evidenz |
|---|---|---|---|---|---|---|
| `SW-OBJ1` | 1 Basis: Welt-ID `68` aufheben → `-49` ×16 → Porträt `c0` | `1ab53bbccd2f` | `599ed2f37dac` | `7dfde7d4f599` | 0 Fachwrites | **known** |
| `SW-OBJ2` | 1 Randfall a1: Cursor belegt (Code `9`), Klick auf Boden-`68` | `87de565ffff5` | `c0c2b9a7b6a6` | `01b62731fa99` | 0 Fachwrites | **known** |
| `SW-OBJ3` | 1 Randfall a2: Hand 9 belegt (Code `9`), `68 -> -49` ×16 auf Hand 9 | `87de565ffff5` | `e2177755762e` | `8aac70958c71` | 0 Fachwrites | **known** |
| `SW-OBJ4` | 1 Randfall b1: `c0` hat `-49` ×10 (nahe Cap `20`) + `68 -> -49` ×16 | `3374dcd9ac06` | `239bea2adf71` | `9ea1c4bddcf2` | 0 Fachwrites | **known** |
| `SW-OBJ5` | 1 Randfall b2: `c0` hat `-49` ×20 (am Cap `20`) + `68 -> -49` ×16 | `0629ab984ecb` | `db7f4d7806cb` | `18c8e072cabc` | 0 Fachwrites | **known** |
| `SW-OBJ6` | 2 Stichprobe: Welt-ID `61` aufheben → `-90` → Porträt `c0` | `f9023bbb9a7e` | `5dd0536bbbc0` | `843c58ab9012` | 0 Fachwrites | **known** |
| `SW-OBJ7` | 2 Stichprobe: Welt-ID `75` aufheben → `-49` ×17 → Porträt `c0` | `4614767f2672` | `35a51c0056a2` | `93cf1759138e` | 0 Fachwrites | **known** |
| `SW-OBJ8` | 2 Stichprobe: Welt-ID `80` aufheben → `-90` → Porträt `c0` | `1b8911fbe713` | `ca30fab37561` | `e6d866285792` | 0 Fachwrites | **known** |

---

## 3. Prüfpunkt 1: Probe `68 -> -49` ×16 und Randfälle (`known`)

### 3.1 Basis-Aufheben und Ablage (`SW-OBJ1`, mit Patch, `known`)
- **Ausgang:** Welt-ID `68` auf Frontzelle `(r + dr, c + dc)` mit synthetischem `Save[8039 + 68] = 3`; `c0` Inventar `0..10` leer, `Save[7639] = 0`.
- **Beobachtung (Screenshot + Save-Diff):**
  - Nach Klick auf das Bodenobjekt `(128, 120)` verschwindet das Bodensprite; der Cursor zeigt das Stapel-Sprite für Code `-49` mit der angezeigten Menge **`16`**.
  - Nach Porträt-Klick `c0` `(32, 160)` und Speichern (`N`) treten exakt folgende 6 Fach-Bytes auf (plus 3 Uhr/Tick-Bytes):
    - Boden-Löschung (3 Felder): `Save[336 + 68] -> 0`, `Save[536 + 68] -> 0`, `Save[736 + 68] -> 0`.
    - **`Save[8039 + 68]` (`facing`) bleibt unverändert auf `3`.**
    - Inventar `c0`: `Inv[c0, s0]` (`Save[1036..1037]`): `0 -> -49` (`0xffcf`).
    - Persistenter Stapelzähler `c0`: `Save[7629 + 20*0 + 10]` (`Save[7639]`): `0 -> 16`.
  - Reload `N -> R`: **0 Fachwrites** (nur Uhr/Ticks).
- **Verdikt (`known`):** Bestätigt Nachtrag 105 vollständig: Welt-ID `68` konvertiert beim Aufheben deterministisch zu Code `-49` mit Menge `16`, nullt genau die 3 Bodenkoordinaten bei Erhalt von `Save[8039 + 68]` und schreibt bei Inventarablage `Inv[c0, s0] = -49` sowie `Save[7639] = 16`.

### 3.2 Randfall a1: Cursor bereits belegt beim Aufheben (`SW-OBJ2`, mit Patch, `known`)
- **Ausgang:** Welt-ID `68` auf Frontzelle (`Save[8039 + 68] = 3`), `c0` Hand 9 hält Code `9`.
- **Ablauf & Beobachtung:** Code `9` aus Hand 9 auf den Cursor genommen; Klick auf Frontzelle `(128, 120)` mit belegtem Cursor zeigt im Screenshot unverändert Welt-ID `68` am Boden und Code `9` am Cursor (Kollisions-Gate blockiert Drop, belegter Cursor blockiert Pickup). Nach Zurücklegen von Code `9` in Hand 9 liefert der Save-Diff gegenüber Eingang **0 Fachwrites** (nur 2 Uhr/Tick-Bytes); `68` bleibt vollständig unverändert in der Bodentabelle. Reload `N -> R`: **0 Fachwrites**.

### 3.3 Randfall a2: Zielslot Hand 9 belegt bei Ablage von `-49` ×16 (`SW-OBJ3`, mit Patch, `known`)
- **Ausgang:** Welt-ID `68` auf Frontzelle (`Save[8039 + 68] = 3`), `c0` Hand 9 belegt mit Code `9`, `bp0` leer, `Save[7639] = 0`.
- **Ablauf & Beobachtung:**
  - Aufheben von `68` erzeugt `-49` ×16 am Cursor und nullt die 3 Bodenfelder (`Save[8039 + 68]` bleibt `3`).
  - Klick auf die **belegte Hand 9** im geöffneten Handpanel führt einen **vollständigen Slot-Swap** aus: `-49` mit Menge `16` wird direkt in Hand 9 abgelegt (`Inv[c0, s9]: 9 -> -49`, `Save[7639]: 0 -> 16`), während **Code `9` auf den Cursor wechselt**.
  - Der anschließende Porträt-Klick auf `c0` legt den nun am Cursor gehaltenen Code `9` in `Inv[c0, s0]: 0 -> 9` ab, sodass der Cursor leer ist und gespeichert werden kann.
  - Reload `N -> R`: **0 Fachwrites**.

### 3.4 Randfall b1: Vorhandener `-49`-Stapel nahe Cap `20` (`SW-OBJ4`, mit Patch, `known`)
- **Ausgang:** `c0` hält bereits `Inv[c0, s0] = -49` mit `Save[7639] = 10` (Restkapazität `10` bis Cap `20`); `c1` leer; Welt-ID `68` auf Frontzelle (`Save[8039 + 68] = 3`).
- **Ablauf & Beobachtung:**
  - Aufheben von `68` erzeugt `-49` ×16 am Cursor (3-Feld-Nullung Boden, `Save[8039 + 68]` bleibt `3`).
  - Klick auf Porträt `c0` führt einen **Teil-Transfer bis exakt Cap `20`** durch: `Save[7639]` steigt `10 -> 20` (+10 aufgenommen), es wird kein zweiter `-49`-Slot in `c0` angelegt, und **der exakte Überlauf-Rest `6` bleibt am Cursor** (visuell im Screenshot bestätigt).
  - Ablage des Cursor-Rests auf Porträt `c1` bestätigt die exakte Restmenge bytegenau im Save: `Inv[c1, s0]: 0 -> -49`, `Save[7659]: 0 -> 6`.
  - Reload `N -> R`: **0 Fachwrites**.

### 3.5 Randfall b2: Vorhandener `-49`-Stapel bereits am Cap `20` (`SW-OBJ5`, mit Patch, `known`)
- **Ausgang:** `c0` hält bereits `Inv[c0, s0] = -49` mit `Save[7639] = 20` (exakt am Cap, `bp1..8` leer); `c1` leer; Welt-ID `68` auf Frontzelle (`Save[8039 + 68] = 3`).
- **Ablauf & Beobachtung:**
  - Aufheben von `68` erzeugt `-49` ×16 am Cursor (3-Feld-Nullung Boden, `Save[8039 + 68]` bleibt `3`).
  - Klick auf Porträt `c0` **lehnt vollständig ab**: `c0` bleibt ohne jeden Write unverändert (`Save[7639] = 20`, kein zweiter `-49`-Slot in `bp1..8`), und **alle `16` Einheiten bleiben am Cursor** (visuell im Screenshot bestätigt).
  - Ablage auf Porträt `c1` bestätigt die ungeschmälerte Cursor-Menge bytegenau im Save: `Inv[c1, s0]: 0 -> -49`, `Save[7659]: 0 -> 16`.
  - Reload `N -> R`: **0 Fachwrites**.

---

## 4. Prüfpunkt 2: Stichproben aus `61..80` (`known`)

Alle drei nativen Stichproben bestätigen Queshs deterministische `oprnd`-Tabelle aus Nachtrag 105 exakt (inklusive der berechneten Menge für ID `75`):

| Lauf | Welt-ID | Erwartung (Nachtrag 105) | Nativ beobachtet (Cursor + Save-Diff) | Boden-Writes | `Save[8039 + id]` | Reload `N -> R` | Evidenz |
|---|---|---|---|---|---|---|---|
| `SW-OBJ6` | `61` | `-90` (kein Stapel) | `Inv[c0, s0]: 0 -> -90` (`0xffa6`), **0 Stapel-Writes** | `397/597/797 -> 0` | bleibt `4` | 0 Fachwrites | **known** |
| `SW-OBJ7` | `75` | `-49` ×17 | `Inv[c0, s0]: 0 -> -49` (`0xffcf`), `Save[7639]: 0 -> 17` | `411/611/811 -> 0` | bleibt `1` | 0 Fachwrites | **known** |
| `SW-OBJ8` | `80` | `-90` (kein Stapel) | `Inv[c0, s0]: 0 -> -90` (`0xffa6`), **0 Stapel-Writes** | `416/616/816 -> 0` | bleibt `3` | 0 Fachwrites | **known** |

- **Einordnung (`known`):** Für die vier nativ geprüften Welt-IDs `61`, `68`, `75` und `80` sind sowohl die Verzweigung (`-90` vs. `-49`) als auch die unterschiedlichen Mengen (`16` bei ID `68`, `17` bei ID `75`) nativ bestätigt; die übrigen 16 IDs in `61..80` bleiben ohne eigene native Probe auf der statischen Vertragsstufe (`suspected` bzgl. nativer Laufzeit, statisch aus Formel hergeleitet).

---

## 5. Prüfpunkt 3: Statischer Kit-Abgleich gegen `d4fa015` (`known`)

Nur statische Quelltextprüfung auf privatem Kit-Export von `workbench/playable-slice` (`d4fa015`); **keine native Kit-Abnahme**.

| Kit-Modul / Stelle | Befund gegen native Evidenz | Status |
|---|---|---|
| `original-ground-runtime.ts` (`originalGroundSprites`, `pickOriginalGround`) | Beschränkt Boden-Sprites und Pickup strikt auf IDs `[9, 10]` bei `map === 1`. `pickOriginalGround` nullt korrekt `336/536/736 + id` und belässt `8039 + id`, führt aber **keinerlei `OBJET.IO`-Konvertierung** durch (weder `61..80 -> -90 / -49`, noch deterministische `oprnd`-Menge `T4bbc[10]`, noch die übrigen Umwandlungsbereiche aus Nachtrag 105). | **Lücke (`known`)** |
| `save-world-items.ts` (`readSaveWorldItems`, `worldItemViewCandidate`) | Liest alle 200 Einträge (Sichtbarkeitsgrenze `id <= 110`) ohne Code-Umwandlung — entspricht der reinen Bodentabellen-Leseschicht. | **Konform (`known`)** |
| `playtest.tsx` (Bodenklick) | Übergibt nach `pickOriginalGround` direkt `{ id: sprite.id }` als gehaltenes Objekt ohne Konvertierungsschritt oder Cursor-Menge. | **Lücke (`known`)** |
| `original-stack-runtime.ts` (`receiveOriginalStackItem`) | Bildet Porträt-Aufnahme für `-49` mit Cap `20`, Merge in bestehenden Slot, Teil-Transfer mit Rest `remaining` am Cursor (`SW-OBJ4`) und Ablehnung bei vollem Stapel (`SW-OBJ5`) vertragsgemäß ab. | **Konform (`known`)** |
| `original-hand-runtime.ts` (`placeOriginalInventorySlotItem`) | Bildet den Slot-Swap eines eingehenden `-49`-Stapels mit einer belegten Nicht-Alchemie-Hand (`Code 9`, `SW-OBJ3`) inklusive Rückgabe von `{ id: 9 }` an den Cursor vertragsgemäß ab; `original-inventory-runtime.ts` deckt `-90` über `originalWeaponCode` (`-116..-90`) ab. | **Konform (`known`)** |

**Zusammenfassung Kit-Lücke (`known`):** Sobald der Boden-Pickup im Kit über `[9, 10]` hinaus für weitere Welt-IDs (insbesondere `61..80`) geöffnet wird, fehlt aktuell die gesamte `OBJET.IO`-Aufhebe-Konvertierung (Zielcode-Mapping plus deterministische `oprnd`-Menge für `-49`), während die nachgelagerten Inventar-, Hand- und Stapel-Laufzeiten für `-49` (Cap `20`, Teil-Transfer, Hand-Swap) und `-90` bereits passen.

---

## 6. Abnahmegrenzen

- Alle 8 Läufe sind synthetische Patch-Läufe auf `map == 1` (Frontzelle) in der eigenen Originalkopie; kein regulärer Durchspiel-Beleg ohne Patch.
- Nativ verifiziert wurden die Welt-IDs `61`, `68`, `75` und `80`; die übrigen 16 IDs im Bereich `61..80` sowie andere Konvertierungsbereiche aus Nachtrag 105 (z. B. `1`, `7`, `11..15`, `23..24`, `30..34`, `35..60`, Sonder-IDs `151..160`) wurden in dieser Welle nicht erneut nativ angesteuert (`unknown` / statisch aus Nachtrag 105).
- Bei `SW-OBJ3` wurde der Hand-Swap mit einer nicht-stapelbaren, einhändigen Belegung (`Code 9`) geprüft; belegte Hand mit Zweihandwaffe (`-125`), bestehendem anderen Stapel oder Alchemie-Flasche (`Code 16`) war nicht Gegenstand dieses Laufs.
- Der Kit-Abgleich gegen `d4fa015` ist rein statisch; es erfolgte keine native oder Browser-Abnahme des Kits.
