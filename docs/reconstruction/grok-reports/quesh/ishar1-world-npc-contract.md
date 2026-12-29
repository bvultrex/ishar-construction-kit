# Ishar 1 — Vertrag für Welt-NPCs (`DPLT.IO`, Bewegung, Alarm, Versetzung, Lebenszustand, statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`DPLT.IO` `75182e25511b`, `GERDEP.IO` `8b3f93c1acf8`, `FRISE.IO` `3bd158963fda`, `GEREN.IO` `60405e4537ab`, `MAIN.IO` `27c5834de005`).
- **Abnahmegrenze:** Rein statische Bytecode- und Save-Layout-Analyse. Strikte **Ishar-1-SAV-Schreibsperre**; keine Spielstände verändert, keine native Laufzeit-Abnahme. NPC-IDs nur als Konstanten, keine Namen, keine Original-Heimat- oder Zielkoordinaten, keine Stammdatenwerte.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).

---

## 1. Bewegung (`DPLT.IO` `75182e25511b`, `0x000bc..0x005b8`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; Kartengitter `0x234a`/`0x0080` nur als Adressen referenziert.

### 1.1 Takt / Tick-Quelle und Batch-Fenster
- `DPLT.IO` läuft als eigenständige ALIS-Entität in einer Endlosschleife mit `cstop` (`0x0048c` → `L_000c6`).
- Pro Tick wird ein **5er-Fenster** über die beweglichen NPC-Indizes **`28 .. (0x3697 − 1)`** abgearbeitet (`0x000bc`: Start `[28..32]`, pro Tick `+5` in `0x003ba..0x00418`, Wrap zurück auf `[28..32]`). NPC-Indizes `< 28` werden in dieser Schleife nicht bewegt.
- Nach einem ausgeführten Schritt setzt `L_005af` (`0x005af`) den transienten Cooldown `dirtc(0x40)[n] = 1`, der im nächsten Besuch dieses NPCs (`0x00397`) um `1` dekrementiert wird (effektiv max. 1 Schritt alle 2 Besuche).

### 1.2 Zonen-, Lebens-, Timer- und Haltungs-Gates (`0x0018b..0x00212`)
Ein NPC `n` bewegt sich nur, wenn **alle** Bedingungen erfüllt sind:
1. **Zonen-Gate (`0x0018b`):** `0x3910[n] == 0x1508` (`Save 4033 + n == Save 8..9`).
2. **Lebens- & Timer-Gate (`0x0019b`):** `0x1b22[n] > 0` (`Save 1728 + 2n`) **und** `0x1ccc[n] == 0` (`Save 2148 + 2n`).
3. **Haltungs-Gate (`0x001b5..0x001d7`):** `r = 0x22f2[n]` (`Save 3688 + n`, `s8`) liegt in **`-30 <= r <= -2`** oder **`r == -41`**. (Bei `r >= 0` oder `r == -1` erfolgt keine `DPLT`-Bewegung.)
4. **Aktivierungsdistanz (`0x001ef`):** `|x_npc − x_party| <= |r| && |y_npc − y_party| <= |r|` (Chebyshev-Abstand).
5. **Frontfeld-Gate (`0x00284`):** NPC steht noch nicht auf dem Frontfeld `(tx, ty)` vor der Party, **oder** mindestens ein Frontfeld-Slot `0x3d54[0..2]` (`Save 4778..4780`) ist `0`.

### 1.3 Schrittwahl, Kollision, Heimat-Leine und Positions-Writes
- **Zieltile (`0x00213..0x00275`):** Berechnet das Feld `(tx, ty)` exakt `1` Schritt vor der Party gemäß Blickrichtung `0x137e` (`1`: `y−1`, `2`: `x+1`, `3`: `y+1`, `4`: `x−1`).
- **8-Wege-Wahl (`L_00493`, `0x00493..0x00516`):** Prüft alle `8` Richtungen (inkl. Diagonalen) aus `dirtc(0x22)`/`dirtc(0x2c)` und wählt das Nachbarfeld `(nx, ny)` mit minimaler quadrierter Distanz `(dx² + dy²)` zu `(tx, ty)`.
- **Wand-/Tür-Kollision (`0x00517..0x00559`):** Liest `0x234a[nx, ny]` (gerade Zone `0x1508 % 2 == 0`) bzw. `0x0080[nx, ny]` (ungerade Zone). Bei Wert `< 0` wird der Schritt abgebrochen (Ausnahme: NPC `40` ignoriert `< 0`). Eine explizite NPC-gegen-NPC-Kollisionsprüfung auf freien Feldern fehlt; direkt vor der Party begrenzt `0x3d54[0..2]` auf max. `3` Nahkämpfer.
- **Heimat-Leine (`Save 4781 + n` / `4851 + n`, `0x0055a..0x00599`):** Es gibt **keine** aktive Rückkehr-Pathfinding-Routine zur Heimat. Stattdessen erzwingt `0x0055a` eine **harte Quadrat-Leine** um `(0x3d5a[n], 0x3da2[n])`: der Schritt ist nur zulässig, wenn `|nx − 0x3d5a[n]| < |r| && |ny − 0x3da2[n]| < |r|` **und** `3 < nx < 50`.
- **Writes in Reihenfolge (`0x0059a..0x005a4`, `0x002df..0x00385`):**
  1. `Save 4103 + n` (`0x3958[n]`) `= 1`,
  2. Cooldown `dirtc(0x40)[n] = 1`,
  3. **`Save 1448 + 2n`** (`0x1978[n]`) `= nx`, **`Save 1588 + 2n`** (`0x1a06[n]`) `= ny`,
  4. falls `(nx, ny) == (tx, ty)` und `n` noch nicht in `0x3d54[0..2]`: trägt `n` in den ersten freien Slot von **`Save 4778..4780`** (`0x3d54`) in der Reihenfolge **`1 → 0 → 2`** ein.

---

## 2. Verfolgung und Alarm (`Save 4103 + n`, `MAIN 0x3958`)

**Status:** `known`.

- **Setzen (`DPLT.IO 0x005a4`):** Wird auf `1` gesetzt, sobald `L_00493` einen gültigen Schritt innerhalb der Heimat-Leine freigibt (Bewegungs-/Update-Signal).
- **Löschen:**
  - `DPLT.IO 0x00389`: auf `0`, wenn der NPC bereits auf `(tx, ty)` steht und alle drei Frontslots `0x3d54[0..2]` belegt sind.
  - `DPLT.IO 0x003a0`: auf `0` im Cooldown-Tick (`dirtc(0x40)[n] > 0`).
  - `GERDEP.IO` (`8b3f93c1acf8`, `0x003fb..0x00419`): scannt nach Party-Bewegung/Drehung `0x3958[0..0x3697−1]`; bei erster `1` wird `0x3958[n] = 0` geschrieben und Entitätstyp `0x000a` per `cwakeup` geweckt.
- **NPC-Reaktion:** `DPLT.IO` implementiert ausschließlich **Verfolgung** Richtung `(tx, ty)` (kein Flucht-Branch); der Angriff auf die Party läuft getrennt in `GEREN.IO` (`60405e4537ab`). *(Sonderfall NPC `39`, `0x002b9..0x002c5`: setzt bei aktivem Verfolgungsschritt `0x22f2[39] = -41`.)*

---

## 3. Versetzung über Item `-39` und `Save 18..19` (`MAIN 0x3ffe`)

**Status:** `known`.

- **Auslöser & Verbrauch (`FRISE.IO` `3bd158963fda`, `0x03ba4`, `0x03c0a`, `0x03d0d`, `0x03d9e`):**
  - Anlegen von Item-Code **`-39`** setzt **`Save 18..19`** (`0x3ffe`) `= 1`; Ablegen setzt `0x3ffe = 0`.
  - **Kein Verbrauch:** Item `-39` bleibt im Inventar erhalten.
- **Ablauf, Gates & Write-Reihenfolge (`DPLT.IO 0x000cb..0x0018a`):**
  - Gilt exklusiv für **NPC `40`**.
  - **Ruhe-Gate (`0x000d7..0x00116`):** Wenn `0x3eac != 5 && 0x22f2[40] != -1`, wird NPC `40` auf Zielposition B gestellt (`0x1978[40]`, `0x1a06[40]`), `0x22f2[40] = -30`, `0x3a48[40] = 1`.
  - **Wechsel-Gate (`L_00117`):** Prüft `0x3ffe != dirb(0x89)`. Bei Änderung wird `dirb(0x89) = 0x3ffe` aktualisiert, danach exakt 4 Save-Writes in fester Reihenfolge:
    - **`0x3ffe == 1` (`0x00137..0x0015f`):** 1. `Save 1448 + 80` (`0x1978[40]`) = Ziel-X A → 2. `Save 1588 + 80` (`0x1a06[40]`) = Ziel-Y A → 3. `Save 3688 + 40` (`0x22f2[40]`) `= -1` (feindlich) → 4. `Save 4333 + 80` (`0x3a48[40]`) `= 0`.
    - **`0x3ffe == 0` (`0x00163..0x0018a`):** 1. `0x1978[40]` = Ziel-X B → 2. `0x1a06[40]` = Ziel-Y B → 3. `0x22f2[40] = -30` → 4. `0x3a48[40] = 1`.

---

## 4. Lebenszustand, Tod, Aufnahme und Respawn

**Status:** `known`.

- **Zustands-Triplet:**
  - `Save 1728 + 2n` (`0x1b22[n]`): `> 0` = aktiv/lebend; `0` = tot (`FRISE 0x06845`, `GEREN 0x00e15`) oder rekrutiert (`FRISE 0x0142e`).
  - `Save 2148 + 2n` (`0x1ccc[n]`): Erstarrungs-/Schlaf-Timer; `!= 0` sperrt `DPLT`-Bewegung (`0x0019b`), wird bei Treffer/Tod genullt (`FRISE 0x06839`).
  - `Save 3688 + n` (`0x22f2[n]`): Haltung (`>= 0` neutral/freundlich, `-1` statisch feindlich, `-30..-2` bzw. `-41` Verfolgungsradius `|r|`; Angriff kippt `>= 0` auf `-1`, `FRISE 0x065df`).
- **Kein Respawn für feste NPCs (`0..59`):** Einmal auf `0x1b22[n] = 0` gesetzt, bleiben sie dauerhaft aus der Welt entfernt.
- **Dynamischer Respawn-Pool (`n = 60..69`, `DPLT.IO 0x00419..0x00485`, `L_005b9`, `L_0082c`, `L_00996`, `L_008f1`, `L_00b7f`):**
  - Ausgelöst bei Änderung von `0x3eac` (`0x00419` → `L_005b9`), von `0x41e6` in Zone `12`/`15` (`0x00432` → `L_00996`), oder von `0x1508` in Zone `13`/`14` (`0x0045d` → `L_0082c`).
  - `L_008f1` (`0x008f1..0x0095a`) nullt alle `10` Pool-Slots `60..69` (`0x1b22`, `0x1978`, `0x1a06`, `0x3910`, `0x22f2`, `0x221e[n,0]`, `0x20b8[n,0]`, `0x369a`).
  - `L_00b7f` (`0x00b7f..0x00c8c`) besiedelt die Pool-Slots aus der Spawn-Tabelle `0x4048[0..99]` neu — inkl. neuer HP `0x1b22`, Position `0x1978`/`0x1a06`, **Heimatkoordinaten `0x3d5a`/`0x3da2`**, Zone `0x3910 = 0x1508` und Haltung `0x22f2`.

---

## 5. Unterschiede zu Ishar 2 (`known`)

1. **Skript & Slot-Aufteilung:** Ishar 1 nutzt `DPLT.IO` (5er-Batch ab Index `28`, dynamischer Respawn-Pool `60..69`) statt `EATT.IO`/`EAFF.IO` (Slots `50..109`).
2. **Bewegung & Heimat-Leine:** 8-Wege-Schrittwahl mit harter Quadrat-Leine um `(0x3d5a, 0x3da2)` (Radius `|0x22f2[n]|`), ohne Rückkehr-Pathfinding.
3. **Frontfeld-Slots `0x3d54[0..2]` (`Save 4778..4780`):** Feste 3-Slot-Belegung (`1 → 0 → 2`) direkt vor der Party.
4. **Item-`-39`-Versetzung (`Save 18..19`):** Ausrüstungs-gesteuerte Zustandsumschaltung eines festen Welt-NPCs (`40`).

---

## 6. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show`; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statisch; keine Builds, keine Tests, keine native Abnahme.

- `src/lib/ishar/original-actor-ai.ts` bildet ausschließlich **Ishar-2-`EATT.IO`-Gates** (`id ∈ 50..109`, `MAIN 0x449a`/`0x36ac`) ab. Eine Ishar-1-`DPLT.IO`-Laufzeit (5er-Batch, Heimat-Leine `0x3d5a`/`0x3da2`, `0x3958`, `0x3ffe`, Respawn-Pool `60..69`) existiert im Stand `d4fa015` nicht.

---

## 7. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle im synthetischen `5216`-Byte-Save-Puffer (`MAIN.IO` `27c5834de005`, keine Originalkoordinaten/Stammdaten):

1. **TF-01 — Verfolgungsschritt innerhalb der Heimat-Leine (`DPLT 0x0018b..0x005a4`):**
   - *Vorbedingung:* NPC `n = 30` in Party-Zone (`Save 4063 = Save 8..9`), `Save 1788..1789 > 0`, `Save 2208..2209 = 0`, `Save 3718 = -6` (`r = -6`), Heimat `(x=15, y=15)` (`Save 4811=15`, `4881=15`), NPC auf `(15, 15)`, Party auf `(12, 15)` Richtung Ost (`2` → Ziel `(13, 15)`), Karte frei (`>= 0`).
   - *Erwartung:* NPC zieht auf `(14, 15)` → `Save 1508..1509 = 14`, `Save 1648..1649 = 15`, **`Save 4133 = 1`** (`0x3958[30]`).
2. **TF-02 — Schritt an Heimat-Leine geblockt (`DPLT 0x0055a`):**
   - *Vorbedingung:* Wie TF-01, aber `r = -2` und Heimat `(15, 15)`, NPC steht bereits auf `(14, 15)` und müsste auf `(13, 15)` (`|13 − 15| = 2`, nicht `< 2`).
   - *Erwartung:* Schritt abgebrochen → `Save 1508..1509` bleibt `14`, `Save 4133` bleibt `0`.
3. **TF-03 — Erstarrungs-Timer `0x1ccc` blockiert Bewegung (`DPLT 0x0019b`):**
   - *Vorbedingung:* Wie TF-01, aber `Save 2208..2209 = 10` (`0x1ccc[30] != 0`).
   - *Erwartung:* **0 Save-Writes** für NPC `30`.
4. **TF-04 — Frontfeld-Belegung in Reihenfolge `1 → 0 → 2` (`DPLT 0x00332..0x00384`):**
   - *Vorbedingung:* NPC `n = 30` betritt `(tx, ty)`, `Save 4778..4780 = [0, 0, 0]`.
   - *Erwartung:* **`Save 4779 = 30`** (Slot `1` zuerst); zweiter NPC belegt `Save 4778` (Slot `0`), dritter `Save 4780` (Slot `2`).
5. **TF-05 — Item `-39` Anlegen/Ablegen schaltet `Save 18..19` und NPC `40` (`FRISE 0x03d0d`, `DPLT L_00117`):**
   - *Vorbedingung:* Item `-39` wird angelegt → `Save 18..19 = 1` (Item `-39` bleibt erhalten).
   - *Erwartung:* Beim nächsten `DPLT`-Tick für `n = 40`: `Save 1528..1529`/`1668..1669` = Ziel A, **`Save 3728 = -1`** (`0x22f2[40]`), **`Save 4413..4414 = 0`** (`0x3a48[40]`). Bei Ablegen (`Save 18..19 = 0`): Ziel B, `Save 3728 = -30`, `Save 4413..4414 = 1`.
6. **TF-06 — Dynamischer Respawn-Pool `60..69` (`DPLT L_008f1` + `L_00b7f`):**
   - *Vorbedingung:* Zonenwechsel nach Zone `13` (`0x1508 != 0x424e`), tote/alte Einträge in Slots `60..69`.
   - *Erwartung:* `L_008f1` nullt `60..69`, `L_00b7f` setzt neue HP (`0x1b22`), Position (`0x1978`/`0x1a06`), Heimat (`0x3d5a`/`0x3da2`) und Zone (`0x3910 = 13`); feste tote NPCs `< 60` bleiben auf `0x1b22 = 0`.
