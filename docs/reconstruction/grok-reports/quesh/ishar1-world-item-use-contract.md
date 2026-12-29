# Ishar 1 — Vertrag für Item-auf-Welt-Interaktionen, Türen und Schlüssel (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`SOURIS.IO` `2bbc1362e2f8`, `PCAVE.IO` `b190ee04ebc6`, `MORGU.IO` `aca38f9816d7`, `FRISE.IO` `3bd158963fda`, `GERDEP.IO` `8b3f93c1acf8`, `MAIN.IO` `27c5834de005`). Keine Aussage über andere Editionen oder Plattformen.
- **Abnahmegrenze:** Rein statische Bytecode-, Formtabellen- und Save-Layout-Analyse. Es gilt eine strikte **Ishar-1-SAV-Schreibsperre**; es wurden keine Spielstände geschrieben und keine native Laufzeit-Abnahme durchgeführt. Keine Originaltexte, keine Namen, nur Konstanten und Writes.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode, ALIS-Formtabelle und Save-Sequenz belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Save-Format (`5216` Bytes):** 16-Bit-Skalare (`0x75`/`0x74`) sind `BE16`; Block-Arrays (`0x78`/`0x77`) sind 1:1 in `MAIN`-Reihenfolge abgelegt.

---

## 1. Einstieg und Negative Codes auf Welt-Entitäten, Türen und Zellen (`SOURIS.IO` `2bbc1362e2f8`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; nur Viewport-Klicks im Weltbereich (`x < 256 && y > 72 && MAIN 0x137f == 0`, `SOURIS.IO 0x00405..0x008e5`) und die direkt angestoßenen Empfänger-Skripte.

### 1.1 Hauptverzweigung bei Linksklick (`MAIN 0x007a == 1`)

| Zweig (`SOURIS.IO`) | Gate | Verhalten | Status |
|---|---|---|---|
| `0x00432..0x0066e` | `0x1506 == 0 && 0x2339 == 0 && 0x3d08 == 0` | Boden-Aufheben (`ctstform(128)` / `cftstmov(128)`), sonst Schalter/Hebel (`ctstform(64)` → Signal `20`). | `known` |
| `0x00672..0x00711` | `MAIN 0x2339 == 1` | Zielwahl-/Übergabemodus (`ctstform(1)` → `0x3666`/`0x3668` für `FRISE.IO`), plus Sonderpfad Code `32` (§2.2). | `known` |
| `0x00715..0x00766` | `MAIN 0x3d08 == 1` | Schloss-/Schalter-Zielwahl (`ctstform(32)` → `cmatent & 31`, sonst `ctstform(64)` → `cmatent`, an `FRISE.IO` über `0x3666`/`0x3668`). | `known` |
| `0x0076a..0x008e4` | **`MAIN 0x1506 > 0 && MAIN 0x399e == 0`** | Positive Codes auf Welt-Entitäten (Code `31`), Maske `128`, Türen (Maske `32`), Boden-Drop. | `known` |

### 1.2 Negative Codes (`MAIN 0x1506 < 0`) im Welt-Viewport

- **Keine Negativ-Code-Trigger in `SOURIS.IO` (`known`):** Ishar 1 besitzt **kein** Gegenstück zu Ishar-2-`L_00a1f`. Bei `MAIN 0x1506 < 0` (inkl. Stapel `-66..-57`) im Normalmodus (`0x2339 == 0 && 0x3d08 == 0`) scheitert `0x0076a` (`0x1506 > 0`) sofort und springt nach `L_008e5`:
  - **0 Save-Writes**, **0 Signale**, **Cursor bleibt unverändert**.
- **Kein Quirk mit unbeabsichtigtem Cursor-Verlust (`known`):** Da es keinen `L_00a1f`-Sammelzweig gibt, werden fremde negative Codes in `SOURIS.IO` niemals ohne Signal verbraucht.
- **Einziger negativer Welt-Tür-Check (passiv über Inventar, nicht per Cursor, `known`):**
  - `PCAVE.IO` (`b190ee04ebc6`, `0x00120..0x00198`): Für `door_id == 40` bei Tiefenindex `0` (`odirb(0x0e) == 0`, `-20 < x < 20`) prüft die Tür-Entität fortlaufend alle lebenden Slots `c = 0..4` (`0x1542[c] > 0`). Tragen **alle** lebenden Mitglieder Code **`-24`** im Inventarslot `11` (`0x1568[c, 11]`, `Save 498 + 26c + 22`), springt `PCAVE.IO` nach `L_001c4` und schreibt **`MAIN 0x3b64[40] = 1` (`Save 4653`)** (kein Item-Verbrauch, Cursor unberührt).
- **Transiente Zielwahl (`0x2339 == 1`, `FRISE.IO 0x06010`, `known`):** Im Zielwahlmodus setzt `FRISE.IO` temporär `0x1506 = -8` als Fadenkreuz-Code; `SOURIS.IO` meldet nur `(ent, cmatent)` über `0x3666`/`0x3668` zurück (0 direkte Save-Writes in `SOURIS.IO`).

---

## 2. Positive Codes und Code `31` auf Entitäten (`SOURIS.IO` `2bbc1362e2f8`, `MORGU.IO` `aca38f9816d7`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; regulärer 3-Byte-Boden-Drop (`Save 290+i`, `34+i`, `162+i`) nur als Fallthrough-Grenze referenziert.

### 2.1 Code `31` — Alchemie-Weltrezept (`SOURIS.IO 0x00780..0x007e7`, Pendant zu Ishar-2-Signal `34`)

- **Bedingungen (alle erforderlich):**
  1. `MAIN 0x1506 == 31` und `MAIN 0x399e == 0`,
  2. `ctstform(1, 0) -> ent != -1`,
  3. `cmatent == 1` (`MAIN 0x3668`),
  4. `ohimb(ent, 0x0d) == 29` (Entitäts-Slot `29`),
  5. **`MAIN 0x3e54 == 1011`** (`Save 10..11`, `BE16`),
  6. **`MAIN 0x3e56 == 1000`** (`Save 12..13`, `BE16`).
- **Signal & Empfänger (`MORGU.IO` `aca38f9816d7`, `0x00040 → L_000a8`):**
  - `SOURIS.IO` sendet **Signal `26`** an `ent` (`0x007d4`).
  - `MORGU.IO L_000a8` prüft `MAIN 0x3a48[29] == 1` (2-Byte-Wort-Array `0x3a48`, `Save 4333 + 2 * slot` → `Save 4391..4392`). Bei Treffer spielt es 4 Animations-Frames und schreibt:
    1. **`MAIN 0x3a48[29] = 0`** (`Save 4391..4392`),
    2. **`MAIN 0x22f2[29] = 100`** (`Save 3688 + 29 = Save 3717`, 1-Byte-Array).
- **Writes in `SOURIS.IO` (nach `cstop`, `0x007db..0x007e7`):**
  1. **`MAIN 0x3e54 = 0`** (`Save 10..11`),
  2. **`MAIN 0x3e56 = 0`** (`Save 12..13`),
  3. Sprung nach `L_008e5` (kein Boden-Drop; **Cursor bleibt `31`**).
- **Bei verfehlter Bedingung:** Fallthrough nach `L_007eb` (Maske `128` → Maske `32` → Boden-Drop).

### 2.2 Code `32` im Übergabemodus `MAIN 0x2339 == 1` (`SOURIS.IO 0x006b1..0x00711`)

- **Bedingungen:** `MAIN 0x2339 == 1`, `ctstform(1, 0) -> ent != -1`, `cmatent == 1`, `MAIN 0x1506 == 32`, `MAIN 0x22f2[ohimb(ent, 0x0d)] == 23`.
- **Ablauf:** Wartet (`cstop`-Schleife `0x006cc..0x006d6`), bis `FRISE.IO` `MAIN 0x1506` auf `0` geleert hat; spawnt dann `OBJET.IO` (`0x0006`) mit `mode = 1`, `id = -65`, setzt **`MAIN 0x1506 = -65`**, `MAIN 0x1742 = ent` und die transiente Cursor-Stapelmenge **`MAIN 0x403a[1] = 1`** (`-65 + 66 = 1`). Keine direkten Save-Writes in `SOURIS.IO`.

### 2.3 Fehlende Ishar-2-Sonderpfade (`known`)

- **Kein Podest (`cmatent == 69`)**, **keine Nische (`cellA ∈ {78, 79}`)** und **kein Szenenmodus `L_00c3e`** (`0x399e == 1` wird an `0x0076a` abgewiesen → 0 Save-Writes, Cursor bleibt).
- **Maske `128` (`0x007eb..0x007fb`):** Treffer auf ein anderes Bodenobjekt unter dem Cursor bricht mit **0 Save-Writes** ab (Cursor bleibt).

---

## 3. Türen und Schlüssel (`SOURIS.IO` `2bbc1362e2f8`, `PCAVE.IO` `b190ee04ebc6`, `GERDEP.IO` `8b3f93c1acf8`, `FRISE.IO` `3bd158963fda`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; komplette Schalter-Kombinationsmatrix in `PCAVE.IO L_002f8..L_004c4` nur über die betroffenen Save-Arrays dokumentiert.

### 3.1 Save-Tabellen und Zusammenhang zu `GERDEP.IO` (`46..52` ff.)

| `MAIN`-Feld | Save-Offset | Umfang | Rolle | Status |
|---|---|---|---|---|
| `0x3b64[0..49]` | `4613 + d` | `50 × u8` | Tür-Offen-Flag (`0` = zu/blockiert, `1` = offen) | `known` |
| `0x3b98[0..49]` | `4663 + s` | `50 × u8` | Schalter-/Hebelzustand (`0`/`1`/`2`) | `known` |
| `0x3c00` / `0x3c34` | nicht im Save | `50 × u8` je | Tür-Koordinaten `(X, Y)` (in `GERDEP.IO L_01629` gegen `0x3b64` geprüft) | `known` |

- In `GERDEP.IO` (`0x011d5..0x01584`) verweisen Kacheltypen `46..65` und `82..85` (darunter `46..52`, zyklisch nach 4 Bewegungsrichtungen gruppiert) auf `L_01629`, das alle 50 Einträge `0..49` prüft: stimmt `(X, Y)` mit `0x3c00`/`0x3c34` überein und ist **`0x3b64[d] == 0`**, wird der Schritt blockiert (`dirb(0x14) = 0`).

### 3.2 Schlüssel-Türen (`PCAVE.IO` Formen `0..15`, `SOURIS.IO 0x007ff..0x0083d`)

Die ALIS-Formtabelle in `PCAVE.IO` (`table = 0x1316`, `17` Formen `0..16`) ordnet den 16 Schlüssel-Türen (`door_id = 0..15`, `cforme(door_id)` bei Tiefenindex `0`, `0x000b0`) direkt die Schlüsselcodes zu:

- **Formen `0..15`:** `material = 33..48` → **`mask = 32`**, **`key = material & 31 = 1..16`** (positive Item-Codes `1..16`, `key = door_id + 1`).
- **Form `16` (`door_id < 0`, Hebel/Schalter):** `material = 64` → **`mask = 64`**, `key = 0`.

**Ablauf bei Schlüssel-Klick (`SOURIS.IO 0x007ff..0x0083d`):**
1. Vorbedingung: `MAIN 0x1506 > 0 && MAIN 0x399e == 0`, `ctstform(32, 0) -> ent != -1`.
2. Material-Gate (`0x00812..0x00828`): **`MAIN 0x1506 == (cmatent & 31)`**.
3. **Treffer (`0x0082c..0x0083c`):**
   - Sendet **Signal `19`** an `ent` (`PCAVE.IO L_00032 → L_001c4`: schreibt **`MAIN 0x3b64[door_id] = 1` [`Save 4613 + door_id`]**, spielt Sound, animiert Tür, `cexit`),
   - `ckill MAIN 0x1742`,
   - **Schlüssel wird verbraucht (`MAIN 0x1506 = 0`)**, `cmouson`, Sprung nach `L_008e5` (kein Boden-Drop).
4. **Falscher Code (`0x1506 != (cmatent & 31)`):** `0x00828 → L_0083d → L_008e5` → **0 Save-Writes**, kein Boden-Drop, **Schlüssel bleibt am Cursor**.

### 3.3 Hebel (Maske `64`) und schlüsselloses Öffnen (`0x3d08 == 1`)

- **Hebel/Schalter (leerer Cursor, `SOURIS.IO 0x00655`):** `ctstform(64, 0) -> ent != -1` sendet **Signal `20`** an `PCAVE.IO L_00213`, das `MAIN 0x3b98[idx]` (`Save 4663 + idx`) umschaltet und gekoppelte Türflags `0x3b64[16..23, 26..29]` (`Save 4613 + d`) aktualisiert.
- **Zielwahl `MAIN 0x3d08 == 1` (`FRISE.IO 0x01ce8..0x01ebc` + `SOURIS.IO 0x00715..0x00766`):** Klick auf Maske `32` (Tür) oder Maske `64` (Schalter `13`) prüft `MAIN 0x3d2c[c]` gegen türabhängige Schwellen (`60`/`65`/`70`/`80`/`90`) und sendet bei Erfolg **Signal `19`** (Tür `0x3b64[d] = 1`) bzw. **Signal `20, 1`** (Schalter `13` → `0x3b64[23]=0, 0x3b64[22]=1, 0x3b64[21]=1`) ohne Schlüsselverbrauch.

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Keine Negativ-Trigger in `SOURIS.IO`:** Ishar 1 hat kein `L_00a1f` (7 feste Negativ-Trigger fehlen) und keinen Quirk mit unbeabsichtigtem Cursor-Verlust fremder negativer Codes.
2. **Schlüssel positiv (`1..16`) und verbraucht:** In Ishar 1 öffnen positive Codes `1..16` (`cmatent & 31` auf Maske `32`) Türen `0..15` und werden dabei **verbraucht (`0x1506 = 0`)**; in Ishar 2 öffnen negative Codes `-17/-21/-22` (`cmatent 66..68`) und **bleiben am Cursor**.
3. **Kein Podest, keine Nische, kein Szenenmodus `L_00c3e`** in `SOURIS.IO`.
4. **Alchemie-Weltrezept:** In Ishar 1 Code `31` + `Save 10 == 1011` + `Save 12 == 1000` → **Signal `26`** an `MORGU.IO` (`slot 29`: `Save 4391..4392 = 0`, `Save 3717 = 100`, `Save 10/12 = 0`, Cursor bleibt `31`); in Ishar 2 Code `16` → Signal `34` auf `T3d2e ∈ {25, 41}`.
5. **Übergabe-Sonderpfad Code `32` → `-65`** in `SOURIS.IO` (`0x2339 == 1`, `0x22f2 == 23`).
6. **Passiver Tür-Check `-24`:** `PCAVE.IO` öffnet `door_id == 40` automatisch, sobald alle lebenden Mitglieder `-24` im Slot `11` tragen.

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show d4fa015:<pfad>` geprüft; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statische Inspektion; keine Builds, keine Tests, keine native Abnahme.

- `src/lib/ishar/door-mechanics.ts` bildet ausschließlich **Ishar 2** ab (`-17/-21/-22` auf Formen `66..68`, Nischen `17..22`, Druckplatten, `0x4aa4`/`0x4ad8`).
- `src/lib/ishar/ishar1-save-layout.ts` stellt das `5216`-Byte-Layout (107 Felder, inkl. `Save 10/12`, `3688`, `4333`, `4613`, `4663`) als Rohfelder bereit, enthält aber **keine** Ishar-1-Laufzeit-Abbildung für `SOURIS.IO`-Welt-Interaktionen, `PCAVE.IO`-Türen/Schlüssel oder `MORGU.IO`-Signal `26`.

---

## 6. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle beziehen sich auf einen synthetischen `5216`-Byte-Save-Puffer im Layout von `MAIN.IO` `27c5834de005` (rein statische Spezifikation):

1. **TF-01 — Negativer Code im Welt-Viewport (`0x1506 = -17`, `0x2339 = 0`, `0x3d08 = 0`):**
   - *Aktion:* Linksklick im Viewport (`x < 256, y > 72, 0x137f == 0`).
   - *Erwartung:* `0x0076a` scheitert (`0x1506 > 0` falsch) → **0 Save-Writes**, **0 Signale**, `0x1506` bleibt `-17`.
2. **TF-02 — Code `31` auf Entität `slot 29` mit erfülltem vs. verfehltem Rezept-Gate:**
   - *Fall A:* `0x1506 = 31`, `0x399e = 0`, `ctstform(1) -> ent` (`cmatent = 1`, `ohimb(0x0d) = 29`), `Save 10..11 = 1011`, `Save 12..13 = 1000`, `Save 4391..4392 = 1`, `Save 3717 = 5`.
   - *Erwartung Fall A:* Signal `26` an `MORGU.IO` → **`Save 4391..4392 = 0`**, **`Save 3717 = 100`**; `SOURIS.IO` schreibt **`Save 10..11 = 0`**, **`Save 12..13 = 0`**; kein Boden-Drop; **Cursor bleibt `31`**.
   - *Fall B:* Wie Fall A, aber `Save 10..11 = 0`.
   - *Erwartung Fall B:* Kein Signal `26`; Fallthrough nach `L_007eb` → regulärer Boden-Drop von Code `31` (falls kein Maske-`128`/`32`-Treffer), `Save 10..13` unverändert.
3. **TF-03 — Passender Schlüssel (`0x1506 = 4`) auf Tür `door_id = 3` (`PCAVE` Form `3`, `material = 36`):**
   - *Vorbedingung:* `Save 4616 = 0` (`0x3b64[3]`), `0x399e = 0`, `ctstform(32) -> ent` (`cmatent = 36`, `36 & 31 = 4`).
   - *Erwartung:* Signal `19` an `PCAVE.IO` → **`Save 4616 = 1`**; **Schlüssel verbraucht (`0x1506 = 0`)**; kein Boden-Drop (`Save 38`/`166`/`294` unverändert).
4. **TF-04 — Falscher Schlüssel (`0x1506 = 5`) auf Tür `door_id = 3` (`material = 36`):**
   - *Vorbedingung:* `Save 4616 = 0`, `ctstform(32) -> ent` (`cmatent & 31 = 4 != 5`).
   - *Erwartung:* **0 Save-Writes**, kein Signal `19`, kein Boden-Drop, **Cursor bleibt `5`**.
5. **TF-05 — Übergabepfad Code `32` (`0x2339 == 1`, `0x22f2[slot] == 23`):**
   - *Vorbedingung:* `0x2339 = 1`, `0x1506 = 32`, Klick auf Entität mit `cmatent = 1` und `Save 3688 + slot = 23`; `FRISE.IO` leert `0x1506` auf `0`.
   - *Erwartung:* `SOURIS.IO` spawnt `OBJET.IO` (`id = -65`), setzt `0x1506 = -65` und `0x403a[1] = 1`; 0 direkte Save-Writes in `SOURIS.IO`.
6. **TF-06 — Passiver Tür-Check `door_id = 40` mit `-24` in Slot `11`:**
   - *Vorbedingung:* `Save 4653 = 0` (`0x3b64[40]`), alle lebenden Slots (`HP > 0`) haben `Save 498 + 26c + 22 = -24`, Tiefe `0`, `-20 < x < 20`.
   - *Erwartung:* `PCAVE.IO` schreibt **`Save 4653 = 1`** ohne Cursor-Interaktion und ohne Item-Verbrauch.
7. **TF-07 — Hebel-Klick (Form `16`, `material = 64`) bei leerem Cursor:**
   - *Vorbedingung:* `0x1506 = 0`, `0x2339 = 0`, `0x3d08 = 0`, `ctstform(128) = -1`, `ctstform(64) -> ent` (`idx = 1`), `Save 4664 = 0`, `Save 4630 = 0` (`0x3b64[17]`).
   - *Erwartung:* Signal `20` an `PCAVE.IO` → **`Save 4664 = 1`** (`0x3b98[1]`), **`Save 4630 = 1`** (`0x3b64[17]`).
