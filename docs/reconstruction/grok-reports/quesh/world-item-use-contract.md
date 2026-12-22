# Ishar 2 – Statischer Vertrag: `SOURIS.IO` Item-auf-Welt-Interaktionen (`L_00a1f` & Welt-Übergaben gegen Kit `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `SOURIS.IO` (`78df7c73f880`) sowie gezielter Empfänger-Skripte (`3bf74074cf6a`, `61be39a4651d`, `23003e5427af`, `c6effa5f75d7`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Alle Beispiel-, Koordinaten-, ID- und Zustandswerte sind rein synthetisch. Keine Original-SAV-Werte, keine Originaltexte, keine Originalnamen.

---

## 1. Gemeinsamer Einstieg (`SOURIS.IO 0x00409`–`0x00460`, `known`)

- **Viewport-Gate (`0x00409`, `0x0041c`):** Linksklick (`MAIN 0x007a == 1`), `x < 256 && y > 72 && MAIN[0x2ab7] == 0` (Charakterblatt geschlossen) `&& MAIN[0x4fcf] == 0`.
- **Belegter Cursor (`0x00445` false → `L_00781`):** Ist `MAIN[0x2d16] != 0` und `MAIN[0x49d3] != 1`, verzweigt `SOURIS.IO` in drei disjunkte Hauptzweige:
  1. `0x007b0`: `MAIN[0x2d16] > 0 && MAIN[0x4aa0] == 0` (positive Codes im Normalmodus).
  2. `0x00a1f`: `MAIN[0x2d16] < -9 && MAIN[0x4aa0] == 0` (negative Codes `< -9` im Normalmodus).
  3. `0x00c3e`: `MAIN[0x2d16] != 0 && MAIN[0x4aa0] == 1` (Sonder-/Szenenmodus).
- Codes in **`-9..-1`** im Normalmodus (`0x4aa0 == 0`) treffen keinen Zweig (**0 Save-Writes**, Cursor unverändert).

---

## 2. `L_00a1f`: Die 7 festen Negativ-Code-Trigger (`0x00a1f`–`0x00c3a`, `known`)

Bedingung am Einstieg `0x00a1f`: `MAIN[0x2d16] < -9 && MAIN[0x4aa0] == 0`. Stapelmengen (`T4bbc`) werden in `L_00a1f` **nirgends** geprüft oder verändert (Stapelcodes `-59..-49` lösen keinen der 7 Trigger aus).

### 2.1 Übersicht der 7 Trigger (`known`)

| # | PC | Item-Code (`0x2d16`) | Ziel- & Zustandsbedingung | Direkter Save-Write in `SOURIS.IO` | Signal / Empfänger-Write (`known`) | Cursor danach |
|---:|---|---:|---|---|---|---|
| **1** | `0x00a50` | **`-17`** | `ctstform(32767, 0)` → `cmatent == 66` | `Save[7381 + 8]` (`0x4aa4[8]`, 1 B) = **`1`** | Spawn `0x0036` (`68ffeb0e4929`, Effekt) | **bleibt `-17`** (nicht verbraucht) |
| **2** | `0x00a78` | **`-21`** | `ctstform(32767, 0)` → `cmatent == 67` | `Save[7381 + 29]` (`0x4aa4[29]`, 1 B) = **`1`** | Signal `19` an `0x0043` (`c6effa5f75d7`, Tür-Animation) + Spawn `0x0036` | **bleibt `-21`** (nicht verbraucht) |
| **3** | `0x00ab8` | **`-22`** | `ctstform(32767, 0)` → `cmatent == 68` **UND** `Save[80]` (`0x50ab`, be16-byte) **`== 1`** | `Save[7381 + 30]` (`0x4aa4[30]`, 1 B) = **`1`** | Spawn `0x0012` (Meldung `23`) + Signal `19` an `0x0043` | **bleibt `-22`** (nicht verbraucht) |
| **4** | `0x00b06`–`0x00b7f` | **`-18`** ODER **`-27`/`-28`/`-29`** | `cmatent ∉ {66,67,68}`; `ctstform(1, 0) -> ent != -1` **UND** `cmatent == 1` **UND** `T3d2e[ohimb(ent, 0x0d)] == 30` | keine in `SOURIS.IO` | `-18` → **Signal `34`** (`0x00b45`); `-27/-28/-29` → **Signal `99`** (`0x00b6e`) an `ent` (`3bf74074cf6a`): Signal `34` setzt **`Save[76]` (`0x50a8`, be16-byte) = `1`** (`0x000e5`); Signal `99` setzt **`Save[76]` = `2`** (`0x00166`, *suspected*: nur falls Nachfolgepfad durchläuft) | **geleert (`0x2d16 = 0`)** *(siehe Randfall 2.2!)* |
| **5** | `0x00b83`–`0x00bc1` | **`-19`** | Kein `ctstform(1, 0)`-Treffer; `cellB(row, col)` (`0x159c`) `== 71` **UND** `facing` (`0x2ab6`) `== 4` | keine in `SOURIS.IO` | Spawn `0x008a` (`61be39a4651d`, Modus `1`): setzt **`Save[7431 + 11]` (`0x4ad8[11]`, 1 B) = `1`** (`0x0006d`) | **geleert (`0x2d16 = 0`)** |
| **6** | `0x00bc5`–`0x00c03` | **`-20`** | Kein `ctstform(1, 0)`-Treffer; `cellB(row, col)` (`0x159c`) `== 89` **UND** `facing` (`0x2ab6`) `== 2` | keine in `SOURIS.IO` | Spawn `0x008a` (`61be39a4651d`, Modus `2`, keine weiteren persistenten Save-Writes im Modus `2`) | **geleert (`0x2d16 = 0`)** |
| **7** | `0x00c07`–`0x00c39` | **`-14`** | Kein `ctstform(1, 0)`-Treffer; `Save[18]` (`0x4ef2`, be16-byte) `== 9` **UND** `Save[36]` (`0x4fc2`, be16-byte) **`== -1`** | keine in `SOURIS.IO` | Spawn `0x002d` (`23003e5427af`): setzt **`Save[36]` (`0x4fc2`, be16-byte) = `1`** (`0x00028`) | **geleert (`0x2d16 = 0`)** |

### 2.2 Kritischer Randfall & Ablehnungen in `L_00a1f` (`known`)
- **Unbeabsichtigter Cursor-Verlust bei Trigger 4 (`0x00b4f`–`0x00b7e`, `known`):** Nach bestandenem Gate `cmatent == 1 && T3d2e == 30` (`0x00b1d`) prüft `0x00b38` auf `-18` und `0x00b4f` auf `-27/-28/-29`. Ist `0x2d16` ein **anderer negativer Code `< -9`** (z. B. `-57` oder `-90`), springt `0x00b6a cbz24 L_00b74` **trotzdem** direkt auf `L_00b74` (`ckill 0x2fc0`, `0x2d16 = 0`, `cmouson`) — der Gegenstand am Cursor wird **ohne Signal und mit 0 Save-Writes** zerstört!
- **Ablehnungen mit exakt 0 Save-Writes und unverändertem Cursor (`known`):**
  - `cmatent ∈ {66, 67, 68}` mit falschem Code oder (bei `68` + `-22`) `Save[80] != 1` (`0x00ac5`).
  - `ctstform(1, 0) != -1` mit `cmatent != 1` oder `T3d2e != 30` (`0x00b34 → L_00b7f`, kein Fallthrough zu Triggern 5–7!).
  - Kein Treffer auf Trigger 5–7 (falsche Zelle, falsche Blickrichtung, `Save[18] != 9` oder `Save[36] != -1`).

---

## 3. Positive Codes auf 3D-Entitäten & Sonderpfad `L_00c3e` (`known`)

### 3.1 Positive Codes vor dem Boden-Drop (`0x007b0`–`0x00a1a`, `0x2d16 > 0 && 0x4aa0 == 0`)
Vor den 4 Boden-Drop-Writes (`0x009ce`) prüft `SOURIS.IO` exakt **3 Sonderpfade** (es gibt in `SOURIS.IO` **keine** positiven Schlüssel-/Tür-/Truhen-Übergaben; Schlüssel sind `-17/-21/-22` in `L_00a1f`):

1. **Code `16` auf 3D-Entität (`0x007c6`–`0x00868`):** Nur kurz referenziert (Details im separaten Alchemie-Vertrag): bei `ctstform(1, 0) != -1 && cmatent == 1` werden `T3d2e ∈ {25, 41}` mit `(11, 10)` bzw. `(2100, 1000)` geprüft (Signal `34`, `Save 10/12 = 0`); in jedem Trefferfall kein Boden-Drop, `{id: 16}` bleibt am Cursor. Ohne Entitäts-Treffer Fallthrough zu Pfad 2.
2. **Podest-/Sockel-Fläche `cmatent == 69` (`0x0086c`–`0x008cb`, `known`):**
   - `ctstform(32767, 0)` → `cmatent == 69`:
   - **Code `2 <= id <= 6` (`0x00883`):** Durchsucht `k = 0..4` in `Save[106 + k]` (`MAIN 0x50ae`, 5-Byte-Block).
     - Erster Slot `== 0` gefunden: schreibt **`Save[106 + k] = id`** (`0x008ad`) → springt zu `L_009c2` → schreibt regulären 4-Byte-Boden-Drop (`Save[736+id] = map`, `Save[336+id] = row`, `Save[536+id] = col`, `Save[8039+id] = facing`) auf die **aktuelle Zelle `(row, col)`** und leert Cursor (`0x2d16 = 0`).
     - Alle 5 Slots `!= 0`: `0x008cb → L_00a1b` (**0 Save-Writes**, kein Drop, Cursor bleibt).
   - **Alle anderen positiven Codes (`id ∉ 2..6`) auf `cmatent == 69`:** `0x00895 → L_008cb → L_00a1b` (**0 Save-Writes**, kein Fallthrough zum Boden-Drop, Cursor bleibt).
3. **Nischen-Ablage für `17 <= id <= 22` auf `map != 1` (`0x00958`–`0x009c2`, `known`):**
   - Nach `ctstform(512, 0) == -1` und `map != 1`: falls `cellA(row, col) ∈ {78, 79}` (`MAIN 0x0080`):
   - Schreibt **`Save[7431 + (|cellB(row, col)| - 10)] = 1`** (`MAIN 0x4ad8`, `0x009a0`), weckt `0x005b` (`83a0eea987d6`), und führt anschließend den 4-Byte-Boden-Drop (`0x009ce`) auf `(row, col)` aus (Cursor geleert).

### 3.2 Sonder-/Szenenmodus `L_00c3e` (`0x00c3e`–`0x00cb4`, `0x2d16 != 0 && 0x4aa0 == 1`, `known`)
Prüft `cftstmov(128, 0, 122, 32767, 0)` → `cmatent`:
- **`cmatent == 100` (`0x00c74`) UND `0x2d16 == 9` (positiv):** schreibt **`Save[20]` (`0x4f13`, be16-byte) = `3`**, löscht Cursor (`0x2d16 = 0`).
- **`cmatent == 101` (`0x00c96`) UND `0x2d16 == -15` (negativ):** schreibt **`Save[32]` (`0x4fc0`, be16-byte) = `1`**, löscht Cursor (`0x2d16 = 0`).
- Alle anderen Kombinationen: **0 Save-Writes**, Cursor bleibt unverändert.

---

## 4. Abgleich gegen Kit-Commit `f2a77b9` (`known`)

Geprüft im Read-Only-Klon gegen `f2a77b9`:

| Modul (`f2a77b9`) | Vergleich gegen `SOURIS.IO` | Status |
|---|---|---|
| `src/lib/ishar/door-mechanics.ts` (`useOnDoorForm`, Z. 91–103) | Bildet **Trigger 1–3** (`-17` + Form `66` → Tür `8`, `-21` + Form `67` → Tür `29`, `-22` + Form `68` + `flag50ab == 1` → Tür `30`) exakt ab (inkl. Nicht-Verbrauch des Schlüssels). | **passt (Trigger 1–3)** |
| `src/lib/ishar/door-mechanics.ts` (`nicheObject`, Z. 67–72) | Bildet die **Nischen-Ablage** (`17..22` auf `cellA ∈ {78, 79}` → `switches[|cellB| - 10] = 1`) exakt ab. | **passt (Nische `17..22`)** |
| `src/lib/ishar/door-mechanics.ts` / `original-ground-runtime.ts` / `playtest.tsx` | **Fehlen in `f2a77b9` vollständig:** Trigger **4** (`-18` / `-27..-29` auf `T3d2e == 30` → Signal `34`/`99` → `Save 76`), Trigger **5–6** (`-19`/`-20` auf `cellB == 71/89`, `facing == 4/2` → `Save 7442`), Trigger **7** (`-14` auf `scene == 9 && Save 36 == -1` → `Save 36 = 1`), Podest-Ablage (`2..6` auf `cmatent == 69` → `Save 106..110`) sowie Szenenmodus `L_00c3e` (`9` auf `100` → `Save 20 = 3`, `-15` auf `101` → `Save 32 = 1`). | **fehlen** |
| `src/lib/ishar/ishar2-save-layout.ts` | Deckt alle relevanten Offsets (`18, 20, 32, 36, 76, 80, 106, 7381, 7431`) exakt ab. | **passt** |

---

## 5. Synthetische Testfälle (T1–T6)

Alle Werte rein synthetisch.

| # | Szenario | Synthetischer Startzustand | Aktion | Erwarteter Endzustand & exakte Writes |
|---|---|---|---|---|
| **T1** | Trigger 3 (`-22` + `cmatent == 68`, Gate erfüllt vs. verfehlt) | Fall A: `Save[80] = 1`, `Save[7411] = 0`; Fall B: `Save[80] = 0`, `Save[7411] = 0`; Cursor `{id: -22}` | Klick auf Form `68` (`0x00ab8`) | Fall A: `Save[7411] = 1` (`0x4aa4[30]`), Signal `19` an `0x0043`, **Cursor bleibt `{id: -22}`**. Fall B: **0 Save-Writes**, Cursor bleibt `{id: -22}`. |
| **T2** | Trigger 4 (`-18` auf `T3d2e == 30`) | `Save[76] = 0`, Cursor `{id: -18}` | Klick auf Entität `cmatent == 1, T3d2e == 30` (`0x00b38`) | Signal `34` an `ent` → Empfänger schreibt `Save[76] = 1` (`0x50a8`); Cursor wird `null`. |
| **T3** | Trigger 5 (`-19` auf Zelle `cellB == 71, facing == 4`) | `Save[7442] = 0`, `cellB = 71, facing = 4`, kein `ctstform(1)`-Treffer, Cursor `{id: -19}` | Klick in 3D-Ansicht (`0x00b83`) | Spawn `0x008a` (Modus `1`) → `Save[7442] = 1` (`0x4ad8[11]`); Cursor wird `null`. |
| **T4** | Trigger 7 (`-14` auf `scene == 9`) | `Save[18] = 9`, `Save[36] = -1`, kein `ctstform(1)`-Treffer, Cursor `{id: -14}` | Klick in 3D-Ansicht (`0x00c07`) | Spawn `0x002d` → `Save[36] = 1` (`0x4fc2`); Cursor wird `null`. |
| **T5** | Podest-Ablage `id = 3` auf `cmatent == 69` (vs. `id = 9` abgelehnt) | `map = 4, row = 15, col = 22, facing = 1`, `Save[106..110] = [2, 0, 0, 0, 0]` | Fall A: `{id: 3}` auf Form `69`; Fall B: `{id: 9}` auf Form `69` | Fall A: `Save[107] = 3` → `Save[739] = 4` → `Save[339] = 15` → `Save[539] = 22` → `Save[8042] = 1`, Cursor `null`. Fall B: **0 Save-Writes**, Cursor bleibt `{id: 9}`. |
| **T6** | Szenenmodus `L_00c3e` (`0x4aa0 == 1`, Code `9` & `-15`) | `Save[20] = 0`, `Save[32] = 0` | Fall A: `{id: 9}` auf `cmatent == 100`; Fall B: `{id: -15}` auf `cmatent == 101` | Fall A: `Save[20] = 3`, Cursor `null`. Fall B: `Save[32] = 1`, Cursor `null`. |
