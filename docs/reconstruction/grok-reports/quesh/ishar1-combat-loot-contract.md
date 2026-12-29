# Ishar 1 — Vertrag für Item-Fluss bei Kampf und Beute (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`FRISE.IO` `3bd158963fda`, `GEREN.IO` `60405e4537ab`, `MAIN.IO` `27c5834de005`). In Ishar 1 gibt es kein separates `EAFF.IO` oder `EATT.IO`: Party-Angriffe, Munitionsverbrauch, Gegner-Tod, XP und Beute liegen in `FRISE.IO`, Gegner-Angriffe auf die Party in `GEREN.IO`.
- **Abnahmegrenze:** Rein statische Bytecode- und Save-Layout-Analyse. Es gilt eine strikte **Ishar-1-SAV-Schreibsperre**; keine Spielstände wurden beschrieben und keine native Laufzeit-Abnahme durchgeführt. Keine Stammdatenwerte (keine Gegner-HP, keine Waffenschäden, keine Rüstungswerte), keine Klassen-IDs, keine Namen, keine Originaltexte — nur Item-/NPC-Konstanten, Tabellenadressen und Save-Writes.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode und Save-Sequenz belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Save-Format (`5216` Bytes):** 16-Bit-Skalare (`0x75`/`0x74`) sind `BE16`; Block-Arrays (`0x78`/`0x77`) liegen 1:1 in `MAIN`-Reihenfolge.

---

## 1. Nah- und Fernkampf der Party (`FRISE.IO` `3bd158963fda`, `0x0039b`, `L_05a9d..L_0631d`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; Tabelleninhalte (`0x366e`, `0x1f06`, `0x1f96`, `0x218c`, `0x21d4`) nur als Adressen referenziert.

### 1.1 Vorbedingungen und Hand-/Waffen-Gates

- **Angriffs-Gate (`0x0039b`, `L_05a9d`):** Erfordert `0x426e == 0`, `0x137f == 0`, Nahrung `0x16bc[c] > 0` (`Save 773 + c`), `0x15ec[c] == 0` (`Save 628 + 2c`), Cooldown `dirtc(0x44)[c] == 0`. Ist `0x1610[c] != 0` (`Save 658 + 2c`), zweigt `FRISE` zu `L_06321` (Verwirrungs-Eigenbeschuss auf den räumlich nächsten Verbündeten in `0x364c`, Schaden `rnd(5) + 1` auf `Save 468 + 2t`, Nullung `0x3cee[t][0..4]` und Beziehung `0x377e[t][c] -= 1`, `0x0644e..0x06493`).
- **Handwahl & Zweihand-Fallback (`0x05afb..0x05bb5`):**
  - Aktive Handslots sind `k = 9` und `k = 10` in `0x1568[c][k]` (`Save 498 + 26c + 2k`); der Handwechsel läuft über das transiente Flag `dirtc(0x76)[c]`.
  - Steht in Slot `10` Code `0` oder der **Zweihand-Platzhalter `-125`** (`0x05b51`), fällt die Auswahl auf Slot `9` zurück (`dirtc(0x76)[c] = 0`).
- **Klassen-Sondergates (`0x05bb6`, `0x05c2c`):** Eine Klasse darf nur mit Codes `-44`, `-45` oder `0` angreifen (sonst `cret`, **0 Save-Writes**); eine andere Klasse setzt bei Codes `!= -51` den Waffen-Schadensmodifikator fix auf `1`.
- **Waffen-Code-Klassen (`0x05c8a`, `0x05f4d`):**
  - **Nahkampf:** Codes `-40..-45`, `-48..-53` oder bloße Hand (`0`, fester Bonus `-3`). **Frontreihen-Gate (`0x05d0a..0x05d8f`):** Figur `c + 1` muss in der vordersten besetzten Reihe des 5×5-Formationsrasters `0x364c` (`Save 3758`, Scan ab Reihe `4` abwärts) stehen; sonst `dirb(0x3e) = -1` → Abbruch, **0 Save-Writes** (kein Nahrungsabzug).
  - **Fernkampf (Projektilwaffen):** Codes **`-46, -47`** (max. Distanz `650`, `0x060e6`). **Munitions-Gate (`0x05f7d..0x05f97`):** erfordert **`0x3e22[c][8] > 0`** (`Save 4971 + 10c + 8`, d. h. Stapelindex `(-58) + 66 = 8`), sonst `cret` mit **0 Save-Writes**.
  - **Wurfwaffen:** Codes **`-48`** (max. Distanz `350`, `0x060fe`) und **`-54`** (max. Distanz `450`, `0x06116`); benötigen keinen Stapelzähler, sondern verbrauchen den Gegenstand direkt aus dem Handslot.

### 1.2 Munitions- und Wurfwaffen-Verbrauch (Writes und Reihenfolge)

Wird ein Fernkampf-Schuss ausgelöst (`olocw(0x0104) == 1`, `0x0612a..0x06214`), laufen die Inventar-Writes **vor** der Schadensauflösung (`L_06575`/`L_06721`):

1. **Projektilwaffe (`code ∈ {-46, -47}`, `0x06137..0x061a1`):**
   - `Save 4971 + 10c + 8` (`0x3e22[c][8]`) `-= 1` (`0x0614b`).
   - Ist `0x3e22[c][8]` danach `== 0` (`0x06158`): Scannt Rucksackslots `k = 0..8` (`0x1568[c][k]`, `Save 498 + 26c + 2k`) aufsteigend nach **`-58`** und setzt den **ersten** Treffer auf `0` (`0x06181`).
2. **Wurfwaffe (`code ∈ {-48, -54}`, `0x061a5..0x061fb`):**
   - Prüft Handslot `k = 9` (`Save 498 + 26c + 18`): bei Treffer `== code` wird Slot `9` auf `0` gesetzt (`0x061cb`); sonst Prüfung auf Handslot `k = 10` (`Save 498 + 26c + 20`) → auf `0` gesetzt (`0x061ee`).
3. **Nahrungsabzug am Aktionsende (`0x05f3f` Nahkampf, `0x0630d` Fernkampf):**
   - Ist `0x16bc[c] > 0`, wird **`Save 773 + c`** (`0x16bc[c]`) um `1` dekrementiert — unabhängig davon, ob der Angriff trifft oder verfehlt.

### 1.3 Treffer- und Schadensstruktur (`L_06575`, `L_06721`, `known`)

- **Feindseligkeits-Flag (`0x065cf..0x065e9`):** Ist `0x22f2[n] >= 0` (`Save 3688 + n`), wird `0x22f2[n] = -1` geschrieben.
- **Trefferprobe (`0x06609..0x0667a`):**
  - `hit = 30 + 2 · lvl_0x167c[c] + ((attr_0x16a4[c] · food_0x16bc[c] / 80 − T_21d4[n]) · 5 − dist_0x0146) + skill / 5` (Skill-Tabelle `0x3d0c`/`0x3d14` im Nahkampf bzw. `0x3d1c`/`0x3d24` im Fernkampf).
  - Bei `0x164c[c] != 0` (`Save 708 + 2c`): `hit = 20`.
  - Treffer bei `rnd(100) < hit` **oder** aktivem NPC-Zustandstimer (`0x1c3e[n] != 0 || 0x1ccc[n] != 0 || 0x1de8[n] != 0`).
- **Schadensformel (`0x06721..0x0678a`):**
  - `pool = max(0, (attr_0x1684[c] + (2 − T_1f96[n])) / 2)`.
  - Normalfall: `dmg = max(0, (T_366e[code + 59, 1] − T_218c[n]) + rnd(pool) + 1)` (bloße Hand: Modifikator `-3`).
  - Sonderfall NPC `39` (`L_06696`, `0x06749`): Tragen alle lebenden Party-Slots mindestens einen Code aus `25..29` in `0x1568[c][0..10]`, wird `dirb(0x90) = 1` gesetzt (Multiplikator `×5` auf `0x0140`/`0x013e` und `×20` auf `pool`).
  - **HP-Write (`0x0678a`):** **`Save 1728 + 2n`** (`0x1b22[n]`) `-= dmg`. Danach wird `0x1ccc[n] = 0` (`Save 2148 + 2n`, `0x06839`) gesetzt. (Zauberschaden über `FRISE L_02de6` schreibt ebenfalls auf `0x1b22[n]`.)

---

## 2. Gegner treffen die Party (`GEREN.IO` `60405e4537ab`, `0x008e3..0x00ca0`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; keine Gegner-Stammdaten- oder Rüstungseinzelwerte.

- **Zielwahl (`0x008e3..0x0091f`):** Scannt das 5×5-Formationsraster `0x364c` (`Save 3758`) von der Frontreihe aus und wählt einen besetzten lebenden Party-Slot `t = val − 1`.
- **Trefferprobe (`0x0098d..0x00a51`):**
  - `hit = 9 · T_1f06[n] + (3 · attr_0x16a4[t] − T_21d4[n])`.
  - Überschreibungen: `0x15ec[t] != 0` → `hit = 90`; `0x1de8[n] != 0 || 0x15f8[t] != 0` → `hit = 10`; `0x1604[t] != 0 || 0x1628[t] != 0` → `hit = -1` (garantierter Fehlschlag).
  - Treffer wenn `(rnd(100) < hit || cooldown == -1) && hit != -1` (und Entitäts-Rückmeldung `0x3fff == 1`).
- **Rüstungsanrechnung und Schaden (`0x00a7d..0x00b67`):**
  - `GEREN.IO` liest **nicht** direkt die einzelnen Ausrüstungsslots `0x1568`, sondern den in `FRISE.IO` (`0x03bbb..0x04767`) beim An-/Ablegen über die Rüstungstabelle inkrementell gepflegten Gesamtwert **`0x16d4[t]`** (`Save 783 + t`).
  - `pool = max(0, T_1f4e[n] + (2 − attr_0x168c[t] / 2) − armor_0x16d4[t])`; `dmg = rnd(pool) + 1` (`0x00ad6`).
  - **Schutzzauber (`0x161c[t]`, `Save 668 + 2t`, `0x00ae1..0x00b19`):** Ist `0x161c[t] % 10000 != 0`, wird `(0x161c[t] / 10000) · 2 + 4` von `dmg` abgezogen (Clamp `>= 0`).
  - **Sonderfall NPC `50` (`0x00ab4`, `0x00b1d..0x00b63`):** Scannt `0x1568[t][0..10]` nach Codes `35..39`; bei Treffer `dmg = 2 + rnd(4)`, sonst `dmg = 30`.
  - **Unverwundbarkeit (`0x39ae[t]`, `Save 4183 + 2t`, `0x00b9a`):** Nur wenn `0x39ae[t] == 0`, wird `dmg` von `hp` abgezogen.
- **HP-Write und Übergang in den zweistufigen Tod (`0x00bae..0x00c36`):**
  1. Ist `hp_neu <= 0`: Clamp `hp_neu = 0` (`0x00bba`) und **Stufe-1-Tod**: alle Vorkommen von `t + 1` im Formationsraster **`0x364c`** (`Save 3758`, `0x00bc4..0x00c09`) werden auf `0` gesetzt.
  2. Schreibt `hp_neu` nach **`Save 468 + 2t`** (`0x1542[t]`, `0x00c0b`).
  3. Nullt `0x3cee[t][0..4]` (`Save 4713 + 5t`, `0x00c1a..0x00c34`).
  4. **Stufe-2-Tod:** Die endgültige Löschung/Kompaktierung der toten Figur erfolgt erst im regulären `FRISE.IO`-Todessweep (vgl. `ishar1-movement-clock-death-contract.md`).

---

## 3. Gegner stirbt — XP, Beute und Persistenz (`FRISE.IO` `3bd158963fda`, `0x067e8..0x069be`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; Loot-Indextabelle `0x20b8` und Goldtabellen `0x369a`/`0x1bb0` nur als Adressen benannt.

Sobald `0x1b22[n] <= 0` (`0x067e8`), laufen die Writes in exakt dieser Reihenfolge:

1. **Nahkampf-Feldflag (`0x067f8..0x06816`):** Falls Nahkampf (`0x013c == 0`) und `dirb(0x88) >= 0`: `Save 4778 + dirb(0x88)` (`0x3d54`) `= 0`.
2. **Entität beenden & HP persistieren (`0x06817`, `L_06845`):** `ckill` der Live-Entität → **`Save 1728 + 2n`** (`0x1b22[n]`) **`= 0`** (`0x06845`); nach Rückkehr zusätzlich `Save 2148 + 2n` (`0x1ccc[n]`) `= 0` (`0x06839`). *(Sonderfall NPC `39` [`0x06850`]: sendet `-100` an Entität `0` und schläft ein.)*
3. **XP-Vergabe (`0x06868..0x068ba`):** Schleife über alle 5 Party-Slots `c = 0..4`. Nur **lebende** Mitglieder (`0x1542[c] > 0`) erhalten XP in **`Save 458 + 2c`** (`0x1536[c]`):
   - **Töter (`c == attacker`):** `+= T_1f06[n] · 50` (`0x06888`),
   - **übrige lebende Mitglieder (`c != attacker`):** `+= T_1f06[n] · 20` (`0x0689c`).
4. **Goldbeute (`0x068bb..0x068f4`):** Addiert `|T_369a[n]|` und `|T_1bb0[n]|` über `L_074f9` in die transienten Gold-Akkumulatoren `0x3f0e`/`0x3f0c`.
5. **Item-Beute auf die Bodentabelle (`0x068fb..0x069a6`):**
   - Liest die Sterbekoordinaten `(x, y) = (0x1978[n], 0x1a06[n])` und die aktuelle Zone `0x1508`.
   - **Allgemein (`k = 0..2`, 3 Beuteslots je NPC):** Liest den **vordefinierten Bodentabellen-Index** `idx = T_20b8[n, k]` (`0x0695a`). Ist `idx > 0`, werden exakt drei Felder am festen Index `idx` beschrieben:
     - **`Save 290 + idx`** (`0x1486[idx]`, Zone) `= 0x1508`,
     - **`Save 34 + idx`** (`0x1382[idx]`, X) `= x`,
     - **`Save 162 + idx`** (`0x1404[idx]`, Y) `= y`.
   - **Sonderfall NPC `40` (`0x06911..0x06951`):** Schreibt dieselben drei Felder für die festen Indizes `idx = 35..39`.
   - **Keine „volle Tabelle“-Bedingung:** Da in Ishar 1 jeder Beutegegenstand bereits seinen festen Slot `idx ∈ 1..127` (und darüber seinen festen Item-Code) besitzt, gibt es keine Freislot-Suche und keinen Verlust durch eine volle Bodentabelle.
   - Abschließend wird Entitätstyp `7` per `cwakeup` geweckt (`0x069a7..0x069bd`), damit die neu platzierten Bodenitems sofort sichtbar werden.

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Skriptaufteilung:** Ishar 1 nutzt `FRISE.IO` (Party-Angriff, Munition, Tod, XP, Loot) und `GEREN.IO` (Gegner-Angriff) statt `EAFF.IO`/`EATT.IO`.
2. **Fest indexierte Beute-Slots in der Bodentabelle:** Ishar 1 verschiebt vordefinierte Indizes `T_20b8[n, 0..2]` durch Schreiben von `Zone/X/Y` (`Save 290/34/162 + idx`) und kennt weder eine Freislot-Suche noch einen Code-Write oder ein „volle Tabelle“-Verwerfen.
3. **Munition (`Code -58`) und Nahrungsabzug (`0x16bc`):** Projektilwaffen (`-46/-47`) ziehen `1` von `Save 4971 + 10c + 8` ab und löschen erst bei `0` den ersten passenden Rucksackslot `0..8`; jeder durchgeführte Nah-/Fernkampfangriff zieht zusätzlich `1` von `Save 773 + c` (`0x16bc`) ab.
4. **Asymmetrische XP-Verteilung:** Töter erhält `50 · T_1f06[n]`, übrige lebende Party-Mitglieder `20 · T_1f06[n]` (`Save 458 + 2c`).
5. **Zweistufiger Party-Tod:** `GEREN.IO` trägt bei `HP <= 0` den Slot sofort aus `0x364c` (`Save 3758`) aus und setzt `Save 468 + 2t = 0`; die endgültige Löschung erfolgt erst in `FRISE.IO`.

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show d4fa015:<pfad>` geprüft; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statische Inspektion; keine Builds, keine Tests, keine native Abnahme.

- Unter `docs/reconstruction/grok-reports/quesh/` existieren statische Kampfdokumentationen (`combat-contract-ishar1.md` / `.json`).
- Im Laufzeit-Code unter `src/lib/ishar/` deckt für Ishar 1 nur `ishar1-save-layout.ts` das `5216`-Byte-Rohlayout ab; eine Ishar-1-Kampf-, Munitions- oder Beute-Laufzeit existiert im Stand `d4fa015` nicht.

---

## 6. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle im synthetischen `5216`-Byte-Save-Puffer (`MAIN.IO` `27c5834de005`, keine Original-Stammdatenwerte):

1. **TF-01 — Fernkampf-Munitionsverbrauch mit Reststapel (`FRISE 0x0614b`):**
   - *Vorbedingung:* Slot `c = 0`, Handslot `k = 9` trägt `-46`, `Save 4979 = 3` (`0x3e22[0][8]`), Rucksack `k = 0` (`Save 498..499`) trägt `-58`, `Save 773 = 50`.
   - *Erwartung:* **`Save 4979` sinkt auf `2`**, `Save 498..499` bleibt `-58`, `Save 773` sinkt auf `49`.
2. **TF-02 — Letzter Pfeil leert Rucksackslot (`FRISE 0x06158..0x0618e`):**
   - *Vorbedingung:* Wie TF-01, aber `Save 4979 = 1`.
   - *Erwartung:* **`Save 4979 = 0`** → erster `-58`-Slot in `k = 0..8` (`Save 498..499`) wird **`0`** → `Save 773 = 49`.
3. **TF-03 — Fernkampf abgelehnt bei `0` Munition (`FRISE 0x05f7d..0x05f97`):**
   - *Vorbedingung:* Wie TF-01, aber `Save 4979 = 0`.
   - *Erwartung:* Sofortiger Abbruch (`cret`) → **0 Save-Writes** (`Save 773` bleibt `50`).
4. **TF-04 — Wurfwaffe verbraucht Handslot (`FRISE 0x061a5..0x061fb`):**
   - *Vorbedingung:* Slot `c = 0`, Handslot `k = 9` (`Save 516..517`) trägt `-54`, `Save 773 = 20`.
   - *Erwartung:* **`Save 516..517 = 0`**, `Save 773 = 19`.
5. **TF-05 — Gegner-Treffer führt zu Stufe-1-Tod (`GEREN 0x00bae..0x00c35`):**
   - *Vorbedingung:* Ziel `t = 1` mit `Save 470..471 = 3`, `0x39ae[1] = 0`, in `0x364c` (`Save 3758`) als `2` eingetragen; gewürfelter Schaden `dmg = 7`.
   - *Erwartung:* Alle `2`-Einträge in `Save 3758..3782` werden **`0`** → **`Save 470..471 = 0`** → `Save 4718..4722` (`0x3cee[1][0..4]`) `= 0`.
6. **TF-06 — Gegner-Tod: XP-Split 50/20 + Loot-Drop auf Bodentabelle (`FRISE L_06845`):**
   - *Vorbedingung:* NPC `n = 5` (`Save 1738..1739 = 4`, `T_1f06[5] = 3`, `T_20b8[5] = [12, 0, 0]`, Position `(x=10, y=14)`, Zone `2`); Angreifer `c = 0` (`HP > 0`, `Save 458..459 = 100`), Verbündeter `c = 1` (`HP > 0`, `Save 460..461 = 100`), Toter `c = 2` (`HP = 0`, `Save 462..463 = 100`); Schaden `dmg = 6`.
   - *Erwartung:* **`Save 1738..1739 = 0`**, `Save 2158..2159 = 0` → `Save 458..459 = 250` (`+150`), `Save 460..461 = 160` (`+60`), `Save 462..463 = 100` (unverändert) → **`Save 302 = 2`** (`290+12`), **`Save 46 = 10`** (`34+12`), **`Save 174 = 14`** (`162+12`).
