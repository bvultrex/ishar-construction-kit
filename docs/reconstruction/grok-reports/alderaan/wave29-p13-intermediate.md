# Ishar 2 – Welle 29: `P13`-Zwischenstand nativ (Speicherlese-Zugriff)

**Datum:** 2026-12-29 (Europe/Berlin, UTC+1)  
**Umfang:** Direkte native Messung des bislang offenen `P13`-Zwischenstands (`Save 14..17` bzw. `MAIN 0x4c94` / `MAIN 0x4c96` nach Aufnahme von Welt-ID `60` und vor dem Porträt-Drop) per **Speicherlese-Zugriff (nur Lesen)** im lokalen DOSBox-X-Debug-Build (`2025.02.01`, `--enable-debug=heavy`), Prüfung des Endzustands nach Porträt-Drop auf `c0`, Gegenprobe mit Nicht-Gold-Objekt (Welt-ID `9`) sowie Reload-Checks (`N -> R`).  
**Abgrenzung (`known`):** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`); keine native Kit-Abnahme, keine Codeänderungen, keine Commits. Alle Goldbeträge ausschließlich symbolisch (`(T_pick, E_pick)`, `c0 +T_pick`); keine ungepatchten Basiswerte und keine Live-RAM-Ausgangswerte im Bericht — Basisverweis ausschließlich als `SW-WTA-1`.

---

## 1. Statische & dynamische Adressherleitung (`known`)

- **Statische Zuordnung (`IO.IO.asm 0x00e10..0x00e14`, `OBJET.IO.asm 0x00822..0x0082e`, `FRISE.IO.asm L_04825..0x0486f`):**
  - `Save 14..15` entspricht `MAIN 0x4c94` (Tausender des Goldbeutel-Zwischenspeichers, `T_pick`).
  - `Save 16..17` entspricht `MAIN 0x4c96` (Einer des Goldbeutel-Zwischenspeichers, `E_pick`).
  - Der gehaltene Cursor-Code liegt bei `MAIN 0x2d16` (`-10` nach Konvertierung von Welt-ID `60` an `OBJET.IO 0x00822`).
  - Im aktiven ALIS-DOS-Kontextlayout sitzt die Skript-ID `0x0000` (`MAIN.IO`) bei `context - 0x10`, das doppelte Modulsegment bei `context - 0x06` / `-0x12` und die Aktiv-Bytes `0x01, 0x01` bei `context - 0x02..-0x01`.
- **Dynamische Verifikation im DOSBox-X-Debugger (`MEMDUMPBIN 0000:0000 100000`, `known`):**
  - Basis-Save **`SW-WTA-1`** (`map = 1`, Außenbereich, Frontzelle `(r_f, c_f)`).
  - Über beide Läufe (`WTAA` und `WTAB`) ergab die Kontext-Prüfung deterministisch genau **einen** `MAIN.IO`-Kontext bei **`0x193b0`**:
    - **`MAIN 0x4c94` (`Save 14..15`, `T_pick`):** physikalisch **`0x1e044`** (`1E04:0004`)
    - **`MAIN 0x4c96` (`Save 16..17`, `E_pick`):** physikalisch **`0x1e046`** (`1E04:0006`)
    - **`MAIN 0x2d16` (Cursor-Code):** physikalisch **`0x1c0c6`** (`1C0C:0006`)
  - Es erfolgten ausschließlich **Speicherlese-Zugriffe (nur Lesen)**; keinerlei schreibender Debugger-Eingriff.

---

## 2. Native Messungen (`known`, alle mit **Speicherlese-Zugriff (nur Lesen)**)

| Probe | Saves (`In -> N -> R`) | Phase 1: Vor Pickup (Live-RAM, nur Lesen) | Phase 2: Zwischenstand nach Pickup, vor Porträt-Drop (Live-RAM, nur Lesen) | Phase 3: Endzustand nach Porträt-Drop `c0` (Live-RAM & Save `N`) | Reload `N -> R` |
|---|---|---|---|---|---|
| **`P13` Hauptprobe** (Welt-ID `60` auf Frontzelle) | `WTAA` (`a9fc025c43f3`) → `WTAAA` (`8edb84db220c`) → `WTAAAR` (`8067b6e49d87`) | Ausgangswerte nur intern unter `SW-WTA-1` | **`MAIN 0x2d16 = -10`**, **`MAIN 0x4c94/0x4c96 = (T_pick, E_pick)`** *(entspricht exakt dem statischen Bytecode-Wert aus `OBJET.IO 0x00828..0x0082e`)*; `c0`-Gold zu diesem Zeitpunkt unverändert | `MAIN 0x2d16 = 0`, **`Save 14..17 = (0, 0)`** (`MAIN 0x4c94/0x4c96` geleert), **`c0`-Gold um `+T_pick` erhöht** (`Save 1006..1007` `+T_pick`, Einer unverändert), Boden `Save 396/596/796 -> 0` (`Save 8099` bleibt `3`), kein Inventar-/Stapel-Write | **0 Fachwrites** (nur Uhr `Save 45/48/49` & Hintergrund-NPC-Ticks) |
| **`P13` Gegenprobe** (Welt-ID `9`, Nicht-Gold, auf Frontzelle) | `WTAB` (`cfb8c5c0d569`) → `WTABA` (`bae828e8a736`) → `WTABAR` (`3a14f5e40e69`) | Ausgangswerte nur intern unter `SW-WTA-1` | **`MAIN 0x2d16 = 9`**, **`MAIN 0x4c94/0x4c96 = (0, 0)`** *(Goldbeutel-Zwischenspeicher bleibt unberührt)* | `MAIN 0x2d16 = 0`, `Save 14..17 = (0, 0)`, **`Save 1037: 0 -> 9`** (`c0 bp[0]`), Boden `Save 345/545/745 -> 0` (`Save 8048` bleibt `3`), **0 Gold-Writes** | **0 Fachwrites** (nur Uhr `Save 45/48/49` & Hintergrund-NPC-Ticks) |

- **Bewertung `P13`-Zwischenstand (`known`):** **Nativ bestätigt.** Der bislang ungemessene Zwischenstand nach Aufnahme von Welt-ID `60` (`Save 14..17 = (T_pick, E_pick)`, `MAIN 0x2d16 = -10`) entspricht im Live-RAM exakt dem statischen Bytecode-Wert aus `OBJET.IO 0x00822..0x0082e`. Nach dem Porträt-Drop auf `c0` wird das Gold vollständig auf `c0` gutgeschrieben (`c0 +T_pick`) und `Save 14..17` durch `FRISE.IO 0x04863..0x04869` auf `(0, 0)` zurückgesetzt. Die Gegenprobe mit Welt-ID `9` belegt, dass `Save 14..17` bei Nicht-Gold-Aufnahme unberührt bei `(0, 0)` bleibt.

---

## 3. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`) (`known`)

*Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (nur Datei und Zeile, keine native Kit-Abnahme):*

| Aspekt | Original nativ (DOSBox-X) | Statischer Code-Abgleich im Kit (`d4fa01598c68`) | Abweichung / Lücke |
|---|---|---|---|
| **Boden-Aufnahme Welt-ID `60` → `-10` & Zwischenstand `Save 14..17`** | `OBJET.IO 0x00822..0x0082e` konvertiert Welt-ID `60` am Cursor zu `-10` und schreibt `(T_pick, E_pick)` in `MAIN 0x4c94/0x4c96` (`Save 14..17`). | `src/lib/ishar/original-ground-runtime.ts:22, 40, 52` beschränkt Anzeige, Drop und Aufnahme statisch auf `id ∈ {9, 10}`. `pickOriginalGround` (Zeilen `28-34`) schreibt `Save 14..17` beim Aufheben nicht. | **Lücke:** Welt-ID `60` und die `OBJET.IO`-Befüllung von `Save 14..17` beim Pickup fehlen im Kit. |
| **Porträt-Drop & Löschung von `Save 14..17`** | `FRISE.IO L_04825..0x0486f` erkennt `-10` am Cursor, addiert `(MAIN 0x4c94, MAIN 0x4c96)` auf `c0`-Gold und setzt `Save 14..17` auf `(0, 0)`. | `src/lib/ishar/original-ground-runtime.ts:54-65` (`receiveOriginalGround`) bildet die Addition von `Save 14..17` und das anschließende Nullen (Zeile `64`) zwar für `id === 10` nach, aber `originalPortraitItemDestination` (`src/lib/ishar/original-inventory-runtime.ts:13`) und `src/routes/playtest.tsx:991` prüfen strikt `id === 10` statt `-10` bzw. Betrag. | **Teil-Abdeckung / Abweichung:** Gold-Übertrag und Nullung von `Save 14..17` existieren nur für `id === 10`, nicht für aus Welt-ID `60` konvertiertes `-10`. |

---

## 4. Checks (`known`)

- **Originale (311 Dateien):** SHA256-Prüfsumme vorher/nachher identisch (`0` Abweichungen).
- **Instanzen & Temporärdateien:** Eigene DOSBox-X-Instanzen (regulär & Debug) beendet; temporäre Dateien und RAM-Dumps entfernt.
- **Saves & Protokolle:** Nur Buchstabennamen (`WTAA`, `WTAAA`, `WTAAAR`, `WTAB`, `WTABA`, `WTABAR`), keine Überschreibungen; Patches, Basiswerte (`SW-WTA-1`) und Laufprotokoll ausschließlich intern dokumentiert.
- **Kit & Core:** Unverändert (`git status -s` leer), keine Commits.
- **Sanitizer:** Geprüft (`0` Treffer).
