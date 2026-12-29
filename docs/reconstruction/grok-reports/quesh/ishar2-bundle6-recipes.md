# Ishar 2 – Bündel-6-Patch-Rezepte (`D12`, `D13`, `W11`, `W23–W27`, `K6`, `H4`)

**Zweck:** Statische Patch- und Ausführungsrezepte analog zu N142 (`ishar2-probe-patch-recipes.md`) für alle **`10`** bislang ungebündelten `statisch`-Fälle aus `ishar2-coverage-update.md`: **`D12`, `D13` (`G02`)**, **`W11` (`G12`)**, **`W23–W27` (`G13`)**, **`K6` (`G16`)** und **`H4` (`G19`)**.

**Regeln & Abnahmegrenzen (`known`):** Rein statische Vorbereitung (kein Emulator-Lauf, keine SAV-Writes, keine Commits, keine native Kit-Abnahme; `HEAD` unverändert). Jede Aussage trägt `known`/`suspected`/`unknown`; Hash-Präfixe ≤ 12 Zeichen; keine Originalwerte, Namen, Texte oder internen Pfade; Preise/Beträge ausschließlich symbolisch (`P_ware`, `P_rast`, `G_start`, `Δ_G`).

---

## 0. Quellanker & Aufteilung in Teil-Bündel (`known`)

| Artefakt | Hash-Präfix (≤12) | Relevante Stellen | Status |
|---|---|---|---|
| `SOURIS.IO` | `5b48c3e1aa7d` | `0x0086c..0x008cb` (Sockel `mat 69` → `MAIN 0x50ae`), `0x008cf..0x009f0` (Boden-Drop `111..199`), `0x00b34` (T4 Akteur-Typ `30`), `L_00c3e..0x00cb4` (`0x4aa0 == 1`, `mat 100/101`) | `known` |
| `TAVERNE.IO` | `c8f2b14a9d31` *(Listing `0x002f`)* | `0x0018d..0x001e4` (Preisberechnung `odirb(0x12) == 3`, einmaliges `- 1000` an `0x001cd`), `0x00239` / `L_00b41` (Zahlungs-Gate & Abzug) | `known` |
| `MAIN.IO` | `31582d0eb4a9` | `0x0193e` (`scene == 1` → `puit.IO`), `0x01a04` (`scene == 9` → `aigle.IO`), `0x0315f..0x0324f` (`0 < abs(B) < 16`, `t = abs(B) - 1`, `shimb(TAVERNE, 0x000c)`) | `known` |
| `IO.IO` | `9df7b9fb1a48` | `L_00a95..0x00b98`: `18..19` (`scene`), `20..21` (`0x4f13`), `32..33` (`0x4fc0`), `76..77` (`0x4fd1`), `106..110` (`0x50ae`), `336/536/736+id`, `1006/1026`, `1036`, `7638`, `8039+id` | `known` |

**Aufteilung in 4 Teil-Bündel (`6a`–`6d`, `known`):**
- **`6a`** (Standard-Save / Händler, direkt per Save-Patch isolierbar): `D13`, `W11`, `H4`
- **`6b`** (Sockel `mat 69`, gemeinsames Sockel-Basis-Save mit Reset): `W23`, `W24`, `D12`
- **`6c`** (Szenenmodus `0x4aa0 == 1`, `L_00c3e`, **nicht allein per Save-Patch auf `0x4aa0` isolierbar**): `W25`, `W26`, `W27`
- **`6d`** (Taverne Quirk `t = 14`, **nicht allein per Save-Patch isolierbar**): `K6`

---

## 1. Teil-Bündel `6a` — Direkt isolierbare Proben (`D13`, `W11`, `H4`)

### 1.1 `D13` (`G02` — Boden-Drop positiver ID `111` außerhalb `AFFOBJ.IO`) (`known`)
- **Basis-Save (`B6A-MAP1`):** Außenkarte `map = 1` (`Save 9 = 1`), freie Frontzelle `(r_f, c_f)`, lebender `c0`, freier Cursor.
- **Patches:**
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `1036..1037` | 2 B (BE16) | `111` (`0x006f`) | `c0 bp[0] = 111` (Bereich `111..199`) |
  | `447` (`336+111`) | 1 B | `0` | Leerer `WorldRow[111]` |
  | `647` (`536+111`) | 1 B | `0` | Leerer `WorldCol[111]` |
  | `847` (`736+111`) | 1 B | `0` | Leerer `WorldMap[111]` |
  | `8150` (`8039+111`) | 1 B | `0` | Leerer `WorldDir[111]` |
- **Klickfolge:** Charakterblatt `c0` öffnen → `bp[0]` (`111`) aufnehmen → Charakterblatt schließen → 1× Linksklick auf freien Boden im Viewport → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** `Save 447 = r_f`, `Save 647 = c_f`, `Save 847 = 1`, `Save 8150 = facing`, `Save 1036..1037 = 0`, Cursor `0`.
- **Gegenprobe & Abbruch (`known`):** Nach Drop erscheint kein klickbares Boden-Sprite (`AFFOBJ.IO` endet bei `110`); Reload `N -> R` = 0 Fachwrites. Abbruch bei Ablehnung des Drops oder fremden World-Writes.

### 1.2 `W11` (`G12` — T4-Ablehnung auf Nicht-Typ-`30`-Akteur) (`known`)
- **Basis-Save (`B6A-NPC`):** Außenkarte/Stadt mit sichtbarem, friedlichem Akteur auf Distanz `0` dessen Typ `T3d2e != 30` ist, lebender `c0`, freier Cursor.
- **Patches:**
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `1036..1037` | 2 B (BE16) | `-18` (`0xffee`) | `c0 bp[0] = -18` (T4-Auslösecode) |
  | `76..77` | 2 B (BE16) | `0` | Sentinel auf Typ-`30`-Flag (`MAIN 0x4fd1`) |
- **Klickfolge:** `-18` aus `c0 bp[0]` aufnehmen → 1× Linksklick auf den Nicht-Typ-`30`-Akteur im Viewport → `-18` wieder in `c0 bp[0]` ablegen → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** **0 Fachwrites** (`Save 76..77` bleibt `0`, kein Fallthrough zu T5–T7), Cursor bleibt `-18`.
- **Gegenprobe & Abbruch (`known`):** Keine Zerstörung von `-18` (anders als Quirk `WIU10D` bei Typ `30`). Abbruch, falls kein Akteur-Treffer registriert wird oder Kampf startet.

### 1.3 `H4` (`G19` — Händler-Kauf Stapel `-50`, `q = 5`) (`known`)
- **Basis-Save (`B6A-SHOP`):** Aktive `MARCHAND.IO`-Händlerszene mit Stapel `-50` (`q = 5`, Preis `P_ware`) im Angebot, lebender `c0`, freier Cursor.
- **Patches:**
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `1006..1007` | 2 B (BE16) | `T_0` (mit `G_start >= P_ware`) | Ausreichendes Gold auf `c0` (symbolisch) |
  | `1026..1027` | 2 B (BE16) | `E_0` (symbolisch) | Restgold `c0` |
  | `1036..1037` | 2 B (BE16) | `0` | Freier Zielslot `c0 bp[0]` |
  | `7638` | 1 B | `0` | Leerer Stapelzähler `Stack[c0, -50]` |
- **Klickfolge:** Stapel `-50` im Händler-Sortiment anklicken → Porträt `c0` anklicken → Händler verlassen → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** `Save 1036..1037: 0 -> -50`, **`Save 7638: 0 -> 5`**, `c0`-Gold exakt `G_start - P_ware` (`Save 1006..1007` / `1026..1027`).
- **Gegenprobe & Abbruch (`known`):** Übrige Stapelzähler `Save 7629..7648` (außer `7638`) bleiben `0`. Abbruch bei Meldung `-21` (Gold zu gering) oder `-4` (Inventar voll).

---

## 2. Teil-Bündel `6b` — Sockel `mat 69` (`W23`, `W24`, `D12`)

**Gemeinsames Basis-Save (`B6B-MAT69`):** Save direkt vor aktivem Sockel `mat 69` (z. B. `map = 4`, aktive `mat 69`-Sockel-Instanz), lebender `c0`, freier Cursor. **Reset auf `B6B-MAT69` nach jeder Einzelprobe Pflicht.**

### 2.1 `W23` (`G13` — Sockel `mat 69` positiv) (`known`)
- **Patches:**
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `106..110` | 5 B | `[2, 0, 0, 0, 0]` | `MAIN 0x50ae`: Slot `0` belegt, Slot `1` (`Save 107`) frei |
  | `1036..1037` | 2 B (BE16) | `3` (`0x0003`) | `c0 bp[0] = 3` (`∈ 2..6`) |
  | `339, 539, 739, 8042` | je 1 B | `0` | Leeres `World[3]` für nachfolgenden 4-Feld-Drop |
- **Klickfolge:** `3` aus `c0 bp[0]` aufnehmen → 1× Linksklick auf Sockel `mat 69` → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** **`Save 107: 0 -> 3`** (erster freier Slot in `0x50ae`), anschließend 4-Feld-Drop `Save 339 = r`, `Save 539 = c`, `Save 739 = map`, `Save 8042 = facing`, Cursor `0`.
- **Gegenprobe & Abbruch (`known`):** `Save 106` bleibt `2`, `Save 108..110` bleiben `0`. Abbruch, falls `ctstform` nicht `mat 69` trifft (normaler Boden-Drop ohne `Save 107`-Write).

### 2.2 `W24` (`G13` — Sockel `mat 69` Ablehnung, 2 Sub-Fälle) (`known`)
- **Patches (nach Reset auf `B6B-MAT69`):**
  - *Sub-Fall A (Fremdcode `∉ 2..6`):* `Save 106..110 = [0, 0, 0, 0, 0]`, `Save 1036..1037 = 9`, `Save 345/545/745/8048 = 0`.
  - *Sub-Fall B (alle 5 Sockel-Slots voll):* `Save 106..110 = [2, 3, 4, 5, 6]`, `Save 1036..1037 = 3`, `Save 339/539/739/8042 = 0`.
- **Klickfolge:** Item (`9` bzw. `3`) aufnehmen → 1× Linksklick auf `mat 69` → Item in `c0 bp[0]` zurücklegen → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** **0 Fachwrites** (`Save 106..110` unverändert, kein Fallthrough zum Boden-Drop `L_008cf`), Cursor unverändert.
- **Gegenprobe & Abbruch (`known`):** `SOURIS.IO 0x008cb -> L_00a1b` überspringt den Boden-Drop vollständig. Abbruch bei jeglichem Write auf `World[9]`/`World[3]`.

### 2.3 `D12` (`G02` — Boden-Drop-Sperre auf `mat 69`) (`known`)
- **Patches (nach Reset auf `B6B-MAT69`):** Identisch zu `W24` Sub-Fall A/B, ergänzt um Non-Zero-Sentinels auf unbeteiligten Nachbar-World-Slots (prüft gezielt die `G02`-Drop-Invariante).
- **Klickfolge:** Wie `W24` (Klick direkt auf `mat 69`).
- **Erwartete Writes (`known`):** **0 Writes auf `Save 336..935` und `Save 8039..8238`** sowie **0 Writes auf `Save 106..110`**, Cursor bleibt gehalten.
- **Gegenprobe & Abbruch (`known`):** Direkt daneben auf freien Boden klicken löst den regulären Boden-Drop aus (beweist, dass ausschließlich `mat 69` die Sperre trägt). Abbruch bei Boden-Write während `mat 69`-Treffer.

---

## 3. Teil-Bündel `6c` — Szenenmodus `L_00c3e` (`W25`, `W26`, `W27`)

> **Isolierbarkeits-Hinweis (`known`, analog zu `B7-T7`):** `MAIN 0x4aa0` ist ein **reines Laufzeit-Byte** (nicht in `IO.IO` serialisiert!). Es wird ausschließlich von **`AIGLE.IO`** (`scene == 9`, `MAIN.IO L_01a04`) und **`PUIT.IO`** (`scene == 1`, `MAIN.IO L_0193e`) während der laufenden Szene auf `1` gesetzt. `W25`, `W26` und `W27` (Fall B) sind daher **nicht per Save-Patch auf `0x4aa0` isolierbar**, sondern nutzen den **natürlichen Szeneneinstieg** (`scene == 9` bzw. `scene == 1`) kombiniert mit Save-Patches auf Ziel-Flags und Inventar.

### 3.1 `W25` (`G13` — Szenenmodus `mat 100`, `9 -> Save 20..21 = 3`) (`known`)
- **Basis-Save (`B6C-AIGLE`):** Natürlicher Einstieg in **`scene == 9`** (`AIGLE.IO`-Interaktion mit `mat 100`), lebender `c0`.
- **Patches:**
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `18..19` | 2 B (BE16) | `9` (`0x0009`) | Sichert `scene == 9` (`aigle.IO`) |
  | `20..21` | 2 B (BE16) | `0` | Ausgangswert `MAIN 0x4f13` |
  | `1036..1037` | 2 B (BE16) | `9` (`0x0009`) | `c0 bp[0] = 9` |
- **Klickfolge:** `AIGLE.IO`-Interaktion natürlich auslösen (`0x4aa0 == 1`) → `9` aus `c0 bp[0]` aufnehmen → 1× Linksklick auf `mat 100` → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** **`Save 20..21` (`MAIN 0x4f13`): `0 -> 3`**, Cursor `0` (`9` verbraucht, `SOURIS.IO 0x00c81..0x00c91`).
- **Gegenprobe & Abbruch (`known`):** `Save 32..33` bleibt unverändert. Abbruch, falls `AIGLE.IO` nicht in den `0x4aa0 == 1`-Modus eintritt.

### 3.2 `W26` (`G13` — Szenenmodus `mat 101`, `-15 -> Save 32..33 = 1`) (`known`)
- **Basis-Save (`B6C-PUIT`):** Natürlicher Einstieg in **`scene == 1`** (`PUIT.IO`-Interaktion mit `mat 101`), lebender `c0`.
- **Patches:**
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `18..19` | 2 B (BE16) | `1` (`0x0001`) | Sichert `scene == 1` (`puit.IO`) |
  | `32..33` | 2 B (BE16) | `0` | Ausgangswert `MAIN 0x4fc0` |
  | `1036..1037` | 2 B (BE16) | `-15` (`0xfff1`) | `c0 bp[0] = -15` |
- **Klickfolge:** `PUIT.IO`-Interaktion natürlich auslösen (`0x4aa0 == 1`) → `-15` aus `c0 bp[0]` aufnehmen → 1× Linksklick auf `mat 101` → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** **`Save 32..33` (`MAIN 0x4fc0`): `0 -> 1`**, Cursor `0` (`-15` verbraucht, `SOURIS.IO 0x00ca3..0x00cb3`).
- **Gegenprobe & Abbruch (`known`):** `Save 20..21` bleibt unverändert. Abbruch, falls `PUIT.IO` `0x4aa0 == 1` nicht aktiviert.

### 3.3 `W27` (`G13` — Randbereich & Ablehnung `L_00c3e`) (`known`)
- **Basis-Save & Patches (2 Sub-Fälle):**
  - *Sub-Fall A (Normalmodus `0x4aa0 == 0`, direkt per Save-Patch auf `B6A-MAP1` isolierbar):* `Save 1036..1037 = -7` (Bereich `-9..-1`), `Save 20..21 = 0`, `Save 32..33 = 0`.
  - *Sub-Fall B (Szenenmodus `0x4aa0 == 1` auf `B6C-AIGLE`/`B6C-PUIT` nach Reset):* Unpassende Paarung (`Save 1036..1037 = -15` auf `mat 100` oder `9` auf `mat 101`), `Save 20..21 = 0`, `Save 32..33 = 0`.
- **Klickfolge:** Item aufnehmen → 1× Viewport-/Objektklick → Item zurücklegen → speichern (`N`) → Reload (`R`).
- **Erwartete Writes (`known`):** **0 Fachwrites** (`Save 20..21 == 0`, `Save 32..33 == 0`), Cursor bleibt unverändert.
- **Gegenprobe & Abbruch (`known`):** Kein stilles Verbrauchen bei falscher Paarung. Abbruch bei ungewolltem Flag-Write.

---

## 4. Teil-Bündel `6d` — `K6` (`G16`, Taverne Quirk `t = 14`)

### 4.1 Warum `K6` nicht allein per Save-Patch isolierbar ist (`known`)
- `MAIN.IO 0x0315f..0x0324f` liest die Karten-Ebene `B` der Tavernentür, prüft `0 < abs(B) < 16` (`0x03169`), berechnet **`t = abs(B) - 1 ∈ {0..14}`** (`0x03183`) und übergibt `t` direkt per `shimb(TAVERNE, 0x000c)` (`0x0324f`).
- Der Parameter `t` wird **nicht im Save gespeichert**; reguläre Original-Tavernen auf den `CONT*.FIC`-Karten belegen `t = 14` (`B == -15`) nicht (`suspected` / statisch `known` aus N74, N81).

### 4.2 Gezielte Prüfbarkeit von `t = 14` (`known`)
1. **Weg A — DOSBox-X-Debugger (bevorzugt, 0 Originaldatei-Änderungen):**
   - Beliebige reguläre Taverne über ihren natürlichen Eingang auf der Karte betreten (`B6D-TAV`).
   - Im DOSBox-X-Debugger vor der Auswahl von **Schlafen/Rasten (`odirb(0x12) == 3`)** das lokale Byte `TAVERNE.odirb(0x0c)` auf **`14`** (`0x0e`) setzen (alternativ `MAIN 0x51bd = 14` unmittelbar vor `0x0324f`).
2. **Weg B — Isolierte Map-Testkopie (nur Fallback ohne Debugger):**
   - Auf einer separaten Kopie einer `CONT*.FIC`-Karte die Ebene `B` einer regulären Tavernentür (`A == -5`) auf **`-15`** setzen → `MAIN.IO 0x03169` (`0 < 15 < 16`) startet `TAVERNE.IO` auf dem regulären Originalpfad mit `t = 14`.

### 4.3 Rezept `K6` (`known`)
- **Basis-Save (`B6D-TAV`):** Party vor regulärer Tavernentür, `c0` lebendig, Party-Gold gezielt auf die Quirk-Grenze gepatcht:
  | Offset (dez.) | Breite | Synthetischer Wert | Zweck |
  |---|---:|---|---|
  | `1006..1007` | 2 B (BE16) | `2` | `T_0 = 2` (symbolisch `G_start = (2, E_0)`) |
  | `1026..1027` | 2 B (BE16) | `E_0` (`0 < E_0 < P_rest`, symbolisch) | Grenzwert unter normalisiertem `P_rast_14`, aber `T_0 > 1` |
  | `1008..1015` / `1028..1035` | je 2 B | `0` | Übrige Party-Slots auf `0` (eindeutige Einzelzahler-Messung) |
- **Klickfolge:** Taverne betreten → `t = 14` über Weg A/B aktivieren → **Schlafen/Rasten (`odirb(0x12) == 3`)** wählen → Taverne verlassen → speichern (`N`) → Reload (`R`).
- **Was man beobachtet (`known`, `TAVERNE.IO 0x0018d..0x001e4` & `0x00239`):**
  - `0x00199` berechnet den Schlafpreis `P_rast_14` (`> 1999`, symbolisch `2 * 1000 + P_rest`).
  - `0x001bf` prüft `MAIN 0x4c98 > 1000` und subtrahiert an **`0x001cd` genau EINMAL `1000`** (`smainw(0x4c9a) = 1`) → **unnormalisiertes Zweiwort `(1, P_E)` mit `P_E >= 1000`**!
  - Im Zahlungs-Gate `0x00239` gilt `T_preis (1) < T_party (2)` → das Gate lässt die Zahlung **trotz `G_start < P_rast_14`** zu (Abweichung gegenüber normalisiertem `(2, P_rest)`!), und der anschließende Abzug `L_00b41` schreibt ein abweichendes Borgen/Restgold in `Save 1006..1007` / `1026..1027`!
- **Gegenprobe & Abbruch (`known`):** Gegenprobe mit `t = 13` (normalisiert `(1, P_E < 1000)`) zeigt normales Gate-Verhalten ohne unnormalisiertes Einerwort. Abbruch, falls `odirb(0x0c)` vor `0x00199` nicht auf `14` steht.

---

## 5. Skriptgestützte Konfliktprüfung & Reset-Bedarf (`known`)

Per Python-Skript wurden sämtliche Patch-Byte-Offsets aller 10 Fälle geprüft:

- **Gemeinsame Offsets (erfordern Reset zwischen Einzelproben):**
  - `Save 1036..1037` (`c0 bp[0]`): genutzt von **9 Fällen** (`D13`, `W11`, `H4`, `W23`, `W24`, `D12`, `W25`, `W26`, `W27`).
  - `Save 106..110` (`MAIN 0x50ae`) und `Save 339/539/739/8042`: geteilt innerhalb `6b` (`W23`, `W24`, `D12`).
  - `Save 18..19` (`scene`), `Save 20..21`, `Save 32..33`: geteilt innerhalb `6c` (`W25`, `W26`, `W27`).
  - `Save 1006..1007`, `Save 1026..1027` (`c0`-Gold): geteilt zwischen `H4` (`6a`) und `K6` (`6d`).
- **Disjunkte Spezial-Offsets (0 Konflikte):**
  - `D13`: `{447, 647, 847, 8150}`; `W11`: `{76, 77}`; `H4`: `{7638}`.
- **Reset-Fazit (`known`):** **Kein gemeinsamer Kombi-Patch ohne Reset!** Saubere Ausführung in **4 Teil-Bündeln (`6a`, `6b`, `6c`, `6d`)** mit jeweils hartem Basis-Save-Reset vor jeder Einzelprobe ergibt **0 unkontrollierte Offset-Konflikte**.

---

## 6. Übersicht nicht per Save-Patch isolierbarer Fälle & Risiken (`known` / `suspected`)

- **Nicht allein per Save-Patch isolierbar (`known`):**
  1. **`W25`, `W26`, `W27` (Fall B):** `MAIN 0x4aa0` ist nicht im Save serialisiert → natürlicher Szeneneinstieg über `scene == 9` (`AIGLE.IO`) bzw. `scene == 1` (`PUIT.IO`).
  2. **`K6` (`t = 14`):** `t` stammt aus Karten-Ebene `B` (`MAIN.IO 0x03183`) und ist nicht im Save serialisiert → DOSBox-X-Debugger (`TAVERNE.odirb(0x0c) = 14`) oder isolierte `CONT*.FIC`-Testkopie (`B = -15`).
- **Risiken (`known` / `suspected`):**
  1. `B6B-MAT69` (`W23`/`W24`/`D12`) und `B6C-AIGLE`/`B6C-PUIT` (`W25`–`W27`) setzen passende, noch unverbrauchte Szenen-Basis-Saves voraus (`suspected`).
  2. Bei `K6` (Weg A) muss der Debugger-Eingriff auf `TAVERNE.odirb(0x0c) = 14` strikt als **mit Laufzeit-Eingriff** (nicht als regulärer Save-Patch) im Ergebnisbericht protokolliert werden (`known`).
  3. `W11` erfordert einen friedlichen Akteur mit `T3d2e != 30` auf Distanz `0`, um Kampf-Abbruch zu vermeiden (`suspected`).
