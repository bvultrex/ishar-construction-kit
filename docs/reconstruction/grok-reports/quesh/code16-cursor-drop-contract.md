# Vertrag: Code 16 am Cursor — Wiederablegen, Boden-Drop und Verwerfen (Ishar 2)
Stand: 2026-12-21 (Europe/Berlin). Nur statische Analyse. Alle Mengen, Koordinaten, Slots und Beispielwerte sind synthetisch.

## Gegenstand und Quellen
- **Original:**
  - FRISE.IO `27117c124caf` (vollständige Dekodierung):
    - `L_02e20`–`L_03348` (Ablage/Tausch auf Handfeld `9`/`10` und Direktklick auf Rucksack `0..8` via `0x025e3`/`0x026c3`)
    - `L_03bef`–`L_03cce` (Porträtablage in Rucksack `0..8`)
    - `L_03a01`–`L_03a6b` (Verwerfen-Feld im Charakterblatt, aufgerufen bei `0x02afb`)
    - `L_03ccf` / `L_03e06`–`L_03f1d` (Benutzen-Feld im Charakterblatt, aufgerufen bei `0x02ab5`, zur Abgrenzung)
    - `L_02c0f`–`L_02e1b` (Entnahme aus Slots `0..10`), `0x026cf`–`0x02a66` (Ausrüstungsslots `11..14`)
  - SOURIS.IO `78df7c73f880` (vollständige Dekodierung, `0x007b0`–`0x00a1b`): Welt-/Boden-Drop und Entity-Sonderpfad für Code `16`.
- **Kit-Stand:** `f2a77b9` (`workbench/playable-slice`):
  - `src/lib/ishar/original-inventory-runtime.ts` (Z. 6–7, 14, 25, 44, 47)
  - `src/lib/ishar/original-hand-runtime.ts` (Z. 18, 22–32, 54)
  - `src/lib/ishar/original-ground-runtime.ts` (Z. 22, 39–49)
  - `src/routes/playtest.tsx` (Z. 951–992, 1303–1307)
- **Save-Offsets (Ishar 2, BE16 sofern nicht anders vermerkt, `known`):**
  - Inventarslot `s` von Figur `c`: `1036 + 30c + 2s` (Rucksack `0..8`, Hand `9`/`10`)
  - Rüstung Figur `c`: `1336 + c` (Byte)
  - Stapelzähler Figur `c`, Code `id` (`j = id + 59`): `7629 + 20c + j` (Byte)
  - Akkumulatoren: Main `0x4c38` = Save `10` (BE16), Main `0x4c3a` = Save `12` (BE16)
  - Weltobjekt-Felder für Code `16`: `T2aba[16]` = Save `352` (`336+16`, row), `T2b84[16]` = Save `552` (`536+16`, col), `T2c4e[16]` = Save `752` (`736+16`, map), `T50c8[16]` = Save `8055` (`8039+16`, facing) (jeweils 1 Byte).

---

## 1. Statische Spezifikation aller Pfade für `{id: 16}` am Cursor (`0x2d16 == 16`)

Alle Codepfade in FRISE und SOURIS sind **known** (Listings).

### 1.1 Handfeld (Slots `9` und `10`, FRISE `L_02e20`, `0x02e20`–`0x03348`)
Vorlauf für alle Handfeld-Unterfälle:
- `0x02e2e L_03580`: Rücksprung bei `0x03592` (`16` ist kein Stapel). Kein Stapelzähler-Write.
- `0x02e32 L_03b98`: Steht in der Gegenhand (`9 → 10`, `10 → 9`) `−125`, wird sie auf `0` gesetzt (`0x03bb8`/`0x03bde`).
- `0x02e36`: `16 ∉ [−116, −90]` → keine Zweihand-Reservierung (`0x02e48 → L_02f0c`).
- **Save `10` (`0x4c38`) und Save `12` (`0x4c3a`) bleiben in allen Handfeld-Fällen unverändert.**

| Zielslot-Inhalt (`old`) | FRISE-Pfad | Ergebnis |
|---|---|---|
| Leer (`0`) | `0x02f0c → L_02f19 → 0x02f5a` | `T2d8e[c][slot] = 16`. `0x02f68` ruft wegen OR-Bedingung `L_03f22(16)` → `0` (`L_04016`), Rüstung `+0`. Bei allen `T4bbc == 0` (`0x02fe1`): Cursor geleert (`0x2d16 = 0`, `0x03003`–`0x0300d`). |
| Reserviert (`−125`) | `0x03012 → L_03348` | **Abbruch ohne Write:** Slot bleibt `−125`, Cursor bleibt `{id: 16}`, Gegenhand unverändert (hält die Zweihandwaffe, nicht `−125`), Rüstung unverändert. |
| Nicht-Stapel (`9`, Einhandwaffe `W1`, Schild `S ∈ [−29, −26]`) | `0x03046` false → `L_0315b` | **Tausch** (sofern alle `T4bbc == 0`, `0x03161`): `T2d8e[c][slot] = 16` (`0x0328b`), `0x2d16 = old` (`0x0330c`). Rüstung (`0x032d8`/`0x03313`, AND-Regel): `+0` für `16`, `−armour(old)` nur falls `old ∈ [−29, −26]`, sonst `−0`. |
| Zweihandwaffe `W2` (Gegenhand `−125`) | `0x02e32 L_03b98` → `L_0315b` | **Freigabe + Tausch:** `L_03b98` setzt Gegenhand `−125 → 0`; `0x0328b` setzt `T2d8e[c][slot] = 16`; `0x0330c` setzt `0x2d16 = W2`. Rüstung `±0`. |
| Stapel (`old ∈ [−59, −49]`, Zähler `q`) | `0x0301f`/`0x03035` false → `L_0315b` | **Stapeltausch:** `0x03212` kopiert `T4bd4[c][old+59]` (`q`) nach `T4bbc[old+59]`; `0x0322c` setzt `T4bd4[c][old+59] = 0`; `0x0328b` setzt `T2d8e[c][slot] = 16`; `0x0330c` setzt `0x2d16 = old` (mit Menge `q`). Rüstung `±0`. |
| Code `16` selbst (`old == 16`) | `0x03046` true, `0x03053` false (`16 ∉ [−59, −51]`) → `L_0315b` | Tausch `16` gegen `16` (effektiv No-Op: Slot bleibt `16`, Cursor bleibt `16`, Save `10`/`12` unverändert). |

### 1.2 Rucksack (Slots `0..8`)
- **Weg A — Porträtablage (`L_03bef`, `0x03bef`–`0x03cce`, Handpanel geschlossen):**
  - `0x03bf4`: `16` ist kein Stapel → `L_03c3f`.
  - Schleife `0x03c45`–`0x03c98` sucht den ersten freien Slot `s ∈ [0..8]` (`T2d8e[c][s] == 0`).
  - Frei gefunden: `0x03c58` schreibt `T2d8e[c][s] = 16`, `0x03c67 L_03580` (No-Op), `0x03c9b` leert Cursor (`0x2d16 = 0`) bei `T4bbc == 0`.
  - Alle `0..8` belegt: `0x03c9a cret` — kein Write, Cursor bleibt `{id: 16}`.
  - Kein `L_03b98`, keine Rüstungsänderung, Save `10`/`12` unverändert.
- **Weg B — Direktklick auf Rucksackslot `s ∈ [0..8]` im Charakterblatt (`0x026c3 → L_02c0f → L_02e20`):**
  - Nutzt `L_02e20` mit `dirb(0x12) = s ∈ [0..8]`: `L_03b98` und alle Rüstungszweige (`0x02f68`, `0x032d8`, `0x03313`) sind No-Ops.
  - Leer (`0`): `T2d8e[c][s] = 16`, Cursor `null`.
  - Belegt (Nicht-Stapel oder Stapel): regulärer Tausch über `L_0315b` wie oben (bei Stapel wandert Zähler `q` nach `T4bbc` und `T4bd4 = 0`), Save `10`/`12` unverändert.

### 1.3 Boden / Welt-Drop (SOURIS.IO `78df7c73f880`, `0x007b0`–`0x00a1b`)
FRISE hat **keinen** Cursor-Boden-Drop (`0x058fb` ist Gegner-Loot beim Tod). Der Boden-Drop läuft in `SOURIS.IO`:
- `0x007b0`: gilt für alle `0x2d16 > 0` (also auch `16`) bei `0x4aa0 == 0`.
- **Sonderpfad bei Klick auf eine Figur im Sichtfeld (`0x007c6`–`0x00868`):**
  - Nur wenn `0x2d16 == 16`, `ctstform(1, 0) ≠ −1` und `cmatent == 1`: prüft Rasse `T3d2e` (`0x007f7`).
    - Rasse `41` (`0x00810`): falls `0x4c38 == 2100 && 0x4c3a == 1000` → setzt `0x4c38 = 0`, `0x4c3a = 0` und sendet Signal `34`.
    - Rasse `25` (`0x0083f`): falls `0x4c38 == 11 && 0x4c3a == 10` → setzt `0x4c38 = 0`, `0x4c3a = 0` und sendet Signal `34`.
  - Danach stets `0x00868 → 0x00a1b`: **kein Boden-Drop, `{id: 16}` bleibt am Cursor.**
- **Normaler Boden-Drop (kein Figur-Treffer, kein blockierendes Form `512` bei `0x008cf`):**
  - Zielzelle: auf `map == 1` (`0x008e3`) die Frontzelle `(row + dr, col + dc)` nach Blickrichtung `0x2ab6` (`1 → col−1`, `2 → row+1`, `3 → col+1`, `4 → row−1`, `0x008f0`–`0x00954`); auf `map ≠ 1` die aktuelle Zelle `(row, col)` (`0x009c2`; `0x00958` gilt nur für `17..22`).
  - Writes (`0x009ce`–`0x009f0`): Save `752` (`T2c4e[16]`) = `map`, Save `352` (`T2aba[16]`) = `targetRow`, Save `552` (`T2b84[16]`) = `targetCol`, Save `8055` (`T50c8[16]`) = `facing`.
  - `0x009fc`–`0x00a1a`: Cursor gelöscht (`0x2d16 = 0`, `ckill 0x2fc0`, `cmouson`).
  - **Save `10` (`0x4c38`) und Save `12` (`0x4c3a`) bleiben beim Boden-Drop unverändert.**

### 1.4 Verwerfen über `FRISE 0x03a31` (`L_03a01`) und weitere Stellen
- **Auslöser von `L_03a01` (`0x03a01`–`0x03a6b`):** einziger Aufrufer `0x02afb` (Charakterblatt-Aktionsleiste, `y > 98`, `231 < x < 256`, Verwerfen-Feld) bei `0x2d16 ≠ 0`, nach Loslassen (`L_06985`).
- **Zweistufiges Verhalten für Code `16` (`known`):**
  1. **Akkumulatoren belegt (`0x4c38 != 0 || 0x4c3a != 0`, `0x03a31`):** `0x03a50` setzt `0x4c38 = 0` (Save `10` = `0`), `0x03a56` setzt `0x4c3a = 0` (Save `12` = `0`), **`0x03a5c` springt nach `L_03a6b` ohne Cursor-Clear** → `{id: 16}` bleibt am Cursor!
  2. **Akkumulatoren leer (`0x4c38 == 0 && 0x4c3a == 0`, `0x03a4c → L_03a60`):** `0x03a60` setzt `0x2d16 = 0`, `0x03a66` löscht `0x2fc0`, `0x03a6a cmouson` → Code `16` wird endgültig verworfen.
- **Weitere Stellen in FRISE (nur zur Abgrenzung, `known`):**
  - **Benutzen (`0x02ab5 → L_03ccf → 0x03ce9 → L_03e06`–`0x03f1d`):** Wertet feste `(0x4c38, 0x4c3a)`-Kombinationen auf Figur `dirb(0x14)` aus (z. B. `0x2eee`, `0x2ef6`, `0x2e62`, `0x2e26`, `0x4c7e`, `0x2e92`) und nullt danach `0x4c38 = 0`, `0x4c3a = 0` (`0x03f11`/`0x03f17`), **lässt `{id: 16}` aber am Cursor**.
  - **Entnahme (`L_02c0f`, `0x02c0f`–`0x02e1b`):** kein Sonderpfad für `16`; `L_03b98` greift bei Hand `9`/`10`, Rüstung `−0`, Save `10`/`12` unverändert.
  - **Ausrüstungsslots `11..14` (`0x026cf`–`0x02a66`):** `16` passt in keinen Bereich → `cret` ohne Änderung.

---

## 2. Abgleich gegen Kit `f2a77b9` (Abweichungen und Lücken, `known`)

| Bereich | Kit `f2a77b9` (Datei:Zeile) | FRISE / SOURIS | Lücke / Abweichung |
|---|---|---|---|
| Code-Zulassung | `original-inventory-runtime.ts:6–7`: `transferableOriginalInventoryCode(16) === false` | `16` ist in `L_02c0f`, `L_02e20`, `L_03bef` frei übertragbar | **Blockiert alle Folgeaktionen für `{id: 16}`:** Nach einem D1-Tausch wäre `{id: 16}` im UI am Cursor gefangen (Soft-Lock). |
| Handfeld-Ablage | `original-hand-runtime.ts:18` (`!transferableOriginalInventoryCode(16) → null`), `playtest.tsx:1305` (Buttons deaktiviert) | `FRISE L_02e20` erlaubt Ablage/Tausch von `16` auf Hand `9`/`10` (außer Ziel `−125`) | **Fehlt:** `{id: 16}` lässt sich nicht auf ein Handfeld zurücklegen oder tauschen. |
| Porträt-/Rucksack-Ablage | `original-inventory-runtime.ts:14` (`originalPortraitItemDestination(16, …) === null`), `:44` (`placeOriginalInventoryItem` → `null`), `playtest.tsx:988` | `FRISE L_03bef` legt `16` in den ersten freien Rucksackslot `0..8` | **Fehlt:** `{id: 16}` lässt sich nicht per Porträt in den Rucksack ablegen. |
| Entnahme von `16` | `original-inventory-runtime.ts:25` (`takeOriginalInventoryItem` → `null`), `playtest.tsx:1303` (Button ausgeblendet) | `FRISE L_02c0f` entnimmt `16` aus `0..10` | **Fehlt:** Ein abgelegtes `16` ließe sich ohne Freigabe nicht erneut aufnehmen. |
| Boden-Drop | `original-ground-runtime.ts:40` (`![9, 10].includes(id) → null`; `:22` rendert nur `[9, 10]`) | `SOURIS 0x009ce`–`0x009f0` schreibt `352/552/752/8055` für `16` ohne Save-10/12-Änderung | **Lücke (bewusster Slice-Umfang):** `16` wird im Boden-Slice noch nicht gedroppt oder gerendert. |
| Verwerfen (`0x03a31`) | Im Kit `f2a77b9` nicht vorhanden | `FRISE L_03a01` (`0x03a31`–`0x03a6b`): zweistufiges Leeren von Save `10`/`12`, danach Verwerfen | **Fehlt** (als eigene Runtime-Funktion modellierbar, falls gewünscht). |

---

## 3. Synthetische Testfälle für Codex (`known`)

Startbasis: Figur `c` aktiv, `hp > 0`, `Save 10 (0x4c38) = 123`, `Save 12 (0x4c3a) = 456`, `Rüstung (1336+c) = 20`, alle Stapelzähler `0` (sofern nicht anders angegeben), Weltfelder `352/552/752/8055 = 0`. Start-Cursor in allen Fällen `{id: 16}`.

| Fall | Startzustand | Erwarteter Endzustand (FRISE / SOURIS) |
|---|---|---|
| **C1: Hand leer** | `slot[9] = 0, slot[10] = 0` | Cursor `null`; `slot[9] = 16, slot[10] = 0`; Save `10 = 123`, Save `12 = 456`; Rüstung `20`; Stapelzähler `0`. |
| **C2a: Hand Nicht-Stapel (Code `9`)** | `slot[9] = 9, slot[10] = 0` | Cursor `{id: 9}`; `slot[9] = 16, slot[10] = 0`; Save `10 = 123`, Save `12 = 456`; Rüstung `20`; Stapelzähler `0`. |
| **C2b: Hand Schild `S ∈ [−29, −26]`** | `slot[9] = S, slot[10] = 0` | Cursor `{id: S}`; `slot[9] = 16, slot[10] = 0`; Save `10 = 123`, Save `12 = 456`; Rüstung `(20 - armour(S)) & 255`; Stapelzähler `0`. |
| **C3: Hand Zweihandwaffe `W2` mit `−125`** | `slot[9] = W2, slot[10] = −125` (analog gespiegelt) | Cursor `{id: W2}`; `slot[9] = 16`, **`slot[10] = 0`** (`L_03b98`); Save `10 = 123`, Save `12 = 456`; Rüstung `20`; Stapelzähler `0`. |
| **C4: Hand reserviert (`−125`)** | `slot[9] = W2, slot[10] = −125`, Klick auf `slot[10]` | **Abbruch (`0x03012 → L_03348`):** Cursor bleibt `{id: 16}`; `slot[9] = W2, slot[10] = −125`; Save `10/12`, Rüstung, Stapelzähler unverändert. |
| **C5: Hand Stapel (`−50`, Zähler `6`)** | `slot[9] = −50`, Zähler`[−50] = 6`, `slot[10] = 0` | Cursor `{id: −50, quantity: 6}`; `slot[9] = 16, slot[10] = 0`; Zähler`[−50] = 0`; Save `10 = 123`, Save `12 = 456`; Rüstung `20`. |
| **C6a: Rucksack (Porträt, frei)** | `slot[0] = 9, slot[1] = 0` | Cursor `null`; `slot[1] = 16` (`L_03bef`); Save `10 = 123`, Save `12 = 456`; Rüstung `20`; Stapelzähler `0`. |
| **C6b: Rucksack (Porträt, voll)** | `slot[0..8]` alle `≠ 0` | **Abbruch (`0x03c9a`):** Cursor bleibt `{id: 16}`; alle Slots, Save `10/12`, Rüstung, Stapelzähler unverändert. |
| **C6c: Rucksack Direktklick (belegt mit `9`, nur Charakterblatt)** | `slot[2] = 9` | Cursor `{id: 9}`; `slot[2] = 16`; Save `10 = 123`, Save `12 = 456`; Rüstung `20`; Stapelzähler `0`. |
| **C7: Boden-Drop (`map = 1`)** | `view = {map: 1, row: 10, col: 20, facing: 2}` (Frontzelle `(11, 20)`), kein Actor-Treffer | Cursor `null`; Save `352 = 11`, Save `552 = 20`, Save `752 = 1`, Save `8055 = 2`; **Save `10 = 123`, Save `12 = 456` unverändert**; Inventar/Rüstung/Stapelzähler unverändert. |
| **C8a: Verwerfen (`0x03a31`), Akkumulatoren `≠ 0`** | `Save 10 = 123, Save 12 = 456` (oder nur eines `≠ 0`) | **Stufe 1 (`0x03a50`–`0x03a5c`):** **Cursor bleibt `{id: 16}`**; Save `10 = 0`, Save `12 = 0`; Inventar/Rüstung/Stapelzähler/Welt unverändert. |
| **C8b: Verwerfen (`0x03a31`), Akkumulatoren `= 0`** | `Save 10 = 0, Save 12 = 0` | **Stufe 2 (`0x03a60`–`0x03a6a`):** **Cursor `null`** (Code `16` verworfen); Save `10 = 0`, Save `12 = 0`; übriger Zustand unverändert. |

---

## 4. Umsetzungsempfehlung für Codex (nur statisch)

1. **`src/lib/ishar/original-inventory-runtime.ts` (Z. 6):**
   - `code === 16` in `simpleOriginalInventoryCode` aufnehmen (damit `transferableOriginalInventoryCode(16) === true`).
   - **Geprüfte Nebenwirkungen:**
     - `originalItemArmour(16)` liefert `0` (korrekt zu `L_03f22` / `L_04016`).
     - `originalWeaponCode(16)` ist `false`, `originalStackCode(16)` ist `false`, `originalProvenEquipmentCode(16)` ist `false` (Ausrüstungsslot 12 lehnt `16` weiter ab).
     - `takeOriginalInventoryItem`, `placeOriginalInventoryItem` (Rucksack + Hand), `originalPortraitItemDestination` und `original-hand-runtime.ts` (`Z. 18, 32`) funktionieren für `{id: 16}` sofort nach FRISE — inkl. C1–C6b (nach dem D1-Fix `old === 16 && incomingStack` in `original-hand-runtime.ts:22`).
     - **Einziger Zusatzguard nötig:** In `original-hand-runtime.ts` für `old === -125` und `!incomingStack` sicherstellen, dass `placeOriginalInventoryItem` `old === -125` ablehnt (ist in `original-inventory-runtime.ts:47` bereits der Fall: `transferableOriginalInventoryCode(-125) === false` → `null`, passt zu C4).
2. **`src/lib/ishar/original-ground-runtime.ts` (optional, falls Boden-Drop für `16` in den Slice soll):**
   - `dropOriginalGround` (Z. 40) auf `16` erweitern schreibt genau Save `352/552/752/8055` ohne Save `10/12` zu berühren (C7).
   - **Hinweis:** Ohne Erweiterung von `originalGroundSprites` (Z. 22) und den zugehörigen Sprite-/Hitbox-Daten wäre ein auf dem Boden abgelegtes `16` im aktuellen Slice nicht wieder aufhebbar; `dropOriginalGround` für `16` daher erst freischalten, wenn Anzeige/Aufheben (oder Test-only-Helper) mitgeführt werden.
3. **Verwerfen `FRISE 0x03a31` (optional als eigene reine Runtime-Funktion):**
   - `discardOriginalCursorItem` für `id === 16`: falls `getInt16(10) !== 0 || getInt16(12) !== 0`, setze Save `10 = 0`, Save `12 = 0` und behalte `{id: 16}` am Cursor (C8a); sonst leere Cursor zu `null` (C8b).

## Offene Punkte
- **Boden-Sprite/Hitbox für Code `16` (`unknown`):** Die Pixel-Hitbox für das Wiederaufheben von Code `16` vom Boden wurde hier nicht vermessen (`originalGroundPickupBounds` deckt bisher nur `9` und `10`).
- **Actor-Sonderpfad `SOURIS 0x007c6` (`known` im Code, nicht im Slice):** Das Anwenden von Code `16` auf NPCs der Rassen `25`/`41` im Viewport liegt außerhalb des aktuellen Inventar-/Hand-Slices.
- **Benutzen `L_03ccf`/`L_03e06` (`known` im Code, nicht im Slice):** Die Alchemie-/Trank-Auswertung über das Benutzen-Feld gehört nicht zum Cursor-Ablagepfad.

Keine Original-SAV-Werte, Originalbytes, Dumps, Namen, Box- oder Backup-Pfade in diesem Bericht.
