# Vertrag: Nicht-Stapel und Zweihandwaffen auf Handfeld mit Code 16 (Ishar 2)
Stand: 2026-12-21 (Europe/Berlin). Nur statische Analyse. Alle Mengen, Slots und Beispielwerte sind synthetisch.

## Gegenstand und Quellen
- **Original:** FRISE.IO `27117c124caf` (vollständige Dekodierung):
  - `L_02e20` (0x02e20–0x02f0b): Ablage auf Handfeld 9/10, `L_03580`, `L_03b98`, Zweihand-Reservierung.
  - `L_03012`–`L_03157`: Zielprüfungen, Code-16-Effektzweig.
  - `L_0315b`–`L_03348`: Regulärer Tausch, Rüstung nach AND-Regel, Cursor-Übergabe.
  - `L_02c0f`–`L_02e1b` (Entnahme), `L_03bef`–`L_03c9a` (Porträtablage), `L_051f2`–`L_05263` (Waffenverbrauch) für die Erreichbarkeitsprüfung von D2.
  - PARAM-Waffentabelle `T4a08` (27×4 Felder, Zweihand-Bedingung `Feld 2 mod 10 == 2`).
- **Kit-Stand:** `f2a77b9` (`workbench/playable-slice`):
  - `src/lib/ishar/original-hand-runtime.ts` (`placeOriginalHandItem`, Z. 14–70)
  - `src/lib/ishar/original-inventory-runtime.ts` (`placeOriginalInventoryItem`, Z. 42–63)
  - `src/routes/playtest.tsx` (Z. 971, 1305)
- **Save-Offsets (Ishar 2, BE16 sofern nicht anders vermerkt, known):**
  - Inventarslot `s` von Figur `c`: `1036 + 30c + 2s` (Hand 9: `1054 + 30c`, Hand 10: `1056 + 30c`)
  - Rüstung Figur `c`: `1336 + c` (Byte)
  - Stapelzähler Figur `c`, Code `id` (`j = id + 59`): `7629 + 20c + j` (Byte)
  - Akkumulatoren: Main `0x4c38` = Save `10` (BE16), Main `0x4c3a` = Save `12` (BE16)

---

## 1. Statische Spezifikation: Kontrollfluss in FRISE vs. Kit (`f2a77b9`)

Alle FRISE-Schritte im Zielbereich sind **known** (Listing).

| Schritt | FRISE-Offset / Label | Originalverhalten | Kit `f2a77b9` | Abgleich / Status |
|---|---|---|---|---|
| 1. Altcode lesen | `0x02e20` (`L_02e20`) | `loc100 = T2d8e[c][slot]` (hier `16`) | `original-hand-runtime.ts:15` | passt (`known`) |
| 2. Frühe Stapelbuchung | `0x02e2e` → `L_03580` (`0x03580`, `0x03596`) | Bei Nicht-Stapel Rücksprung (`0x03592`); bei `loc100 == 16` sofortiger Rücksprung (`0x03596`/`0x035a3`). Kein Stapelzähler-Write. | `original-hand-runtime.ts:22–31` (kein Stapelwrite) | passt (`known`) |
| 3. Sentinel-Freigabe | `0x02e32` → `L_03b98` (`0x03b98`–`0x03bee`) | Prüft die **andere** Hand (`9 → 10`, `10 → 9`). Steht dort `−125`, wird sie bedingungslos auf `0` gesetzt (`0x03bb8`/`0x03bde`) — **vor** Zweihandprüfung und **vor** der `old == 16`-Prüfung. | `original-hand-runtime.ts:22–31` kehrt **vor** Z. 54 zurück; dort keine Freigabe. | **D2** (`known` im Code, Erreichbarkeit s. §3) |
| 4. Zweihand-Prüfung & Reservierung | `0x02e36`–`0x02f0b` | Nur für `0x2d16 ∈ [−116, −90]` mit `T4a08[code+116, 2] mod 10 == 2` auf Slot `9` oder `10`: Ist Gegenhand `0` oder `−125`, setzt `0x02ea1` (Slot 10) bzw. `0x02eea` (Slot 9) die Gegenhand auf `−125`. Ist die Gegenhand anders belegt (`≠ 0` und `≠ −125`), bricht `0x02f0b` (`cret`) ab; Cursor und alle Slots bleiben unverändert. | Im Zweig `old === 16` (Z. 22–31) komplett **übersprungen**; Z. 43–46/54 werden nicht erreicht. | **D1** (`known`) |
| 5. Ziel `−125` / gleicher Stapel | `0x03012`, `0x0301f` | `16 ≠ −125` und `16` kein Stapel → weiter zu `0x03046`. | Z. 22 greift schon vorher | — |
| 6. Code-16-Weiche | `0x03046`, `0x03053` | `loc100 == 16` **und** `0x2d16 ∈ [−59, −51]` → Effektzweig (`0x03069`–`0x03157`). Für **alle anderen** gehaltenen Codes (`−50`, `−49`, alle Nicht-Stapel) Sprung nach `L_0315b`. | `original-hand-runtime.ts:22–30`: prüft nur `old === 16`, **nicht** ob `id` ein Stapel ist. Für Nicht-Stapel ist `held.quantity` `undefined` → `NaN` → `setInt16` schreibt `0` nach Save `10` (`id ≥ −55`) bzw. Save `12` (`id < −55`); `held: null` (Item gelöscht). `playtest.tsx:1305` lässt Button aktiv (Rückgabe ≠ `null`). | **D1** (`known`) |
| 7. Regulärer Tausch (`L_0315b`) | `0x0315b`–`0x03348` | `0x03161`: Bricht ab (`L_03348`), falls irgendein `T4bbc[0..19] ≠ 0` (für `−50`/`−49` stets der Fall; für Nicht-Stapel regulär alle `0`). Sonst: Cursor-Entity auf `16` (`0x03183`–`0x031a6`), `0x0328b` schreibt `T2d8e[c][slot] = gehalten`, `0x032d8` addiert Rüstung nur falls `gehalten ∈ [−29, −26]` (AND-Regel), `0x0330c` setzt `0x2d16 = 16`, `0x03313` subtrahiert Rüstung nur falls `alt ∈ [−29, −26]` (für `16`: `0`). Save `10`/`12` bleiben unberührt. | Nicht erreicht wegen Z. 22; selbst bei Fallthrough lehnen `original-hand-runtime.ts:32` und `original-inventory-runtime.ts:47` `old === 16` ab (`transferableOriginalInventoryCode(16) === false`). | **D1** (`known`) |

### Invarianten für Nicht-Stapel auf Zielslot = `16` (`known`)
1. **Keine Akkumulator-Writes:** Save `10` (`0x4c38`) und Save `12` (`0x4c3a`) bleiben für jeden Nicht-Stapel unverändert.
2. **Keine Stapelzähler-Writes:** Alle 20 Bytes `7629 + 20c + 0..19` bleiben unverändert.
3. **Symmetrie Hand 9 / Hand 10:** `slot = 9` nutzt Gegenhand `10` (`0x02e79`/`0x02ea1`, `0x03ba6`/`0x03bb8`); `slot = 10` nutzt Gegenhand `9` (`0x02ec2`/`0x02eea`, `0x03bcc`/`0x03bde`).
4. **Rüstung beim Tausch (`L_0315b`):** Nur `gehalten ∈ [−29, −26]` ändert `1336 + c` (um `+originalItemArmour(gehalten)` mod 256). Für Schlüssel (`9`) und Waffen (`−116..−90`) bleibt `1336 + c` unverändert. Code `16` zieht nichts ab.
5. **Gegenhand-Regel bei Zweihandwaffe:** Blockierend ist ausschließlich `other ≠ 0 && other ≠ −125`. Bei `other == −125` löscht `L_03b98` auf `0` und `0x02ea1`/`0x02eea` schreibt wieder `−125`; der Tausch gelingt.

---

## 2. Synthetische Testfälle zur Behebung von D1 (und Defensivfall D2)

Startbasis für alle Fälle: Figur `c ∈ {0..4}` aktiv (`classes[c] ≠ 255`), `hp[c] > 0`, alle Stapelzähler `7629 + 20c + 0..19` = `0`, Startwerte der Akkumulatoren synthetisch `Save 10 (0x4c38) = 123`, `Save 12 (0x4c3a) = 456`, Start-Rüstung `1336 + c = 20`. `W1` steht für eine Einhandwaffe (Code in `−116..−90` mit `T4a08[code+116, 2] mod 10 ≠ 2`), `W2` für eine Zweihandwaffe (Code in `−116..−90` mit `T4a08[code+116, 2] mod 10 == 2`).

| Fall | Startzustand (Cursor, Zielslot, Gegenhand) | Erwarteter Endzustand laut FRISE (`known`) |
|---|---|---|
| **T1a: Nicht-Stapel (Code `9`) auf `16`** | Cursor: `{id: 9}`; `slot[9] = 16`, `slot[10] = 0` (analog gespiegelt `10`/`9`) | **Tausch** (`0x03053 → L_0315b`). Cursor: `{id: 16}`; `slot[9] = 9`; `slot[10] = 0`; `Save 10 = 123`; `Save 12 = 456`; `Rüstung = 20`; Stapelzähler unverändert. (`swapped: true, accepted: 0`) |
| **T1b: Einhandwaffe `W1` auf `16` bei belegter Gegenhand** | Cursor: `{id: W1}`; `slot[10] = 16`, `slot[9] = 9` | **Tausch** (`0x02e4c` false → `L_02f0c` → `L_0315b`). Cursor: `{id: 16}`; `slot[10] = W1`; `slot[9] = 9`; `Save 10 = 123`; `Save 12 = 456`; `Rüstung = 20`; Stapelzähler unverändert. |
| **T1c: Schild `S ∈ [−29, −26]` auf `16`** | Cursor: `{id: S}`; `slot[9] = 16`, `slot[10] = 0` | **Tausch** (`0x032d8` addiert Rüstung, `0x03313` für `16` = 0). Cursor: `{id: 16}`; `slot[9] = S`; `slot[10] = 0`; `Save 10 = 123`; `Save 12 = 456`; `Rüstung = (20 + armour(S)) & 255`; Stapelzähler unverändert. |
| **T2: Zweihandwaffe `W2` auf `16`, Gegenhand frei (`0`)** | Cursor: `{id: W2}`; `slot[9] = 16`, `slot[10] = 0` (analog gespiegelt `slot[10] = 16, slot[9] = 0`) | **Reservierung + Tausch** (`0x02ea1` bzw. `0x02eea`, dann `L_0315b`). Cursor: `{id: 16}`; `slot[9] = W2`; `slot[10] = −125`; `Save 10 = 123`; `Save 12 = 456`; `Rüstung = 20`; Stapelzähler unverändert. (`swapped: true, accepted: 0`) |
| **T3a: Zweihandwaffe `W2` auf `16`, Gegenhand belegt (anderes Item)** | Cursor: `{id: W2}`; `slot[9] = 16`, `slot[10] = 9` (analog gespiegelt `slot[10] = 16, slot[9] = 9`) | **Abbruch** (`0x02f0b cret`). Keine Änderung: Cursor bleibt `{id: W2}`; `slot[9] = 16`; `slot[10] = 9`; `Save 10 = 123`; `Save 12 = 456`; `Rüstung = 20`; Stapelzähler unverändert. (Im Kit: Rückgabe `null`, Button in `playtest.tsx:1305` deaktiviert.) |
| **T3b: Zweihandwaffe `W2` auf `16`, Gegenhand `−125` (inkonsistenter Spielstand)** | Cursor: `{id: W2}`; `slot[9] = 16`, `slot[10] = −125` | **Kein Abbruch — Tausch gelingt** (`L_03b98` setzt `slot[10] = 0`, `0x02ea1` setzt `slot[10] = −125`, `0x0328b` tauscht). Cursor: `{id: 16}`; `slot[9] = W2`; `slot[10] = −125`; `Save 10 = 123`; `Save 12 = 456`; `Rüstung = 20`; Stapelzähler unverändert. |
| **T4 (Defensivfall D2, inkonsistenter Spielstand): Stapel `−57 × 3` oder `−50 × 2` auf `16`, Gegenhand `−125`** | Cursor: `{id: −57, quantity: 3}` (bzw. `{id: −50, quantity: 2}`); `slot[9] = 16`, `slot[10] = −125` | **`L_03b98` (`0x02e32`) löscht `slot[10]` auf `0` vor `0x03046`** (`known` im Code; Startzustand über FRISE nicht regulär erreichbar, s. §3). Bei `−57 × 3`: Cursor `null`, `slot[9] = 16`, `slot[10] = 0`, `Save 10 = 123`, `Save 12 = 456 + 30 = 486`, Stapelzähler unverändert. Bei `−50 × 2`: Cursor bleibt `{id: −50, quantity: 2}`, `slot[9] = 16`, `slot[10] = 0`, `Save 10 = 123`, `Save 12 = 456`, Stapelzähler unverändert. |

---

## 3. Statische Klärung von D2 (Erreichbarkeit von „Handfeld = 16, Gegenhand = −125“)

**Ergebnis:** Über alle Schreibpfade auf `T2d8e` in FRISE (`27117c124caf`) ist der Zustand „eine Hand = `16`, andere Hand = `−125`“ **statisch nicht regulär erreichbar** (`known` für FRISE; `suspected` für das Gesamtspiel, da andere Skripte / externe Initialzustände hier nicht vollständig geprüft wurden).

**Vollständige Aufstellung aller `smainti(0x2d8e)`-Schreibstellen in FRISE (`known`):**
1. **`0x02ea1` / `0x02eea` (einzige Stellen in FRISE, die `−125` schreiben):** Setzen `−125` in der Gegenhand nur, wenn `0x2d16` eine Zweihandwaffe (`−116..−90`) ist. Direkt danach schreibt `L_02e20` diese Waffe in den Zielslot (`0x02f5a` bei `old == 0`, `0x0328b` bei `old != 0`). Einzige Ausnahmen ohne Zielslot-Write nach `0x02ea1`/`0x02eea`:
   - `old == −125` (`0x03012 → L_03348`): setzt aber voraus, dass schon `slot == −125` und `other ∈ {0, −125}` galt (dann steht nirgends `16`).
   - `0x03161` (`T4bbc ≠ 0` während eine Zweihandwaffe am Cursor gehalten wird): setzt einen inkonsistenten Cursor-Rest voraus (`suspected` nicht regulär erreichbar).
2. **`0x02f5a` / `0x0326b` / `0x0328b` (Ablegen/Tauschen auf Slot 9/10 via `L_02e20`):** Jede Ausführung ruft zuvor `0x02e32 L_03b98` auf. Wird Code `16` in Slot 9 oder 10 gelegt, löscht `L_03b98` vorher eine eventuelle `−125` in der Gegenhand auf `0`.
3. **`0x02dbb` (Entnahme via `L_02c0f`):** Ruft zuvor `0x02c6d L_03b98` auf und löscht `−125` in der Gegenhand; `0x02c2a` verhindert zudem die direkte Entnahme von `−125`.
4. **`0x05219` / `0x0523c` (Waffenverbrauch in Slot 9/10, `L_051f2`):** Löscht den Waffenslot ohne `L_03b98`, aber nur bei `T4a08[code+116, 3] == 1`. In der PARAM-Waffentabelle hat **keine** der 12 Zweihandwaffen (`Feld 2 mod 10 == 2`) den Wert `Feld 3 == 1` (`known`). Dieser Pfad hinterlässt daher keine verwaiste `−125`.
5. **Übrige `0x2d8e`-Writes in FRISE:** `0x0228b` (Initialisierung aller Slots 0..14 auf `0`), `0x0278b`/`0x029b4`/`0x02a23` (Ausrüstungsslots 11..14), `0x03c58` (`L_03bef`, Porträtablage, Schleife `0x03c3f..0x03c98` nur über Rucksackslots `0..8`), `0x051ce` (Schleife nur über `0..8`). Keine dieser Stellen schreibt in Slot 9/10 ein `16` neben ein `−125`.

**Einordnung:**
- **Innerhalb FRISE (`known`):** Kein regulärer Pfad erzeugt `(16, −125)` oder `(−125, 16)`.
- **Gesamtspiel (`suspected` / `unknown`):** Sofern kein anderes Skript und kein Ausgangs-Spielstand diese Paarung direkt in `T2d8e` schreibt, tritt D2 regulär nicht auf. Defensiv lässt sich `L_03b98` im Code-16-Zweig dennoch mit einer Zeile exakt nachbilden.

---

## 4. Umsetzungsempfehlung für Codex (nur statisch)

1. **`src/lib/ishar/original-hand-runtime.ts` (Z. 22–31, D1 beheben):**
   - Bedingung in Z. 22 zwingend auf `if (old === 16 && incomingStack)` einschränken. Damit landen Nicht-Stapel nicht mehr im Akkumulator-Zweig und schreiben kein `0` (`NaN`) nach Save `10`/`12`.
   - **D2-Defensivzeile (optional, 1 Zeile, exakt zu `0x02e32 L_03b98`):** Im Zweig `old === 16 && incomingStack` vor den Returns (sowohl Z. 23 für `−50`/`−49` als auch Z. 30 für `−59..−51`) prüfen: `const other = slot === 9 ? 10 : 9; if (person.slots[other] === -125) writeSlot(other, 0);`.
2. **Nicht-Stapel-Tausch auf Ziel `16` (`old === 16 && !incomingStack`):**
   - **Empfohlen (vollständiger FRISE-Vertrag `0x03053 → L_0315b`):**
     - In `original-hand-runtime.ts` Z. 32 `old !== 16` zusätzlich erlauben (und in `original-inventory-runtime.ts` Z. 47 für `handSlot !== undefined` `old === 16` als tauschbaren Altcode zulassen, **ohne** `16` pauschal in `transferableOriginalInventoryCode` aufzunehmen, falls `16` nicht als generisches Rucksack-Item gelten soll).
     - Dann laufen Zweihand-Prüfung (`Z. 48–51`), `L_03b98`/Reservierung (`Z. 57`), Slot-Write (`Z. 53`), Rüstung nach AND-Regel (`Z. 58–60`, für `16` = 0) und `held: 16` automatisch wie in FRISE — alle Fälle T1a–T3b sind abgedeckt.
     - **Hinweis zum Folgezustand:** Nach dem Tausch liegt `{id: 16}` am Cursor. Da `transferableOriginalInventoryCode(16)` aktuell `false` ist, muss Codex mitentscheiden, ob Code `16` danach wieder ablegbar sein soll (sonst lässt sich `{id: 16}` im UI nur über einen separaten Abbruchpfad wieder loswerden).
   - **Alternative (konservative Zwischenstufe):** Nur Z. 22 auf `old === 16 && incomingStack` einschränken; Z. 32 liefert dann `null`, und `playtest.tsx:1305` deaktiviert den Hand-Button. Das verhindert Datenverlust/Save-Nullung, bildet den Originaltausch aber noch nicht ab.
3. **`src/routes/playtest.tsx` (Z. 1305):**
   - Keine eigene Guard-Änderung nötig: Z. 1305 delegiert die Button-Freigabe bereits an `placeOriginalHandItem(...)`. Bei Abbruch (z. B. T3a) gibt `placeOriginalHandItem` `null` zurück und der Button ist automatisch deaktiviert; bei gültigem Tausch (T1a–T2, T3b) bleibt er aktiv.

## Offene Punkte
- **Andere Skripte / Ausgangssaves (`unknown`):** Ob außerhalb von FRISE ein Skript oder ein Original-Save jemals `(16, −125)` erzeugt, wurde im engen Scope nicht geprüft.
- **Erneutes Ablegen von Code `16` (`unknown`/Folgeschritt):** Falls der vollständige Tausch umgesetzt wird, liegt `16` am Cursor; die Sonderregel beim Verwerfen/Zurücklegen von `16` (u. a. `FRISE 0x03a31` für `0x4c38`/`0x4c3a`) war nicht Gegenstand dieses Pakets.

Keine Original-SAV-Werte, Originalbytes, Dumps, Namen, Box- oder Backup-Pfade in diesem Bericht.
