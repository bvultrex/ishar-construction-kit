# Ishar 2 – Lokaler Codex-Testvertrag: Boden-Drop (`G02`, `D1–D13`) & Ausrüstungsslots `11/13/14` (`G05`, `E1–E16`)

Stand: rein statischer Testvertrag (keine neue Forschung, kein Emulator-Lauf, keine Produktänderung). Alle Ausgangs- und Erwartungswerte sind vollständig synthetisch. Keine Item- oder Figurennamen, keine Originalwerte; Rüstungsänderungen werden ausschließlich symbolisch (`±Δ`, Wrap `mod 256`) angegeben. Jeder Befund trägt eine explizite Evidenzstufe (`known` / `suspected` / `unknown`).

**Quellen (SHA-256-Präfix ≤ 12 Zeichen / Commit):**

- **Statische Verträge:** `ground-drop-pickup-contract.md` (N95, `SOURIS.IO` `78df7c73f880`, `AFFOBJ.IO` `40b882fbadff`), `equip-slots-11-13-14-contract.md` (N59, `FRISE.IO` `27117c124caf`), `code16-cursor-drop-contract.md`, `code16-nonstack-swap-d1d2-contract.md` (N102), `portrait-drop-transfer-contract.md` (N92), `alchemy-brew-contract.md` (N89)
- **Native Nachweise (Hoth & Alderaan):** `ground-drop-pickup-native.md` (N100), `ground-drop-edge-cases-native.md`, `code16-ground-discard-native.md` (N67), `world-item-use-native.md` (N113), `equip-slots-11-14-native.md` (N64), `equip-slot13-native.md` (N66), `equip-band-redirect-native.md` (N73), `door-forms-armor-wrap-native.md` (N131, Wrap `mod 256`)
- **Branch-Stand (`git fetch` mit vollem Refspec, nur `git show`):** `origin/workbench/playable-slice` Commit **`d4fa015`** (nicht neuer als `d4fa015`; lokaler Clone-`HEAD` unverändert `bb42748`); `origin/grok/reports-2026-10-18` Commit `0848fe4`.

---

## 1. G02 – Boden-Drop (`D1–D13`)

### 1.1 Relevante Save-Felder & Write-Reihenfolge (`SOURIS.IO 0x007b0..0x00a1a`, `known`)

- **Bodentabelle (`id = 0..199`, direkt indiziert über `id`, keine Freiliste, keine Kompaktierung):**
  - `Save[736 + id]` (`map`), `Save[336 + id]` (`row`), `Save[536 + id]` (`col`), `Save[8039 + id]` (`facing`).
- **Write-Reihenfolge beim regulären Drop (`0x009ce..0x009f0`):**
  1. `Save[736 + id] = map`
  2. `Save[336 + id] = targetRow`
  3. `Save[536 + id] = targetCol`
  4. `Save[8039 + id] = facing`
  5. Cursor transient auf `0` (`0x2d16 = 0`).
- **Zielzelle:** `map == 1` → Frontzelle `(r + dr, c + dc)` nach `facing` (`1: (0,-1)`, `2: (+1,0)`, `3: (0,+1)`, `4: (-1,0)`); `map != 1` → aktuelle Partyzelle `(r, c)`.
- **Code `16` (`Save 10..13`):** Ohne Entitäts-Treffer (`T3d2e ∈ {25, 41}`) fällt Code `16` regulär in den Boden-Drop; `Save[10..11]` und `Save[12..13]` bleiben dabei unverändert.

### 1.2 Synthetische Testfälle `D1–D13`

Gemeinsame Basis: gültiger 8359-Byte-Puffer, Charakterblatt geschlossen (`0x2ab7 == 0`), Viewport-Klick (`x < 256 && y > 72`), Normalmodus (`0x4aa0 == 0`), Party auf `(r, c)` mit `facing = 2`, Frontzelle `(r + 1, c)`, `Save[336/536/736/8039 + id] = 0`, `Save[10..13] = (123, 456)`, kein Bodenobjekt unter dem Mauszeiger (`ctstform(512, 0) == -1`), sofern nicht anders angegeben.

| ID | Ausgangszustand (synthetisch) | Aktion | Bodentabelle (`336/536/736+id`; `8039+id`) | Cursor & `Save 10/12` | Evidenz |
|---|---|---|---|---|---|
| `D1` | `map = 1`, `facing = 2`, Cursor `9` | Klick auf freien Boden | `745=1`, `345=r+1`, `545=c`, `8048=2` (Frontzelle) | Cursor `0`; `Save 10/12` unverändert | **nativ** (N100 `SW-GND1`, `known`) |
| `D2` | `map = 3` (`!= 1`), `facing = 2`, Cursor `9` | Klick auf freien Boden | `745=3`, `345=r`, `545=c`, `8048=2` (aktuelle Zelle `(r, c)`) | Cursor `0`; `Save 10/12` unverändert | **nativ** (N100 `SW-GND2`, `known`) |
| `D3` | `map = 1`, `facing = 2`, Cursor `16`, `Save[10..13] = (1234, 5678)` | Klick auf freien Boden (kein Akteur-Treffer) | `752=1`, `352=r+1`, `552=c`, `8055=2` | Cursor `0`; **`Save 10..13` bleiben `(1234, 5678)`** | **nativ** (N100 `SW-GND7`, N67, `known`) |
| `D4` **Ablehnung** | `map = 1`, Cursor `9`, Boden-ID `10` liegt unter dem Mauszeiger (`ctstform(512) != -1`) | Klick auf bestehendes Bodenobjekt | **0 Writes** | Cursor bleibt `9`; `Save 10/12` unverändert | **nativ** (N100 `SW-GND3`, `SW-GDE-8`, `known`) |
| `D5` **Ablehnung** | `map = 1`, Cursor Stapelcode `-55` (`q = 3`) bzw. `-57` (`q = 1`) | Klick auf freien Boden | **0 Writes** (`0x007b0` erfordert `> 0`) | Cursor unverändert | **nativ** (N100 `SW-GND4A`, `SW-GND6`, `known`) |
| `D6` **Ablehnung** | `map = 1`, Cursor Nicht-Stapel `-89` (außerhalb Trigger `L_00a1f`) | Klick auf freien Boden | **0 Writes** | Cursor bleibt `-89` | **nativ** (N100 `SW-GND4B`, `known`) |
| `D7` | `map = 1`, Frontzelle unbegehbar (`A = 0xFF`), Cursor `9` bzw. `10` | Klick auf freien Boden | regulärer 4-Feld-Write auf Frontzelle `(r+dr, c+dc)` (keine Kartenkollisions-Abweisung) | Cursor `0` | **nativ** (`ground-drop-edge-cases-native.md` `SW-GDE-2..6`, `known`) |
| `D8` | `map = 1`, ID `10` liegt auf Frontzelle, Cursor `9`, Klick **neben** Hitbox von `10` (`ctstform(512) == -1`) | Klick auf freien Bereich | `745/345/545/8048` gesetzt; Eintrag `10` (`746/346/546/8049`) bleibt unverändert (Koexistenz auf gleicher Zelle) | Cursor `0` | **nativ** (`ground-drop-edge-cases-native.md`, `known`) |
| `D9` | `map = 5` (`!= 1`), Nischenzelle `A == 78, B == -34`, Cursor `17` (`17..22`), `Save[7455] = 0` | Klick auf freien Boden | `753=5`, `353=r`, `553=c`, `8056=facing` + **`Save[7455] = 1`** | Cursor `0` | **nativ** (N113 `WIU1B`, `known`) |
| `D10` | `map = 4` (`!= 1`), `facing = 3`, Cursor `16`, `Save[10..13] = (1101, 1)` | Klick auf freien Boden (kein Akteur-Treffer) | `752=4`, `352=r`, `552=c`, `8055=3` (aktuelle Zelle) | Cursor `0`; **`Save 10..13` bleiben `(1101, 1)`** | **statisch** (N95 `T2`, `known` statisch) |
| `D11` | `map = 1`, Eintrag `id = 9` im Save bereits `!= 0` (`345/545/745 != 0`), Cursor `9` | Klick auf freien Boden | Original: überschreibt 4 Bytes direkt an Index `9` (keine Freiliste). *Kit-Hinweis: bewusster Fail-Closed-Guard (`null`) als Duplikatschutz.* | Original: Cursor `0` (Kit: `null`, 0 Writes) | **statisch** (N95 §1, §4, `known` statisch) |
| `D12` **Ablehnung** | Cursor `9` (`∉ 2..6`) auf `mat 69` ODER Cursor `3` (`2..6`) auf `mat 69` bei vollen `Save[106..110]` | Klick auf `mat 69` | **0 Writes** (kein Fallthrough zum Boden-Drop) | Cursor unverändert | **statisch** (N95 §2.2, N98, `known` statisch) |
| `D13` | `map = 1`, Cursor positive ID `111` (Bereich `111..199`) | Klick auf freien Boden | schreibt 4 Bytes an `336/536/736/8039 + 111`; außerhalb `AFFOBJ.IO`-Anzeigegrenze (`<= 110`) | Cursor `0` | **statisch** (N95 §1, `known` statisch) |

---

## 2. G05 – Ausrüstungsslots `11`, `13`, `14` (`E1–E16`)

### 2.1 Relevante Save-Felder, Band-Umleitung & Gates (`FRISE.IO 0x026cf..0x02c0e`, `known`)

- **Save-Offsets Figur `c`:**
  - Slot `11`: `Save[1058 + 30*c]` (BE16, Codebereich `-81..-60`, Speicherung `Code + 1`, Entnahme `stored - 1`).
  - Slot `13`: `Save[1062 + 30*c]` (BE16, Codebereich `-49..-40`, Speicherung `Code + 1`, Entnahme `stored - 1`).
  - Slot `14`: `Save[1064 + 30*c]` (BE16, Codebereich `-39..-30`, Speicherung `Code + 1`, Entnahme `stored - 1`).
  - Rüstung: `Save[1336 + c]` (Byte, **8-Bit-Wrap `mod 256`**, kein Clamp — nativ bestätigt in N131).
  - Slot-11-Gates: `S = Save[1301 + c] + Save[1296 + c]` (Wert-Gate: `S >= S_min(code)` für `{-63, -65, -67, -69, -71}`), `F = Save[111 + c]` (Flag-Gate: `F==0` sperrt `{-77, -75}`; `F==1` erlaubt nur `{-81, -79, -77, -75, -73, -71}`).
  - Code `-31` auf Slot `14` (`L_02bb7`): toggelt `Save[6561 + a]` (`0 <-> 252`) für alle `a ∈ 90..109` mit `Save[4911 + a] == 43` (nativ bewiesen: `a = 110` wird **nicht** beschrieben, N64).
- **Band-Umleitung (`0x027b3..0x02826`):** Bei gehaltenem Cursor (`0x2d16 != 0`) lenkt jeder Klick auf eines der vier Ausrüstungsbänder (`11..14`) einen gültigen Ausrüstungscode automatisch in seinen Zielslot (`-81..-60 -> 11`, `-89..-82 -> 12`, `-49..-40 -> 13`, `-39..-30 -> 14`).

### 2.2 Synthetische Testfälle `E1–E16` (Rüstungs-Delta ausschließlich symbolisch `±Δ`, Wrap `mod 256`)

Gemeinsame Basis: Figur `c = 0` belegt, Charakterblatt offen (`0x2ab7 == 1`), Start-Rüstung `Save[1336] = A` (z. B. `A = 20`), `S >= S_min(code)`, `F = 0`, Zielslot `= 0`, sofern nicht anders angegeben.

| ID | Ausgangszustand (synthetisch) | Aktion | Slot- & Nebenwrites | Rüstung `Save[1336+c]` & Cursor | Evidenz |
|---|---|---|---|---|---|
| `E1` | `slot[11] = 0`, `S >= S_min(-65)`, `F = 0`, Cursor `-65` | Ablage auf Slot `11` | `slot[11]: 0 -> -64` (`-65 + 1`) | `(A + Δ_65) mod 256`; Cursor `0` | **nativ** (N64 `SW-E11A`, `known`) |
| `E2` | `slot[11] = -64` (`old = -65`), `S >= S_min(-69)`, `F = 0`, Cursor `-69` | Tausch auf Slot `11` | `slot[11]: -64 -> -68` (`-69 + 1`) | `(A + Δ_69 − Δ_65) mod 256`; Cursor `-65` | **nativ** (N64 `SW-E11B`, `known`) |
| `E3` **Ablehnung** | `slot[11] = 0`, **`S < S_min(-63)`**, `F = 0`, Cursor `-63` | Ablage auf Slot `11` | **0 Writes** (Wert-Gate) | `A` unverändert; Cursor bleibt `-63` | **nativ** (N64 `SW-E11C`, `known`) |
| `E4` **Ablehnung** | `slot[11] = 0`, **`F = 0`**, Cursor `-77` | Ablage auf Slot `11` | **0 Writes** (Flag-Gate `F == 0`) | `A` unverändert; Cursor bleibt `-77` | **nativ** (N64 `SW-E11D`, `known`) |
| `E5` **Ablehnung** | `slot[11] = 0`, `S >= S_min(-63)`, **`F = 1`**, Cursor `-63` | Ablage auf Slot `11` | **0 Writes** (Flag-Gate `F == 1`) | `A` unverändert; Cursor bleibt `-63` | **nativ** (N64 `SW-E11E`, `known`) |
| `E6` | `slot[13] = 0`, Cursor `-45` (`-48..-40`) | Ablage auf Slot `13` | `slot[13]: 0 -> -44` (`-45 + 1`) | `A` unverändert (`Δ = 0`); Cursor `0` | **nativ** (N66 `SW-E13A`, `known`) |
| `E7` | `slot[13] = -44` (`-45`), Cursor `0` | Entnahme aus Slot `13` | `slot[13]: -44 -> 0` | `A` unverändert (`Δ = 0`); Cursor `-45` | **nativ** (N66 `SW-E13B`, `known`) |
| `E8` | `slot[13] = -44` (`-45`), Cursor `-42` | Tausch auf Slot `13` | `slot[13]: -44 -> -41` (`-42 + 1`) | `A` unverändert (`Δ = 0`); Cursor `-45` | **nativ** (N66 `SW-E13C`, `known`) |
| `E9` **Ablehnung** | `slot[13] = 0` bzw. `-44`, Cursor `9` (`∉ -49..-40`) | Ablage auf Slot `13` | **0 Writes** | `A` unverändert; Cursor bleibt `9` | **nativ** (N66 `SW-E13F/G`, `known`) |
| `E10` **Sonderfall `-49`** | `slot[13] = 0` bzw. `-44`, Cursor `-49` (Stapel-Überschneidung) | Ablage / Tausch `-49 ↔ -45` auf Slot `13` | `slot[13] -> -48`; `Save[7629+20c+10]` wird in `0x02731..0x02a66` **nicht** verändert; Tausch `-45` auf `-48` liefert `-49` zurück | `A` unverändert (`Δ = 0`); Cursor `0` bzw. `-45`/`-49` | **nativ** (N66 `SW-E13D/E/H`, N73 `3a/3b`, `known`) |
| `E11` | `slot[14] = 0`, Cursor `-31`; `Save[4911+a] = 43` für `a ∈ {89,90,109,110,111}`, `Save[6561+a] = 0` | Ablage `-31` auf Slot `14` | `slot[14]: 0 -> -30`; **`Save[6561+90]` & `Save[6561+109]: 0 -> 252`**; `89, 110, 111` bleiben `0` | `A` unverändert (`Δ = 0`); Cursor `0` | **nativ** (N64 `SW-E14A`, `known`) |
| `E12` | `slot[14] = -30` (`-31`), `Save[6561+90/109] = 252`, Cursor `0` | Entnahme aus Slot `14` | `slot[14]: -30 -> 0`; **`Save[6561+90]` & `Save[6561+109]: 252 -> 0`** | `A` unverändert (`Δ = 0`); Cursor `-31` | **nativ** (N64 `SW-E14B`, `known`) |
| `E13` **Band-Umleitung** | `slot[12] = 0`, `slot[13] = 0`, Cursor `-45` (Slot-13-Code) | Klick auf **Slot-12-Band** (oder Fremd-Code auf Slot-13-Band) | Umleitung nach Codebereich: **`slot[13]: 0 -> -44`**, `slot[12]` bleibt `0` | `A` unverändert (`Δ = 0`); Cursor `0` | **nativ** (N73 Fälle `1` & `2`, `known`) |
| `E14` **Wrap mod 256** | Fall A: `A = 254` (Anlegen); Fall B: `A = 1` (Ablegen), Rüstungs-Code mit Delta `Δ > 1` | Anlegen / Ablegen (Überlauf > 255 & Unterlauf < 0) | Slot-Write regulär | **`(254 + Δ) mod 256`** bzw. **`(1 − Δ) mod 256`** (echter Wrap, kein Clamp) | **nativ** (N131 `A1–A4` Hand `9/10`; analoge `cadd`/`csub`-Byte-Arithmetik, `known`) |
| `E15` **Slot-11-Wrap** | `slot[11] = -70` (`-71`), `A = 250`, `S >= S_min(-71)`, `F = 0`, Cursor `-69` | Tausch `-69` gegen `-71` auf Slot `11` | `slot[11]: -70 -> -68` | **`(250 + Δ_69 − Δ_71) mod 256`** (Zwischenüberlauf > 255 wrappt exakt); Cursor `-71` | **statisch** (N59 `E4` + N131 `amaintc`-Wrap, `known` statisch) |
| `E16` **Gate-Grenze** | Figur `c = 0` mit `HP <= 0`, Charakterblatt offen (`0x2ab7 == 1`); bzw. `slot[11] = stored != 0` bei Entnahme | Entnahme / Ablage auf Slot `11/13/14` | kein `HP > 0`-Gate in `0x026cf..0x02a66`; Entnahme hat keine Codebereichs-Prüfung | regulärer Slot-/Rüstungs-Write | **statisch** (N59 §2, `known` statisch) |

---

## 3. Kit-Abweichungen gegen `workbench/playable-slice` (`d4fa015`, `known`)

Statische Prüfung per `git show origin/workbench/playable-slice:...` gegen Commit **`d4fa015`** (lokaler `HEAD` bleibt `bb42748`, keine Produktänderung).

| Bereich | Datei (`d4fa015`) | Zeilen | Konkrete Abweichung / Lücke |
|---|---|---|---|
| **G02 Drop-Whitelist** | `src/lib/ishar/original-ground-runtime.ts` | Z. 39–49 (insb. Z. 40, 43) | `dropOriginalGround` sperrt hart `![9, 10].includes(id)` und `view.map !== 1` (Z. 40) → lehnt Code `16`, Codes `17..22`, alle übrigen positiven IDs `1..110` sowie `map != 1` (aktuelle Zelle `(r, c)`) mit `null` ab. Z. 43 blockt zudem bei `336/536/736 + id != 0` (bewusster Duplikatschutz ggü. Original-Überschreiben in `D11`). |
| **G02 Drop-UI** | `src/routes/playtest.tsx` | Z. 957, 1310 | Ruft `dropOriginalGround` (Z. 957) auf und blendet den Ablege-Button explizit nur für `[9, 10].includes(originalHeld.id)` ein (Z. 1310) → Code `16` und weitere positive IDs sind per UI nicht ablegbar. |
| **G05 Equip-Adapter** | `src/lib/ishar/original-equipment-runtime.ts` | Z. 3–4, 11, 19 | `ORIGINAL_PROVEN_EQUIPMENT_SLOT = 12` (Z. 3) und `originalProvenEquipmentCode` nur `-89..-82` (Z. 4); `takeOriginalEquipmentItem` (Z. 11) und `placeOriginalEquipmentItem` (Z. 19) lehnen Slots `11`, `13` und `14` pauschal mit `null` ab. Wert-Gate (`S`), Flag-Gate (`F`), Band-Umleitung (`0x027b3..0x02826`) und `L_02bb7` (`-31`, `a = 90..109`) fehlen vollständig. |
| **G05 Code `-31` / Slot 13–14** | `src/lib/ishar/original-inventory-runtime.ts` | Z. 6–9 | `simpleOriginalInventoryCode` (Z. 6) deckt `-89..-60` (Slot `11`/`12`) und `-29..-25` ab, enthält aber **nicht** `-48..-40` (Slot `13`) und **nicht** `-39..-30` inkl. **`-31`** (Slot `14`) → keine Inventarbewegung dieser Codes möglich. *(Positiv: Rüstungs-Wrap `& 255` in `original-equipment-runtime.ts:14,23` und `original-inventory-runtime.ts:31,60` ist bereits konform zu N131.)* |
| **G05 Equip-UI** | `src/routes/playtest.tsx` | Z. 1326, 1331, 1333 | Z. 1326 blendet `index === 11 || index >= 13` explizit aus (`return null`); Z. 1331 und Z. 1333 verdrahten Entnahme/Ablage ausschließlich für `index === 12` (`placeOriginalEquipmentItem(..., 12)`). |

---

## 4. Abnahmegrenzen & Kandidaten für native Proben

### 4.1 Abnahmegrenzen
- **G02 (`13` Fälle `D1–D13`):** `9` nativ belegt (`D1–D9`), `4` nur statisch (`D10–D13`), `0` `pending`.
- **G05 (`16` Fälle `E1–E16`):** `14` nativ belegt (`E1–E14`), `2` nur statisch (`E15–E16`), `0` `pending`.
- **Gesamt (`29` Fälle):** `23` nativ belegt, `6` nur statisch, `0` `pending`.
- **Grenzen:**
  - Alle nativen Läufe sind isolierte synthetische Patch-Läufe in DOSBox-X; der Kit-Abgleich gegen `d4fa015` ist rein statisch via `git show`.
  - Für `E10` (`-49` auf Slot `13`) bleibt es eine Produktentscheidung im Kit, ob die Original-Überschneidung mit dem Stapelcode `-49` bewusst ausgeklammert wird, bis das Cursor-Mengenmodell dafür festgelegt ist.
  - Passive Kampfeffekte von Slot `13`/`14` außerhalb `0x026cf..0x02a66` sind nicht Teil dieses Vertrags (`unknown`).

### 4.2 Kandidaten für gezielte native Proben (Hoth / Alderaan)
1. **`D10` — Code `16` Boden-Drop auf `map != 1` (z. B. `map = 3` oder `4`) mit `Save 10..13 != 0`:** N100 (`SW-GND7`) und N67 prüften Code `16` bisher nur auf `map == 1`; eine Kurzprobe auf `map != 1` bestätigt den Erhalt von `Save 10..13` auch im `(r, c)`-Zweig (`0x00958`).
2. **`D11` — Überschreib- vs. Duplikatverhalten bei bereits belegtem Bodenslot `Save[336/536/736 + id] != 0`:** Klärt nativ, ob ein Drop derselben positiven `id` die bestehenden 4 Bytes still überschreibt (statisch N95 §1) — relevant für die bewusste Abgrenzung zum Kit-Guard in `original-ground-runtime.ts:43`.
3. **`E15` — Slot-`11`-Rüstungs-Wrap `mod 256` direkt beim Tausch über `255`/`0`:** N131 hat den 8-Bit-Wrap nativ an Hand `9/10` bewiesen; eine kurze Slot-`11`-Tauschprobe mit `A = 250` bestätigt das identische Wrap-Verhalten auch in `L_029ec` (`0x02a3e`/`0x02a5c`).
4. **`E16` — Slot-`11/13/14`-Entnahme/Ablage bei `HP <= 0` (offenes Charakterblatt):** Statisch fehlt in `0x026cf..0x02a66` jedes `HP > 0`-Gate (anders als beim Porträt-Drop `0x007c9`); eine native Probe sichert ab, ob das Charakterblatt einer toten Figur den Klick durchlässt.
