# Ishar 2 – Native DOSBox-Gegenprüfung: Heil-, Entgiftungs- & Wiederbelebungs-Zauber in `GESORT.IO` (Welle 14)

- **Gegenstand:** Native Verifikation der Party-Zauber `1`, `4`, `9`, `10` und `20` in `GESORT.IO` (`71f842f2a804`) samt den aufgerufenen `FRISE.IO`-Signalen `32` und `33` im originalen Ishar 2 (DOSBox) gegen Nachtrag 86 (`gesort-heal-cure-contract.md`) und Kit-Commit `f2a77b9`.
- **Methodik:** Alle relevanten Startwerte explizit **mit Patch** auf einer sauberen Spielstand-Basis gesetzt (keine unbereinigten Original-Stammdaten oder Base-Save-Werte im Bericht); je Fall nativer Durchlauf, Neuspeicherung (`N`) und Save/Reload-Gegenprobe (`R`) mit Byte-Diff über alle 8359 Save-Bytes.
- **Hygiene:** Konkrete Klassen-IDs der Magie-/Nicht-Magieklassen und Klassen-Startzauber (IDs/Stärken) sind generalisiert; belegt bleibt nur, dass bei Magieklassen 4 Startzauber neu gesetzt werden, bei Nicht-Magieklassen 0.
- **Originale (311 Dateien):** Vorher- und Nachher-Prüfsumme identisch (`a7c5d2895314`).

---

## 1. Verdikt-Übersicht je Prüfpunkt

| # | Prüfpunkt | Spielstände | Verdikt | Kurzbefund |
|---|---|---|---|---|
| **1a** | Spruch `1` Heilung Einzelziel (unter Cap) + MP-Abzug | `SW-GSR1` | `known` | Lebendes Ziel (`HP > 0`) wird im erwarteten Formelbereich geheilt (`10 → 18`, MaxHP `50`); Caster-Energie sinkt um `3 * power = 6` (`30 → 24`); reload-stabil. |
| **1b** | Spruch `1` MaxHP-Clamp + MP-Pre-Check `0 < mp < 3*power` | `SW-GSR2` | `known` | Bei `mp = 2 < 3 * 2 = 6` wirkt der Zauber dennoch, heilt `48 → 50` (harter Clamp auf MaxHP `50`) und klemmt `Save 1321+c` auf `max(0, 2 - 6) = 0`. Exakt 4 geänderte Bytes (2 Fachbytes + 2 Uhr-Bytes). |
| **2a** | Spruch `4` Wiederbelebung (Stufe-1-Tod) + Signal `32` in `Save 7111` | `SW-GSR3`, `SW-GSR3B` | `known` | Bei `class != -1 && HP <= 0` setzt Spruch `4` exakt `Save 996+2t = 1`, `Save 986+2t = 0`, `Save 1321+c -= 3*power` (`20 → 11`) und trägt via Signal `32` `t + 1 = 3` an das erste freie `0`-Byte linear ab `Save 7111` ein (bei belegtem `7111+0` und `7111+5` → `7111+1`). Präzisierung: Bei einer wiederbelebten Magieklasse (`SW-GSR3`) werden zusätzlich deren 4 Klassen-Startzauber in `1341+27t`/`7899+27t` neu gesetzt; bei Nicht-Magieklasse (`SW-GSR3B`) 0 Bytes in `1341`/`7899`. |
| **2b** | Spruch `4` Ablehnung: lebendes Ziel (`HP > 0`) | `SW-GSR4` | `known` | Exakt **0 Fachwrites** und **0 MP-Abzug** (`Save 1321+c` bleibt `20`; nur 2 Uhr-Bytes geändert). |
| **2c** | Spruch `4` Ablehnung: geräumter Slot (Stufe 2, `class == -1`) | `SW-GSR5` | `known` | Exakt **0 Fachwrites** und **0 MP-Abzug** (`Save 1321+c` bleibt `20`; nur 2 Uhr-Bytes geändert). |
| **3a** | Spruch `9` Entlähmung (`1256+2t = 0` + Signal `33` Icon `23`) | `SW-GSR6` | `known` | Setzt `Save 1256+2t: 100 → 0`, entfernt Byte `23` aus `[77, 23, 88, 0]` mit Linkskompaktierung zu `[77, 88, 0, 0]` und zieht `3 * 2 = 6` MP (`15 → 9`) ab; reload-stabil. |
| **3b** | Spruch `10` Entgiftung (`1266+2t = 0` + Signal `33` Icon `99`) | `SW-GSR7B` | `known` | Setzt `Save 1266+2t: 5 → 0`, entfernt Byte `99` aus `[77, 99, 88, 0]` mit Linkskompaktierung zu `[77, 88, 0, 0]` und zieht `3 * 1 = 3` MP (`15 → 12`) ab; im Reload keine weiteren Gift-Ticks. |
| **3c** | Spruch `20` Toggle (`0 → 1` und `1 → 0` + Icon `20`) | `SW-GSR8`, `SW-GSR9` | `known` | Beide Richtungen verifiziert: `0 → 1` ergänzt Byte `20` an erster `0` (`[77, 88, 0] → [77, 88, 20]`); `1 → 0` entfernt Byte `20` aus `[77, 20, 88, 0]` mit Linkskompaktierung zu `[77, 88, 0, 0]`; jeweils `-6` MP (`20 → 14`). |
| **4a** | Ablehnung Caster-Energie leer (`Save 1321+c == 0`) | `SW-GSR10` | `known` | Exakt **0 Fachwrites** und **0 MP-Abzug** (nur 2 Uhr-Bytes geändert; reload-stabil). |
| **4b** | Unverbrauchtheit der Caster-Spruch-Slots (`1341` / `7899`) | `SW-GSR1`–`SW-GSR10` | `known` | Über alle 11 wirksamen und abgelehnten Läufe bleiben die Spruch-IDs (`Save 1341+27c`) und Stärkewerte (`Save 7899+27c`) des Casters `c1` durchgängig bit-identisch unverändert. |

---

## 2. Detailergebnisse je Prüfpunkt (alle Startwerte **mit Patch**)

Gemeinsame Patch-Basis aller Läufe: Uhr `Save 44 = 10`, `Save 46 = 5`, `Save 48 = 0`, `Save 1236 = 0`; Caster `c1` (Magieklasse, `HP = 40/50`) mit Spruchbuch Seite `0`, Slots `0..4`: Spruch-IDs `[1, 4, 9, 10, 20]` (`Save 1341+27*1+0..4`) und Stärken `[2, 3, 2, 1, 2]` (`Save 7899+27*1+0..4`). Auslösung jeweils über Zauberbuch-Schaltfläche von `c1` `(119, 132)`, Spruch-Slot auf Seite `0` und Zielporträt.

### 2.1 Spruch `1` – Heilung Einzelziel, MaxHP-Clamp & MP-Pre-Check (`known`)
- **`SW-GSR1` (unter Cap; Reload `SW-GSR1N → SW-GSR1R`):**
  - Start (mit Patch): `c1` (`Level = 3`, `Save 1321+1 = 30`, `power = 2`, Kosten `6`); Ziel `c0` (`HP = 10/50`).
  - Ergebnis (`SW-GSR1N`): `c0.HP: 10 → 18` (`+8`, innerhalb des Formelbereichs `3..18` für `3 × (rnd(6)+1)`), `c1.MP: 30 → 24` (`-6`). `Save 1341` und `Save 7899` unverändert. (Übrige Bytes betreffen ausschließlich Uhr-Tick und Außenwelt-Tabellen.)
  - Reload (`SW-GSR1N → SW-GSR1R`): `c0.HP = 18`, `c1.MP = 24` stabil (nur 2 Uhr-Bytes `off 48, 49`).
- **`SW-GSR2` (MaxHP-Clamp + MP-Pre-Check `0 < mp < 3*power`; Reload `SW-GSR2N → SW-GSR2R`):**
  - Start (mit Patch): `c1` (`Level = 4`, `Save 1321+1 = 2`, `power = 2`, Kosten `6`, also `0 < mp < 3*power`); Ziel `c0` (`HP = 48/50`, minimale Heilung `4` garantiert Überschreitung von `50`).
  - Ergebnis (`SW-GSR2N`, exakt 4 geänderte Bytes gesamt): `off 997` (`c0.HP: 48 → 50`, hart geklemmt auf `MaxHP`), `off 1322` (`c1.MP: 2 → 0`, geklemmt auf `max(0, 2 - 6)`), plus `off 48, 49` (Uhr). `Save 1341` und `Save 7899` unverändert.
  - Reload (`SW-GSR2N → SW-GSR2R`): stabil (nur 3 Uhr-Bytes `off 45, 48, 49`).

### 2.2 Spruch `4` – Wiederbelebung, Signal `32` (`Save 7111`) & Ablehnungen (`known`)
- **`SW-GSR3` & `SW-GSR3B` (Stufe-1-Tod `class != -1 && HP == 0`; Reload `N → R`):**
  - Start (mit Patch): `c1` (`Save 1321+1 = 20`, `power = 3`, Kosten `9`); Ziel `c2` im Stufe-1-Tod (`HP = 0/50`, `XP = 350`; in `SW-GSR3` eine Magieklasse, in `SW-GSR3B` eine Nicht-Magieklasse). Formations-Gitter `Save 7111..7135` gezielt vorbefüllt mit `Save 7111+0 = 1` und `Save 7111+5 = 2` (alle übrigen 23 Bytes `= 0`).
  - Ergebnis `SW-GSR3BN` (exakt 7 geänderte Bytes gesamt):
    - `Save 996+4` (`c2.HP`): `0 → 1`
    - `Save 986+4` (`c2.XP`): `350 → 0`
    - `Save 1321+1` (`c1.MP`): `20 → 11` (`-9`)
    - `Save 7111+1` (`off 7112`): `0 → 3` (`t + 1 = 3`)
    - `off 48, 49` (Uhr). `Save 1341` und `Save 7899` komplett unverändert.
  - Ergebnis `SW-GSR3N` (15 geänderte Bytes): identische Kern-Writes (`HP 0 → 1`, `XP 350 → 0`, `MP 20 → 11`, `off 7112: 0 → 3`), zusätzlich werden für die wiederbelebte Magieklasse `c2` 4 Klassen-Startzauber in `Save 1341+54+0..3` und `Save 7899+54+0..3` neu eingetragen (Casters `c1` Spruchbuch `1341+27*1`/`7899+27*1` bleibt unverändert).
  - **Präzisierung zur Scan-Achse von Signal `32` (`known`):** Da `Save 7111+0 = 1` und `Save 7111+5 = 2` belegt waren und Signal `32` gezielt **`Save 7111+1` (`off 7112`)** beschrieben hat, sucht `L_00d89` die erste `0` physisch linear vorwärts ab `Save 7111` (`+0, +1, +2, ...`). Bei spaltenmajorer Indizierung (`5*col + row`) entspricht dies `col = 0..4, row = 0..4` (bei zeilenmajorer Indizierung `5*row + col` wäre es `row = 0..4` außen, `col = 0..4` innen).
  - Reload (`SW-GSR3N → SW-GSR3R` und `SW-GSR3BN → SW-GSR3BR`): alle Fachwerte stabil (nur 3 Uhr-Bytes).
- **`SW-GSR4` (Ablehnung lebendes Ziel `HP > 0`; Reload `SW-GSR4N → SW-GSR4R`):**
  - Start (mit Patch): `c1` (`MP = 20`), Ziel `c0` (`class != -1`, `HP = 25/50`, `XP = 100`).
  - Ergebnis (`SW-GSR4N`): **exakt 2 geänderte Bytes** (`off 48, 49` Uhr) → **0 Fachwrites, 0 MP-Abzug**. Reload stabil (3 Uhr-Bytes).
- **`SW-GSR5` (Ablehnung Stufe-2-geräumter Slot `class == -1, HP == 0`; Reload `SW-GSR5N → SW-GSR5R`):**
  - Start (mit Patch): `c1` (`MP = 20`), Ziel `c3` (`class = -1`, `HP = 0/40`, `XP = 0`).
  - Ergebnis (`SW-GSR5N`): **exakt 2 geänderte Bytes** (`off 48, 49` Uhr) → **0 Fachwrites, 0 MP-Abzug**. Reload stabil (3 Uhr-Bytes).

### 2.3 Sprüche `9`, `10` und `20` – Entlähmung, Entgiftung, Linkskompaktierung & Toggle (`known`)
- **`SW-GSR6` – Spruch `9` (Entlähmung; Reload `SW-GSR6N → SW-GSR6R`):**
  - Start (mit Patch): `c1` (`MP = 15`, `power = 2`, Kosten `6`); Ziel `c0` (`Save 1256+0 = 100`, Icons `Save 7579..7582 = [77, 23, 88, 0]`).
  - Ergebnis (`SW-GSR6N`, exakt 6 geänderte Bytes): `Save 1256+0: 100 → 0`, `Save 7579..7582: [77, 23, 88, 0] → [77, 88, 0, 0]` (Signal `33` entfernt `23` und kompaktiert linksbündig), `c1.MP: 15 → 9` (`-6`), plus 2 Uhr-Bytes. Reload stabil (3 Uhr-Bytes).
- **`SW-GSR7B` – Spruch `10` (Entgiftung; Reload `SW-GSR7BN → SW-GSR7BR`):**
  - Hinweis zum Vorlauf `SW-GSR7`: Mit gepatchtem `HP = 30` und `Save 1266 = 20` führten zwei Außenwelt-Gift-Ticks während der Ladewartezeit bereits zum Stufe-1-Tod von `c0` vor dem Zauber.
  - Start `SW-GSR7B` (mit Patch): `c1` (`MP = 15`, `power = 1`, Kosten `3`); Ziel `c0` (`HP = 150/150`, `Save 1266+0 = 5`, Icons `Save 7579..7582 = [77, 99, 88, 0]`).
  - Ergebnis (`SW-GSR7BN`, exakt 7 geänderte Bytes): `Save 1266+0: 5 → 0`, `Save 7579..7582: [77, 99, 88, 0] → [77, 88, 0, 0]` (Signal `33` entfernt `99` mit Linkskompaktierung), `c1.MP: 15 → 12` (`-3`), `c0.HP: 150 → 140` (zwei reguläre Außenwelt-Gift-Ticks vor dem Zauber), plus 2 Uhr-Bytes.
  - Reload (`SW-GSR7BN → SW-GSR7BR`): **nur 3 Uhr-Bytes**, `c0.HP = 140` bleibt stabil (kein weiterer Gift-Tick mehr).
- **`SW-GSR8` & `SW-GSR9` – Spruch `20` (Toggle `0 ↔ 1`; Reload `N → R`):**
  - `SW-GSR8` (`0 → 1`): Start (mit Patch) `c1` (`MP = 20`, `power = 2`, Kosten `6`), `c0` (`Save 1206+0 = 0`, Icons `[77, 88, 0, 0]`). Ergebnis (`SW-GSR8N`, exakt 5 geänderte Bytes): `Save 1206+0: 0 → 1`, Icons `[77, 88, 20, 0]`, `c1.MP: 20 → 14`, plus 2 Uhr-Bytes. Reload stabil (3 Uhr-Bytes).
  - `SW-GSR9` (`1 → 0`): Start (mit Patch) `c1` (`MP = 20`, `power = 2`, Kosten `6`), `c0` (`Save 1206+0 = 1`, Icons `[77, 20, 88, 0]`). Ergebnis (`SW-GSR9N`, exakt 6 geänderte Bytes): `Save 1206+0: 1 → 0`, Icons `[77, 88, 0, 0]` (Linkskompaktierung), `c1.MP: 20 → 14`, plus 2 Uhr-Bytes. Reload stabil (3 Uhr-Bytes).

### 2.4 Ablehnung `Save 1321+c == 0` & Unverbrauchtheit `Save 1341` / `7899` (`known`)
- **`SW-GSR10` (Reload `SW-GSR10N → SW-GSR10R`):**
  - Start (mit Patch): `c1` (`Save 1321+1 = 0`, `power = 2`), Ziel `c0` (`HP = 10/50`).
  - Ergebnis (`SW-GSR10N`): **exakt 2 geänderte Bytes** (`off 48, 49` Uhr) → **0 Fachwrites, 0 MP-Abzug**. Reload stabil (3 Uhr-Bytes).
- **Unverbrauchtheit der Spruch-Slots (`known`):** In sämtlichen Läufen (`SW-GSR1`–`SW-GSR10`, `SW-GSR3B`, `SW-GSR7B`) bleiben alle 27 Bytes `Save 1341+27*1` (Spruch-IDs) und `Save 7899+27*1` (Stärken) des Casters bytegleich unverändert.

---

## 3. Abgleich mit Kit `f2a77b9` (`known`)

Geprüft über einen privaten Kit-Export von Commit `f2a77b9`:
- **Save-Layout vorhanden:** `src/lib/ishar/ishar2-save-layout.ts` deckt sämtliche verifizierten Offsets (`986`, `996`, `1016`, `1206`, `1256`, `1266`, `1276`, `1291`, `1321`, `1341`, `7111`, `7579`, `7899`) exakt ab.
- **Bestätigte Abweichung in `src/lib/ishar/save-codec.ts:132`:** `SPELL_BASE = 7577` (`SPELL_STRIDE = 12`) zeigt weiterhin in den Status-Icon-Bereich (`Save 7579`, Stride `10`) statt auf das nativ verifizierte Spruchbuch (`Save 1341`, Stride `27` für IDs; `Save 7899`, Stride `27` für Stärkewerte).
- **Bestätigte Lücke:** `src/lib/ishar/door-mechanics.ts:91` kennt bislang nur Spruch `18`; ein Runtime-Adapter für die Sprüche `1`, `4`, `9`, `10`, `20`, den `> 0`-MP-Pre-Check (`max(0, mp - 3*power)`) sowie die `FRISE.IO`-Signale `32` (linearer `Save 7111`-Scan) und `33` (Icon-Entfernung mit Linkskompaktierung) fehlt in `f2a77b9` noch vollständig.
