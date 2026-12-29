# Ishar 2 — Native Verifikation OBJET-Pickup-Fortsetzung (Welle 20)

**Stand:** 2026-12-29 · **Prüfart:** Native DOSBox-X-Ausführung in eigener Originalkopie (**mit Patch**, synthetische Testwerte) + rein statischer Kit-Abgleich gegen Commit `d4fa01598c68` (`d4fa015`, privater Kit-Export; **keine native Kit-Abnahme**).  
**Bezug:** Fortsetzung von Welle 19 (`objet-pickup-native.md`) und Nachtrag 105 (`objet-pickup-conversion-contract.md`).

**Hygiene & Datenschutz:** Alle Startwerte (Inventarslots, Stapelzähler, `Save 10/12`, Boden-IDs, Blickrichtungen) sind synthetisch (**mit Patch**); es erscheinen keine unpatched Originalwerte, keine absoluten Partykoordinaten (nur relative Frontzellen), keine Item-, Personen-, NPC- oder Ortsnamen, keine Klassen-IDs, keine Originaltexte oder Schaltflächenbeschriftungen und keine lokalen Dateipfade. Hashes sind auf maximal 12 Zeichen gekürzt.

---

## 1. Prüfmethodik & Eingangs-Hashes (`known`)

- **Save-Layout (8359 Bytes, BE16 für 16-Bit-Wörter):**
  - Boden-Eintrag je Welt-ID `id`: `Save[336+id]` (Row), `Save[536+id]` (Col), `Save[736+id]` (Map), `Save[8039+id]` (Ausrichtung).
  - Inventar Figur `c`, Slot `s` (`0..8` Rucksack, `9` linke Hand, `10` rechte Hand): `Save[1036 + 30c + 2s]`.
  - Stapelzähler Figur `c`, Code `-59..-49`: `Save[7629 + 20c + (Code + 59)]` (für `-49`: `c0 = 7639`, `c1 = 7659`; für `-55`: `c0 = 7633`, `c1 = 7653`).
  - Alchemie-Akkumulatoren: `Save[10..11]` (BE16), `Save[12..13]` (BE16).
- **Cursor-Nachweis:** Nach jedem Handklick erfolgte ein Screenshot des Cursors vor der Rückgabe. Da das Original das Speichern bei belegtem Cursor verweigert, wurde der verbleibende Cursor-Inhalt anschließend per Porträtklick auf die leere Figur `c1` übertragen; dadurch ist der exakte Cursor-Code samt Stapelmenge binär im gespeicherten Spielstand (`c1, s0` bzw. `Stack[c1, Code]`) belegt.
- **Save/Reload-Check (`N -> R`):** Jeder Lauf wurde nach dem Neuspeichern (`N` bzw. `A`/`B`) erneut geladen und ohne weitere Aktion als `R` gespeichert. In allen 11 Läufen traten bei `N -> R` exakt **0 fachliche Writes** auf (ausschließlich laufende Uhr-/Tick-Bytes `Save 45/48/49`).

### Übersicht der Läufe (alle **mit Patch**)

| Lauf | Gegenstand (synthetisch) | Eingang | Nach Aktion (`N`) | Reload (`R`) | `N -> R` Fachwrites | Evidenz |
|---|---|---|---|---|---|---|
| `SW-OBJ9` | 1a: `c0` h9=`-114`, h10=`-125`, ID `68` (`-> -49` ×16), Klick h9 | `0066c8c93345` | `cb48d0a1c9c4` | `4d6b258e1e9c` | 0 | `known` |
| `SW-OBJ10` | 1a: `c0` h9=`-114`, h10=`-125`, ID `68` (`-> -49` ×16), Klick h10 (`-125`) | `0066c8c93345` | `34edadcce54f` | `48efb760661e` | 0 | `known` |
| `SW-OBJ11` | 1b: `c0` h9=`-55` ×5, ID `68` (`-> -49` ×16), Klick h9 | `232d39ed0d81` | `04c5123fcd35` | `6a7096063894` | 0 | `known` |
| `SW-OBJ12` | 1b: `c0` h9=`-49` ×10, ID `68` (`-> -49` ×16), Klick h9 | `9bc39a511b66` | `3fba6c1fc087` | `3ece63752330` | 0 | `known` |
| `SW-OBJ13` | 1c: `c0` h9=`16`, `Save 10=1234`, `Save 12=5678`, ID `68` (`-> -49` ×16), Klick h9 | `f8c1ba8bd59f` | `15478f4cf6a0` | `c866b99e6f8e` | 0 | `known` |
| `SW-OBJ14` | 1c: `c0` h9=`16`, `Save 10=1234`, `Save 12=5678`, ID `61` (`-> -90`), Klick h9 | `302652242eeb` | `eae48ce2d1fd` | `71223f5e1704` | 0 | `known` |
| `SW-OBJ15` | 2: Batch A — IDs `62, 63, 64, 65, 66, 67` auf Frontzelle | `ac7f5428b212` | `40d767bbf6ed` | `6518f3f12c01` | 0 | `known` |
| `SW-OBJ16` | 2: Batch B — IDs `71, 72, 73, 74, 78, 79` auf Frontzelle | `7db7272143bd` | `b1d3ec341856` | `977834e6c8fb` | 0 | `known` |
| `SW-OBJ17` | 2: Stapel A — IDs `69` (`fac=2`) und `70` (`fac=4`), je Einzelsave (`A`/`B`) | `9b980e739692` | `a1f509a4a33d` / `74026d19634b` | `75cda1ab3cb0` | 0 | `known` |
| `SW-OBJ18` | 2: Stapel B — IDs `76` (`fac=1`) und `77` (`fac=3`), je Einzelsave (`A`/`B`) | `4a9568e2fe86` | `4a548cbcaa04` / `6557361ef461` | `4612b966eddd` | 0 | `known` |
| `SW-OBJ19` | 2: Mengenherkunft-Gegenprobe ID `69` mit `Save[8039+69]=99`, `facing=4` | `e5274ac78836` | `ebdaf0d6b0ad` | `d9fd1aa7ce98` | 0 | `known` |

---

## 2. Teil 1 — Grenzen beim Pickup-Handtausch (`known`)

In allen sechs Läufen (`SW-OBJ9`–`SW-OBJ14`) löschte das Aufheben von der Frontzelle exakt 3 Bodenfelder (`Save 336/536/736+id -> 0`) und ließ `Save 8039+id` unverändert.

### 2.1 Fall 1a — Zweihand-Sentinel `-125` (`SW-OBJ9`, `SW-OBJ10`)

- **`SW-OBJ9` (Klick auf Zweihandwaffe `-114` in Hand 9 bei Sentinel `-125` in Hand 10, eingehend `-49` ×16, `known`):**
  - **Hand 9 (`Save 1054..1055`):** `-114 -> -49`.
  - **Gegenhand 10 (`Save 1056..1057`):** `-125 -> 0` (Zweihand-Sentinel wird freigegeben).
  - **Stapelzähler (`Save 7639`):** `0 -> 16`.
  - **Cursor danach:** `-114` (binär belegt durch Ablage in `c1, s0 = -114`).
  - **`Save 10/12`:** unverändert.

- **`SW-OBJ10` (Klick auf Sentinel `-125` in Hand 10 bei Zweihandwaffe `-114` in Hand 9, eingehend `-49` ×16, `known`):**
  - **Engine-Quirk nativ bestätigt:**
  - **Hand 9 (`-114`) und Hand 10 (`-125`):** beide bleiben unverändert (kein Slot-Write, keine Sentinel-Freigabe).
  - **Stapelzähler `c0` (`Save 7639`):** wird dennoch früh von `0 -> 16` beschrieben, obwohl `c0` keinen `-49`-Slot im Inventar hält!
  - **Cursor danach:** behält Code `-49` mit **Menge `0`** (im Spielbild direkt nach dem Handklick visuell mit Ziffer `0` bestätigt). Die anschließende Porträt-Ablage auf `c1` schrieb `c1, s0 = -49` bei unverändertem `Stack[c1, -49] = 0` (`Save 7659`) und leerte den Cursor.
  - **`Save 10/12`:** unverändert.

### 2.2 Fall 1b — Stapel-Code in der Hand (`SW-OBJ11`, `SW-OBJ12`)

- **`SW-OBJ11` (Fremdstapel `-55` ×5 in Hand 9, eingehend `-49` ×16, `known`):**
  - **Vollständiger Stapel-Handtausch:** Hand 9 `-55 -> -49`, `Stack[c0, -55]` (`Save 7633`): `5 -> 0`, `Stack[c0, -49]` (`Save 7639`): `0 -> 16`.
  - **Gegenhand 10 & `Save 10/12`:** unverändert.
  - **Cursor danach:** `-55` ×5 (belegt via `c1, s0 = -55`, `Save 7653: 0 -> 5`).

- **`SW-OBJ12` (Gleichstapel `-49` ×10 in Hand 9, eingehend `-49` ×16, `known`):**
  - **Merge bis Cap `20`, kein Tausch:** Hand 9 bleibt `-49` (0 Slot-Write), `Stack[c0, -49]` (`Save 7639`): `10 -> 20`.
  - **Gegenhand 10 & `Save 10/12`:** unverändert.
  - **Cursor danach:** Rest `-49` ×6 (belegt via `c1, s0 = -49`, `Save 7659: 0 -> 6`).

### 2.3 Fall 1c — Code `16` in der Hand (`SW-OBJ13`, `SW-OBJ14`)

Synthetische Akkumulatoren in beiden Läufen: `Save 10..11 = 1234`, `Save 12..13 = 5678`.

- **`SW-OBJ13` (`68 -> -49` ×16 auf Code `16` in Hand 9, `known`):**
  - **Abbruch:** Hand 9 bleibt `16`, `c0` erhält 0 Writes (weder Slot noch Stapelzähler), `Save 10..13` bleiben unverändert (`1234` / `5678`).
  - **Cursor danach:** unverändert `-49` ×16 (belegt via `c1, s0 = -49`, `Save 7659: 0 -> 16`).

- **`SW-OBJ14` (`61 -> -90` auf Code `16` in Hand 9, `known`):**
  - **Regulärer Nicht-Stapel-Tausch:** Hand 9 `16 -> -90`, `Save 10..13` bleiben unverändert (`1234` / `5678`), keine Stapel-Writes.
  - **Cursor danach:** Code `16` (belegt via `c1, s0 = 16`).

---

## 3. Teil 2 — Vollständige Verifikation der IDs `61..80` & Mengenherkunft (`known`)

Mit den 16 in Welle 20 geprüften IDs (`SW-OBJ15`–`SW-OBJ18`) und den 4 bereits in Welle 19 geprüften IDs (`61, 68, 75, 80`) sind nun alle 20 Welt-IDs `61..80` nativ verifiziert. Alle 20 stimmen exakt mit dem statischen `OBJET.IO`-Vertrag (`0x00652`–`0x00681`, Nachtrag 105) überein.

| Welt-ID | Lauf | Zielcode | Menge | Stapel-Offset & Write | Bodenlöschung (`336/536/736+id`) | `8039+id` erhalten | Mengenherkunft | Evidenz |
|---|---|---|---|---|---|---|---|---|
| `61` | Welle 19 (`SW-OBJ6`) / `SW-OBJ14` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `62` | `SW-OBJ15` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `63` | `SW-OBJ15` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `64` | `SW-OBJ15` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `65` | `SW-OBJ15` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `66` | `SW-OBJ15` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `67` | `SW-OBJ15` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `68` | Welle 19 (`SW-OBJ1`) / `SW-OBJ9..13` | `-49` | `16` | `7639: 0 -> 16` | 3 Felder `-> 0` | ja | Bytecode `oprnd(10)+8` | `known` |
| `69` | `SW-OBJ17` (`B`) & `SW-OBJ19` | `-49` | `15` | `7659 / 7639: 0 -> 15` | 3 Felder `-> 0` | ja | Bytecode `oprnd(10)+8` | `known` |
| `70` | `SW-OBJ17` (`A`) | `-49` | `14` | `7639: 0 -> 14` | 3 Felder `-> 0` | ja | Bytecode `oprnd(10)+8` | `known` |
| `71` | `SW-OBJ16` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `72` | `SW-OBJ16` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `73` | `SW-OBJ16` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `74` | `SW-OBJ16` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `75` | Welle 19 (`SW-OBJ7`) | `-49` | `17` | `7639: 0 -> 17` | 3 Felder `-> 0` | ja | Bytecode `oprnd(10)+8` | `known` |
| `76` | `SW-OBJ18` (`B`) | `-49` | `15` | `7659: 0 -> 15` | 3 Felder `-> 0` | ja | Bytecode `oprnd(10)+8` | `known` |
| `77` | `SW-OBJ18` (`A`) | `-49` | `14` | `7639: 0 -> 14` | 3 Felder `-> 0` | ja | Bytecode `oprnd(10)+8` | `known` |
| `78` | `SW-OBJ16` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `79` | `SW-OBJ16` | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |
| `80` | Welle 19 (`SW-OBJ8`) | `-90` | — | kein Write | 3 Felder `-> 0` | ja | Bytecode `oprnd(2)==0` | `known` |

### Mengenherkunft-Nachweis (`SW-OBJ17` vs. `SW-OBJ19`, `known`)

- In `SW-OBJ17` lag ID `69` mit synthetischem `Save[8039+69] = 2` bei Party-Blickrichtung `facing = 2` (Frontzelle `Δrow = +1, Δcol = 0`) und erzeugte `-49` ×`15`.
- In `SW-OBJ19` lag dieselbe ID `69` mit stark abweichendem synthetischem `Save[8039+69] = 99` bei anderer Party-Blickrichtung `facing = 4` (Frontzelle `Δrow = -1, Δcol = 0`) und erzeugte erneut identisch `-49` ×`15` (`Save 7639: 0 -> 15`, `Save 8039+69` unverändert `99`).
- Zusammen mit dem statischen `OBJET.IO`-Befund (`0x00652`–`0x00681`) ist nativ belegt (`known`), dass weder `Save[8039+id]` noch Blickrichtung oder Zellposition die Menge beeinflussen; Zielcode und Menge entstehen rein deterministisch im Bytecode über `oprnd` mit Seed = Welt-ID.

---

## 4. Teil 3 — Statischer Kit-Abgleich gegen `d4fa01598c68` (`d4fa015`)

Rein statische Prüfung über privaten Kit-Export (**keine native oder Browser-Abnahme des Kits**).

| Kit-Modul / Funktion | Befund gegen Welle 20 | Status |
|---|---|---|
| `original-ground-runtime.ts` (`originalGroundSprites`, `pickOriginalGround`, `dropOriginalGround`, `receiveOriginalGround`) | Weiterhin fest auf Welt-IDs `[9, 10]` und `map === 1` begrenzt; es existiert keine `OBJET.IO`-Aufhebe-Konvertierung für `61..80` (weder `oprnd(2)`-Verzweigung `-90`/`-49` noch `oprnd(10)+8`-Menge). | **Lücke (`known`)** |
| `original-hand-runtime.ts` (`placeOriginalInventorySlotItem`) — Fall 1a Waffe (`SW-OBJ9`) | Schreibt `-49` in Hand 9, setzt `Stack[c0, -49] = 16`, gibt Gegenhand-Sentinel `-125 -> 0` frei und liefert `{ id: -114 }` zurück. | **Konform (`known`)** |
| `original-hand-runtime.ts` (`placeOriginalInventorySlotItem`) — Fall 1a Sentinel (`SW-OBJ10`) | Bildet den frühen Stapel-Write (`Stack[c0, -49] = 16`), unverändertes `-125` und Rückgabe `{ id: -49, quantity: 0 }` exakt ab (`03012 -> 03348`). **Abweichung im Folgeschritt:** Eine anschließende Ablage des `quantity: 0`-Cursors über `placeOriginalInventorySlotItem` oder `receiveOriginalStackItem` wird im Kit durch die Eingabeprüfung `quantity < 1` abgelehnt, während das Original in `SW-OBJ10` den Porträt-Drop mit Menge `0` durchließ (`c1, s0 = -49`, `Stack[c1, -49] = 0`). | **Quirk konform, Folge-Drop abweichend (`known`)** |
| `original-hand-runtime.ts` (`placeOriginalInventorySlotItem`) — Fall 1b Stapel (`SW-OBJ11`, `SW-OBJ12`) | Fremdstapel `-55` ×5 tauscht Slot und beide Stapelzähler; Gleichstapel `-49` ×10 füllt bis Cap `20` und belässt Rest `6` am Cursor. | **Konform (`known`)** |
| `original-hand-runtime.ts` (`placeOriginalInventorySlotItem`) — Fall 1c Code `16` (`SW-OBJ13`, `SW-OBJ14`) | Eingehendes `-49` auf Code `16` bricht mit `accepted: 0, swapped: false` ohne Änderung an Slot, Stapel und `Save 10/12` ab; Nicht-Stapel `-90` auf Code `16` delegiert an `placeOriginalInventoryItem` und tauscht regulär ohne Änderung an `Save 10/12`. | **Konform (`known`)** |

---

## 5. Abnahmegrenzen

- Alle 11 Läufe (`SW-OBJ9`–`SW-OBJ19`) sind synthetische Patch-Läufe auf `map == 1` (Frontzelle) in der eigenen Originalkopie; kein regulärer Durchspiel-Beleg ohne Patch.
- Im Handtausch wurden die drei geforderten Grenzen (1a: `-114`/`-125` mit eingehendem `-49` ×16; 1b: `-55` ×5 und `-49` ×10 mit `-49` ×16; 1c: Code `16` mit `-49` ×16 und `-90`) geprüft. Nicht geprüft wurden ein eingehender Nicht-Stapel (`-90`) direkt auf die Sentinel-Hand `-125`, Zweihandwaffe in Hand 10 mit Sentinel in Hand 9 sowie volle/überlaufende Rüstungswerte bei Schild-Tausch (`unknown`).
- Für die Mengenherkunft wurden alle 20 IDs `61..80` abgedeckt und ID `69` per Gegenprobe mit verändertem `Save[8039+69]` und geänderter Blickrichtung getestet; andere Konvertierungsbereiche aus Nachtrag 105 (z. B. `1`, `7`, `11..15`, `23..24`, `30..34`, `35..60`, Sonder-IDs `151..160`) waren nicht Teil von Welle 20 (`unknown` außerhalb früherer Wellen).
- Der Kit-Abgleich gegen `d4fa01598c68` ist rein statisch; es erfolgte keine native oder Browser-Ausführung des Kits.
