# Ishar 1 — Vertrag für Zauber: Erlernen und Wirken (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`FRISE.IO` `3bd158963fda`, `STAGE.IO` `1b5f4b5ce722`, `MAIN.IO` `27c5834de005`). In Ishar 1 gibt es **kein** separates `GESORT.IO`; das komplette Wirken liegt direkt in `FRISE.IO`, das Erlernen gegen Gold in `STAGE.IO`. Keine Aussage über andere Editionen oder Plattformen.
- **Abnahmegrenze:** Rein statische Bytecode- und Save-Layout-Analyse über sämtliche `.IO`-Skripte im Profil. Es gilt eine strikte **Ishar-1-SAV-Schreibsperre**; es wurden keine Spielstände geschrieben und keine native Laufzeit-Abnahme durchgeführt. Keine Zaubernamen, keine Preise, keine Klassen-IDs, keine Stammdatenwerte, keine Originaltexte — nur Spruch-ID-Konstanten (`1..36`), Adressen und Writes.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode und Save-Sequenz belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Save-Format (`5216` Bytes):** 16-Bit-Skalare (`0x75`/`0x74`) sind `BE16`; Block-Arrays (`0x78`/`0x77`) sind 1:1 in `MAIN`-Reihenfolge abgelegt.

---

## 1. Slot-Format und Erlernen (`STAGE.IO` `1b5f4b5ce722`, `FRISE.IO` `3bd158963fda`, `MAIN.IO` `27c5834de005`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; Preistabellen und Klassen-IDs werden gemäß Regelwerk nicht veröffentlicht.

### 1.1 Slot-Format (`MAIN 0x16de`, `Save 788`)

- **Geometrie (`MAIN.IO 0x00113`, `0x048f5`, `known`):** `cdim var=0x16de, ndim=1, b2=0x01, dims=20`, Blockgröße `100` Bytes = `5` Slots × `20` Bytes Stride (**`Save 788 + 20s + k`, 1 Byte pro Spruchslot**, **nicht** `2k`).
- **Belegung:** Genutzt werden `k = 0..9` (`10` Spruchslots je Figur, Wert = 1-Byte-Spruch-ID `1..36`, `0` = leer; `k = 10..19` ungenutzt). Es wird **keine** separate Stärke pro Slot gespeichert; die Stärke beim Wirken kommt aus dem Figurenlevel (`0x167c`, `Save 738 + s`) und Mental (`0x16b4`, `Save 768 + s`).
- **Vorbereiteter Spruch (`MAIN 0x3ee6`, `Save 5021 + s`, 5 × `u8`):** Speichert die zuletzt gewählte Spruch-ID pro Figur (`FRISE.IO 0x02239`).

### 1.2 Alle Wege, wie ein Zauber in `0x16de` gelangt

1. **Aufnahme in die Party (`FRISE.IO L_03697`, `known`):** Kopiert `k = 0..2` aus der NPC-Stammdatentabelle (`0x221e[n, k]`) und nullt `k = 3..9` auf `0`.
2. **Erlernen in der Gilde / Schule (`STAGE.IO 0x00461..0x009ce`, `known`):**
   - **Gates:** Nur für zauberfähige Klassen (Klassen-Switch `0x001d4`/`0x002f0`/`0x00461`); Einzelzahler-Goldprüfung (`0x00747`: Gold des gewählten Slots `s` in `0x154e[s]`/`0x3770[s]` muss `>= Preis` sein, sonst Meldung `-21`, **0 Save-Writes**).
   - **Write-Reihenfolge (`L_00792..L_009ce`):**
     1. **Goldabzug zuerst (`0x007b2..0x007c0`):** Zieht den Preis via `L_009cf` (Borg-Logik über `1000`) von `Save 478 + 2s` (`0x154e`) und `Save 3993 + 2s` (`0x3770`) ab — **auch wenn die anschließende Lernprobe scheitert!**
     2. **Lernprobe (`0x007ea` / `0x00825`):** Prüft `rnd(13) + T_4010[spell_id - 1] < Attribut` (`0x1694` [`Save 753 + s`] bzw. `0x169c` [`Save 758 + s`], abhängig von der Klasse). Bei Misserfolg: Meldung `-49`, **kein Slot-Write** (Gold bleibt abgezogen!).
     3. **Slot-Write (`L_0085f`, bei Erfolg):**
        - Falls `0x16de[s][9] == 0` (noch ein freier Slot vorhanden): schreibt `spell_id` in den **ersten freien Slot** `k ∈ 0..9` (`Save 788 + 20s + k`, `0x00889`).
        - Falls `0x16de[s][9] != 0` (alle 10 Slots belegt, `L_008a7..0x009ce`): öffnet die Überschreib-Auswahl (`k ∈ 0..9`) und überschreibt den gewählten Slot `Save 788 + 20s + k = spell_id` (`0x009b8`).
3. **Keine anderen Lernpfade (`known`):** Weder Schriftrollen/Items noch Level-Up schreiben `0x16de`.

---

## 2. Wirken (`FRISE.IO L_02314..L_02d77`, `3bd158963fda`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; genaue Ziel-Trefferwahrscheinlichkeit der Hilfsroutine `L_02de6` nur strukturell über `0x1b22`/`L_02cee` zusammengefasst.

### 2.1 Einstieg, Ressourcen-Gate und Kostenformel

- **UI-Pfad (`FRISE.IO 0x020ad..0x02239`):** Spruch aus `0x16de[s][0..9]` wählen → wird in `MAIN 0x3ee6[s]` (`Save 5021 + s`) gemerkt → Auslösen ruft `L_02314` (`odirb(0x5d) = spell_id`).
- **Pre-Check (`0x02314..0x02333`):** Liest Stufe `lvl = 0x167c[s]` (`Save 738 + s`) und Mental `mp = 0x16b4[s]` (`Save 768 + s`). Gate: **`mp > 0`**; bei `mp <= 0` sofortiger Abbruch nach `L_02ce8` (**0 Save-Writes**).
- **Kostenbasis (`0x02337`):** `cost = T_4010[spell_id]` (`dirb(0x5c)`).
- **Abzug nach Effekt (`L_02cee`, `0x02cee..0x02d17`):**
  - **`mp_neu = max(0, mp − (cost + 5))`** → geschrieben nach **`Save 768 + s`** (`0x16b4[s]`, `0x02d0c`).
  - Bei Zielwahl-Abbruch (`target == -1`) oder ungültigem Ziel (`HP <= 0` bei Heilung): Sprung zu `L_02ce4` → **0 Save-Writes** (kein Mental-Abzug).
  - Bei misslungener Erfolgsprobe (`rnd(100) >= ...`) **nach** gültiger Zielwahl: Effekt bleibt aus, **`L_02cee` zieht trotzdem Mental ab!**
- **Spruchslots werden beim Wirken nicht verbraucht (`known`):** `0x16de` bleibt unverändert.

### 2.2 Erfolgsproben (`known`)

- **Auf Gruppenmitglied / Gruppe:** `rnd(100) < 8 · lvl + mp` (`0x02413`, `0x024a7`, `0x02563`, `0x02be6`, `0x02c6d`).
- **Auf Welt-Akteur / Gegner:** `rnd(100) < mp − 3 · (cost − lvl)` (`0x02515`, `0x02b9c`).

### 2.3 Effekt-Übersicht nach Spruch-ID-Konstanten (`0x023a2`, `1..36`, `known`)

| Spruch-ID(s) | Zielwahl | Persistente Haupt-Writes (Save-Offsets) | Formel / Besonderheit | Status |
|---|---|---|---|---|
| **`1, 2, 3`** | Party-Slot (`L_02f1a`, `HP > 0`) | `0x1542[t]` (`Save 468 + 2t`, HP) | Schleife `1..lvl`: `+= rnd(2 + 2·id) + 1`, geklemmt auf `maxHP` (`0x155a[t]`), danach `L_02cee`. | `known` |
| **`4, 5, 6`** | Party-Slot (`L_02f1a`) | `0x161c[t]` (`Save 668 + 2t`), `0x3dec[t]` (`Save 4921 + 10t`) | Timer `= 5·mp·lvl / 4` (kodiert mit `(id - 4) * 10000`), Icon via `L_02d18`, danach `L_02cee`. | `known` |
| **`7`** | Welt-Akteur (`L_02d80`) | `0x1ccc[npc]` (`Save 2148 + 2·npc`) | `= mp·lvl / 4`, danach `L_02cee`. | `known` |
| **`8`** | Party-Slot (`L_02f1a`) | `0x1658[t]` (`Save 718 + 2t`, Gift) | Wenn `0x1658[t] < 3`: setzt `0x1658[t] = 0` + Icon-Löschung `L_07d34`, danach `L_02cee`. | `known` |
| **`10`** | Spezial (`L_034aa`) | `0x22f2` + Charakterblock (`0x150c..0x1568`) | Ruft `L_034aa`, danach `L_02cee`. | `known` |
| **`12`** | Party-Slot (`L_02f1a`) | `0x1604[t]` (`Save 648 + 2t`), `0x3dec[t]` | Status-Timer (Entitäts-Durchgang) + Icon `12`, danach `L_02cee`. | `known` |
| **`13`** | Spezial (`L_03258`) | `0x3a48` (`Save 4333`) | Ruft `L_03258`, danach `L_02cee`. | `known` |
| **`14, 17, 18, 19, 23, 31, 32`** | Welt-Akteur (`L_02d80`) | `0x1b22[npc]` (`Save 1728 + 2·npc`) | Schadenszauber über `L_02de6` (inkl. Item-`40`-Sonderprüfung gegen NPC `39`, §3), danach Mental-Abzug. | `known` |
| **`15`** | Party-Slot (`L_02f1a`) | `0x1542[t]` (`Save 468+2t`), `0x1536[t]` (`Save 458+2t`), `0x364c` (`Save 3758`) | Wiederbelebung (setzt HP, XP, Formationsraster), danach `L_02cee`. | `known` |
| **`16`** | Hybrid (`L_02e93`) | `0x1d5a`, `0x1610` (`Save 658+2t`), `0x3dec` | Status-Timer + Icon, danach `L_02cee`. | `known` |
| **`20, 22, 26, 33`** | Welt-Akteur (`L_02d80`) | `0x39ba`, `0x1de8`, `0x1c3e`, `0x3ad6` (`Save 4473+2·npc`) | Gegner-Zustandstimer (`mp·lvl / 4`), danach `L_02cee`. | `known` |
| **`24, 27, 28`** | Party-Slot (`L_02f1a`) | `0x15f8` (`Save 638+2t`), `0x1628` (`Save 678+2t`), `0x1640` (`Save 698+2t`), `0x3dec` | Einzel-Schutz-/Status-Timer + Icon via `L_02d18`, danach `L_02cee`. | `known` |
| **`25`** | Fläche (`L_02f66`) | `0x1b22`, `0x1ccc` (`Save 1728`, `2148`) | Ruft `L_02f66`, danach `L_02cee`. | `known` |
| **`30`** | Party-Slot (`L_02f1a`) | `0x39ae` (`Save 4183+2t`), `0x1542` (`Save 468+2t`), `0x3dec` | Unverwundbarkeits-Timer + HP-Set + Icon `30`, danach `L_02cee`. | `known` |
| **`34`** | Spezial (`L_033d0`) | `0x3a48` (`Save 4333`), `0x22f2` (`Save 3688`) | Ruft `L_033d0`, danach `L_02cee`. | `known` |
| **`35, 36`** | Ganze Gruppe (`0..4`, `HP > 0`) | `0x161c` (`Save 668+2c`) bzw. `0x15f8` (`Save 638+2c`), `0x3dec` | Gruppen-Timer (`5·mp·lvl / 4` bzw. `3·mp·lvl / 4`) + Icon via `L_02d18`, danach `L_02cee`. | `known` |
| **`9, 11, 21, 29`** | — | **keine** (direkt `L_02ce4`) | No-Op im Switch (**0 Save-Writes**, kein Mental-Abzug). | `known` |

### 2.4 Write-Reihenfolge beim erfolgreichen Wirken (`known`)

1. Effekt-Writes auf Ziel (`0x1542`, Status-Timer `0x15f8..0x1658`/`0x39ae`, Gegner-HP `0x1b22` oder Gegner-Timer),
2. ggf. Icon-Eintrag in `0x3dec[t][0..9]` (`Save 4921 + 10t + slot`, via `L_02d18`),
3. Mental-Abzug `Save 768 + s = max(0, mp − (cost + 5))` (`L_02cee`, `0x02d0c`).

---

## 3. Interaktion mit Items und Stapeln (`known`)

- **Item `40` im Inventar (`FRISE.IO 0x02341..0x0236f`, `0x02e18`):** Vor dem Zauber-Switch prüft `FRISE.IO`, ob der Zaubernde in Inventarslots `k = 0..10` (`0x1568[s][k]`, `Save 498 + 26s + 2k`) den Code **`40`** trägt (`dirb(0x8f) = 1`). In `L_02de6` (`0x02e18`) wird `dirb(0x8f) == 1` speziell gegen **NPC `39`** ausgewertet. Item `40` wird dabei **nicht** verbraucht.
- **Keine Item-/Stapel-Erzeugung oder -Verbrauch:** Kein Zauber in `FRISE.IO 0x023a2..0x02ce4` erzeugt Items oder verändert Stapelzähler `0x3e22` (`Save 4971`). (Ausnahme: Spezialzauber `10` ruft `L_034aa`, das einen Charakterblock inkl. `0x1568` beschreibt.)

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Kein separates `GESORT.IO`:** Zauberwirken liegt direkt in `FRISE.IO` (`0x02314..0x02d77`), Erlernen in `STAGE.IO`.
2. **Slot-Geometrie (`Save 788 + 20s + k`, 1 Byte/Slot):** Stride `20` mit `10` genutzten 1-Byte-Slots (`k = 0..9`) ohne separate Spruchstärke pro Slot.
3. **Mental-Abzugsformel:** Ishar 1 zieht **`cost + 5`** (`T_4010[id] + 5`, Clamp `0`) ab; Ishar 2 (`GESORT.IO`) zieht `3 · power` ab.
4. **Lernprobe mit Vorab-Goldabzug (`STAGE.IO`):** Gold wird vor der Probe abgebucht; bei verfehlter Probe bleibt das Gold verloren und kein Slot wird beschrieben. Bei vollen 10 Slots erlaubt `STAGE.IO` das Überschreiben eines gewählten Slots.
5. **Spruch-No-Ops:** IDs `9, 11, 21, 29` springen direkt zu `L_02ce4` (0 Writes).

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show d4fa015:<pfad>` geprüft; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statische Inspektion; keine Builds, keine Tests, keine native Abnahme.

- `src/lib/ishar/ishar1-save-layout.ts` deckt das `5216`-Byte-Rohlayout inkl. `Save 768` (Mental), `Save 788` (Zauberslots), `Save 4921` (`0x3dec`) und `Save 5021` (`0x3ee6`) ab; es gibt im Kit `d4fa015` **keine** Ishar-1-Zauber-Laufzeit (weder für `STAGE.IO` noch für `FRISE.IO L_02314`).

---

## 6. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle im synthetischen `5216`-Byte-Save-Puffer (`MAIN.IO` `27c5834de005`, keine Original-Stammdatenwerte):

1. **TF-01 — Erlernen in ersten freien Slot (`STAGE.IO L_0085f`):**
   - *Vorbedingung:* Slot `s = 0` mit ausreichend Gold (`Save 478..479`, `Save 3993..3994`), `Save 788..790 = [1, 4, 0]`, `Save 797 = 0` (`k = 9` frei), bestandene Lernprobe für `id = 8`.
   - *Erwartung:* Gold sinkt um Preis → **`Save 790 = 8`** (`k = 2`); `Save 788`, `789` unverändert.
2. **TF-02 — Erlernen bei fehlgeschlagener Probe (`STAGE.IO 0x00818`):**
   - *Vorbedingung:* Wie TF-01, aber Lernprobe schlägt fehl.
   - *Erwartung:* Gold ist abgebucht, **`Save 788..797` bleiben unverändert**.
3. **TF-03 — Wirken abgelehnt bei `Mental == 0` (`FRISE 0x0232a`):**
   - *Vorbedingung:* `Save 768 = 0` (`0x16b4[0]`), `id = 1`.
   - *Erwartung:* Sofortiger Abbruch nach `L_02ce8` → **0 Save-Writes**.
4. **TF-04 — Heilzauber (`id = 1`, `FRISE L_023f4`) mit `maxHP`-Clamp und Mental-Abzug:**
   - *Vorbedingung:* Zauberer `s = 0` (`Save 768 = 40`, `Save 738 = 2`, `T_4010[1] = 10`), Ziel `t = 1` (`Save 470..471 = 18`, `Save 490..491 = 20`). Erfolgsprobe bestanden.
   - *Erwartung:* `Save 470..471` steigt (geklemmt auf `20`) → `Save 768` sinkt auf **`25`** (`40 - (10 + 5)`); Spruchslots `Save 788..797` unverändert.
5. **TF-05 — Gift-Heilung (`id = 8`, `FRISE L_02553`, Gate `< 3` vs. `>= 3`):**
   - *Fall A:* `Save 720..721 = 2` (`0x1658[1] < 3`) → **`Save 720..721 = 0`**, Mental sinkt um `cost + 5`.
   - *Fall B:* `Save 720..721 = 3` (`>= 3`) → `Save 720..721` bleibt `3`, Mental sinkt trotzdem um `cost + 5`.
6. **TF-06 — No-Op-Spruch (`id ∈ {9, 11, 21, 29}`):**
   - *Erwartung:* Direkter Sprung nach `L_02ce4` → **0 Save-Writes**, `Save 768 + s` unverändert.
