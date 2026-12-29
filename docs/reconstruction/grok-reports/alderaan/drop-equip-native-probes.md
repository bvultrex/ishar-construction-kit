# Ishar 2: Drop- & Ausrüstungs-Proben D10, D11, E15, E16 (N135) — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Grundlage:** Testvertrag `N135` (`drop-equip-test-contract.md`) sowie vorangehende native Abnahmen zu Boden-Drop, Code `16`, Band-Umleitung und Rüstungs-Wrap.  
**Statusklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nicht belegt).  
**Referenzbasis:** Unmodifizierte Ausgangswerte des Basis-Saves liegen ausschließlich intern unter `SW-DEP-1` bis `SW-DEP-4`; sämtliche synthetischen Testwerte sind als **mit Patch** gekennzeichnet. Werte-Gates und Rüstungsänderungen werden ausschließlich symbolisch angegeben (`S_min`, `±Δ`, Wrap `mod 256`).

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `SOURIS.IO` | `78df7c73f880` | Boden-Drop-Zweig `0x008cf..0x00a1a` (D10: `map != 1` via `0x00958`/`0x009c2`, D11: Direkt-Write `0x009ce..0x009f0`) |
| `FRISE.IO` | `27117c124caf` | Ausrüstungsslots `11..14`: Entnahme `0x026cf..0x027af`, Ablage/Tausch `0x027b3..0x02a66`, Rüstungs-Delta `L_03f22` |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 10..13`, `Save 336/536/736/8039 + id`, `Save 996+2c`, `Save 1036+30c+2s`, `Save 1336+c`) |

---

## 2. Zusammenfassung der vier Proben (`known`, alle Start-Saves mit Patch)

| Probe | Start → Ziel (mit Patch) | Geprüfte Bedingung | Native Beobachtung (`In -> N`) | Reload `N -> R` | Status |
|---|---|---|---|---|---|
| **D10** | `DEPA` → `DEPAA` | Code `16` auf `map != 1` (`SW-DEP-1`), `Save 10..13 = (1101, 1)` (mit Patch), freier Bodenklick | Reguläre Ablage auf aktueller Zelle `(r, c)` (`SW-DEP-1`): `Save 352: 0 -> r`, `Save 552: 0 -> c`, `Save 752: 0 -> map`, `Save 8055: 0 -> facing`; Cursor `0` (`c0 bp[0]: 16 -> 0`); **`Save 10..13` unverändert `(1101, 1)`** | `DEPAAR`: 0 Fachwrites | `known` |
| **D11** | `DEPB` → `DEPBA` | Code `9` bei bereits belegtem Bodenslot `World[9]` (`Save 345/545/745/8048 = 11/22/2/1`, mit Patch), freier Bodenklick | **Überschreibt still die 4 Bytes direkt an Index `9`** auf aktuelle Zelle (`SW-DEP-1`): `Save 345: 11 -> r`, `Save 545: 22 -> c`, `Save 745: 2 -> map`, `Save 8048: 1 -> facing`; keine Ablehnung, keine Freiliste; Cursor `0` | `DEPBAR`: 0 Fachwrites | `known` |
| **E15a–d** | `DEPC` → `DEPCA..DEPCD` | Slot `11` (`S >= S_min`, `F = 0`): `c0` Start `Save 1336 = 254` (Anlegen `-69`, Tausch `-71 ↔ -69`, Ablegen `-71`); `c1` Start `Save 1337 = 1` (Ablegen `-69`) | **Echter 8-Bit-Wrap `mod 256` auf `Save 1336+c`**, kein Clamp: `254 + Δ_69 → (254 + Δ_69) mod 256` (`DEPCA`), Tausch `→ (254 + Δ_71) mod 256` (`DEPCB`), Rück-Wrap `→ 254` (`DEPCC`); Unterlauf `1 − Δ_69 → (1 − Δ_69) mod 256` (`DEPCD`) | `DEPCAR..DEPCDR` (4/4): 0 Fachwrites | `known` |
| **E16** | `DEPD` → `DEPDA` | `c1` mit `HP = 0` (`Save 998..999 = 0`), Charakterblatt offen, Slots `11..14` belegt (`-68, -88, -44, -34`), Start `Save 1337 = 50` | Charakterblatt öffnet regulär; **Entnahme aus allen vier Slots `11..14` erfolgreich** (`c1 Slot 11..14 -> 0`, Items `-69, -89, -45, -35` über Cursor in `c1 bp[0..3]`); `Save 1337` regulär auf `(50 − Δ_69 − Δ_89)` vermindert | `DEPDAR`: 0 Fachwrites | `known` |

---

## 3. Detailbefunde (statisch + nativ, `known`)

### 3.1 D10 — Code `16` Boden-Drop auf `map != 1`
- **Statisch (`SOURIS.IO 0x008cf..0x00a1a`, `78df7c73f880`):** Im Boden-Drop-Zweig prüft `0x008e3` auf `0x2d18 == 1`. Bei `map != 1` verzweigt `0x008ec` nach `L_00958`; da `16` außerhalb `17..22` liegt, läuft `0x009c2` direkt auf die aktuelle Partyzelle `(0x2ab4, 0x2ab5)` und schreibt ab `L_009ce` (`0x009ce..0x009f0`) die vier Boden-Arrays `0x2c4e` (`Save 736+id`), `0x2aba` (`Save 336+id`), `0x2b84` (`Save 536+id`) und `0x50c8` (`Save 8039+id`), löscht `0x2fc0` und setzt `0x2d16 = 0`. `Save 10..13` (`0x4fa6`/`0x4fa8`) werden dabei nicht berührt.
- **Nativ (`DEPA -> DEPAA`, mit Patch, Basis `SW-DEP-1..2`):** Auf der Startposition (`map != 1`, `(r, c)`, `facing` gemäß `SW-DEP-1`) mit `Save 10..13 = (1101, 1)` (mit Patch) wurde Code `16` regulär am Boden abgelegt (`Save 352 = r`, `Save 552 = c`, `Save 752 = map`, `Save 8055 = facing`), Cursor danach `0` (Gegenkontrolle über Ablageversuch in `c0 bp[1]` bleibt `0`), `Save 10..13` bleiben unverändert `(1101, 1)`. Reload `DEPAAR`: 0 Fachwrites.

### 3.2 D11 — Boden-Drop auf bereits belegten Bodenslot
- **Statisch (`SOURIS.IO 0x009ce..0x009f0`, `78df7c73f880`):** Der 4-Feld-Write indiziert die vier Arrays `0x2c4e`, `0x2aba`, `0x2b84`, `0x50c8` direkt mit `omainw(0x2d16)` ohne vorherige Prüfung, ob die Einträge für diese ID bereits `!= 0` sind. Es gibt keine Freiliste und keine Duplikat-Abweisung.
- **Nativ (`DEPB -> DEPBA`, mit Patch, Basis `SW-DEP-1..2`):** Vorbelegtes `World[9]` (`Save 345 = 11`, `Save 545 = 22`, `Save 745 = 2`, `Save 8048 = 1`, mit Patch) wurde beim Boden-Drop von Code `9` auf der Startposition (`SW-DEP-1`) still direkt an Index `9` überschrieben (`Save 345 -> r`, `Save 545 -> c`, `Save 745 -> map`, `Save 8048 -> facing`), Cursor `0`. Reload `DEPBAR`: 0 Fachwrites.

### 3.3 E15 — Slot-11-Rüstungs-Wrap `mod 256` (`Save 1336+c`)
- **Statisch (`FRISE.IO 0x02798..0x0279c`, `0x02a3e`, `0x02a5c`, `27117c124caf`):** Betroffenes Feld ist ausschließlich das Rüstungsbyte `main 0x2f0e` (`Save 1336+c`, Byte-Array `amaintc`). Beim Ablegen aus Slot `11..14` führt `0x0279c` `csub odirb(0x51), +>aeval(odirb(0x14), amaintc(0x2f0e))` aus; beim Anlegen/Tausch in `L_029ec` addiert `0x02a3e` per `cadd` das neue Delta (`+Δ_neu`) und subtrahiert `0x02a5c` per `csub` das alte Delta (`−Δ_alt`) direkt auf dem 8-Bit-Byte ohne Sättigung.
- **Nativ (`DEPC -> DEPCA..DEPCD`, mit Patch, Basis `SW-DEP-3`, `S >= S_min`, `F = 0`):**
  - `DEPC -> DEPCA` (Anlegen `-69` auf leeren Slot `11`, Start `Save 1336 = 254`): `Slot 11: 0 -> -68`, `Save 1336` wrappt über `255` auf `(254 + Δ_69) mod 256` (kein Clamp).
  - `DEPCA -> DEPCB` (Tausch `-71` gegen `-69` auf Slot `11`): `Slot 11: -68 -> -70`, `-69` auf Cursor (in `bp[2]`), `Save 1336` ergibt `(254 + Δ_71) mod 256`.
  - `DEPCB -> DEPCC` (Ablegen `-71` aus Slot `11`): `Slot 11: -70 -> 0`, `-71` auf Cursor (in `bp[3]`), `Save 1336` wrappt exakt zurück auf `254`.
  - `DEPCC -> DEPCD` (`c1`, Start `Save 1337 = 1`, Ablegen `-69` aus Slot `11`): `c1 Slot 11: -68 -> 0`, `-69` in `c1 bp[0]`, `Save 1337` wrappt unter `0` auf `(1 − Δ_69) mod 256` (kein Clamp).
  - Alle 4 Reloads (`DEPCAR..DEPCDR`): 0 Fachwrites.

### 3.4 E16 — Entnahme aus Ausrüstungsslots `11..14` bei `HP <= 0`
- **Statisch (`FRISE.IO 0x026cf..0x027af`, `27117c124caf`):** Der Entnahme-Handler der Ausrüstungsbänder `11..14` prüft bei offenem Charakterblatt weder `HP > 0` (`main 0x2d5c`) noch einen Codebereich; jeder Eintrag `!= 0` wird mit `stored - 1` auf den Cursor gelegt, im Slot auf `0` gesetzt und über `0x0279c` (`csub`) von `0x2f0e` abgezogen.
- **Nativ (`DEPD -> DEPDA`, mit Patch, Basis `SW-DEP-3`):** Für `c1` mit synthetischem `HP = 0` (`Save 998..999 = 0`) ließ sich das Charakterblatt regulär öffnen; alle vier vorbelegten Ausrüstungsslots (`11: -68`, `12: -88`, `13: -44`, `14: -34`) wurden nacheinander regulär entnommen (`Save 1088..1095 -> 0`), die entnommenen Codes (`-69, -89, -45, -35`) über den Cursor in `c1 bp[0..3]` abgelegt, und `Save 1337` sank regulär von `50` auf `(50 − Δ_69 − Δ_89)`. Reload `DEPDAR`: 0 Fachwrites.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Probe | Original nativ (DOSBox-X, `known`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| **D10** (`16` auf `map != 1`) | Reguläre Ablage auf aktueller Zelle `(r, c)`, Cursor `0`, `Save 10..13` unverändert | `src/lib/ishar/original-ground-runtime.ts:39–48` (`dropOriginalGround`): Z. `40` sperrt `![9,10].includes(id) \|\| view.map!==1` mit `null`; `src/routes/playtest.tsx:957,1310` blendet Ablage nur für `[9, 10]` ein | **Lücke** (Code `16` und `map != 1` noch nicht freigeschaltet) |
| **D11** (belegter Bodenslot) | Überschreibt 4 Bytes an Index `id` still direkt, Cursor `0` | `src/lib/ishar/original-ground-runtime.ts:42–43`: bricht bei `bytes[336+id]!==0 \|\| bytes[536+id]!==0 \|\| bytes[736+id]!==0` bewusst mit `null` ab (Duplikatschutz) | **Bewusste Abweichung (Fail-Closed-Guard im Kit)** — Original-Überschreiben nun nativ gesichert |
| **E15** (Slot-11-Wrap `mod 256`) | Echter 8-Bit-Wrap `mod 256` beim Anlegen, Tausch und Ablegen auf `Save 1336+c` | `src/lib/ishar/original-equipment-runtime.ts:3–4,11,19` beschränkt Equip-Runtime auf `slot === 12` (`-89..-82`); die Wrap-Arithmetik `& 255` in `original-equipment-runtime.ts:14,23` (und `original-inventory-runtime.ts:31,60`) ist jedoch bereits mod-256-konform | **Arithmetik konform (`& 255`), Slot `11` fehlt noch** |
| **E16** (Slots `11..14` bei `HP <= 0`) | Entnahme aus `11..14` bei `HP == 0` und offenem Charakterblatt ohne `HP > 0`-Gate | `src/lib/ishar/original-equipment-runtime.ts:10–16` (`takeOriginalEquipmentItem`): prüft `person.present` (Z. `11`) ohne `HP > 0`-Gate — **passt für Slot `12`**; Slots `11`, `13`, `14` sind über Z. `11` (`slot !== 12`) und `playtest.tsx:1326` noch gesperrt | **Gate-Semantik auf Slot `12` deckungsgleich; Slots `11/13/14` fehlen noch** |

---

## 5. Abnahmegrenzen, Integrität und Protokollchecks

- **Abnahmegrenzen:**
  - `E16` prüfte die Entnahme bei synthetischem `HP = 0` auf `c1` (nicht den regulären Kampftod-Aufräumpfad); Ablage auf Slots `11..14` bei `HP = 0` ist statisch analog ohne `HP > 0`-Gate (`known` statisch, nativ nicht separat erneut gefahren).
  - `D11` wurde mit `id = 9` auf `map != 1` (`SW-DEP-1`) geprüft; der 4-Feld-Direktwrite `SOURIS.IO 0x009ce..0x009f0` ist für `map = 1` und `map != 1` identisch (`known`).
  - Im Kit erfolgte ausschließlich ein statischer Code-Abgleich gegen Commit `d4fa01598c68`.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** `7/7` Ergebnis-Saves (`DEPAA`, `DEPBA`, `DEPCA`, `DEPCB`, `DEPCC`, `DEPCD`, `DEPDA`) nach Neustart erneut geladen und als `*R` gespeichert — jeweils **0 Fachwrites**.
- **Ungültige Versuche:** `0` (alle 7 Läufe und 7 Reloads auf Anhieb gültig; keine Kämpfe ausgelöst).
- **Integrität:** Alle `311` Originaldateien per SHA256 vorher/nachher bitidentisch (`diff` leer); Kit-Arbeitsbaum unverändert.
