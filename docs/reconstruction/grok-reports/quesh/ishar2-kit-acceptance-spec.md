# Ishar 2 – Kit-Abnahme-Testspezifikation (Top 10: `DEV-N01`–`DEV-N10` + N147: `DEV-N16`, `DEV-N17`)

**Zweck:** Schmale, direkt in Kit-Tests übersetzbare Abnahme-Testspezifikation für Codex zu den Top-10-Abweichungen **`DEV-N01`–`DEV-N10`** aus `ishar2-kit-deviation-register.md` (N144), geprüft gegen `origin/workbench/playable-slice` Commit **`d4fa015`** (ausschließlich lesend per `git show`).

**Regeln & Abnahmegrenzen (`known`):**
- **Keine native Kit-Abnahme:** Alle Kit-Stellen stammen aus statischer Quelltext-Prüfung auf `d4fa015`; es wurden kein Kit-Testrunner, kein Browser und kein Emulator gestartet.
- **Keine Doppelarbeit zu N132–N139:** Bereits in den Testverträgen `objet-pickup-test-contract.md` (N132), `world-trigger-test-contract.md` (N133), `drop-equip-test-contract.md` (N134), `use-alchemy-test-contract.md` (N135) und `remaining-gaps-test-contract.md` (N139) ausformulierte Testfälle werden nur referenziert und hier um kompakte kanonische Pseudo-Fixtures sowie die neuen nativen Nachträge (N137, N141, N143, **N147**) ergänzt.
- **`DEV-N04` (`D11`) bleibt bewusste Abweichung (Überschreiben wie im Original):** Im Pseudo-Fixture explizit markiert (`policy: "conscious-deviation-original-overwrite"`).
- **Hygiene:** Jede Aussage trägt `known`/`suspected`/`unknown`; Hash-Präfixe ≤ 12 Zeichen; Preise/Gold ausschließlich symbolisch (`P_ware`, `G_start`, `G_rest`); keine Namen, keine Story-Texte, keine Originalwerte, keine internen Pfade, keine echten Fixture- oder Produktdateien.

---

## 1. Kurzübersicht (`DEV-N01`–`DEV-N10`)

| ID | Kern | Referenzierter Vertrag (N132–N139) / Neuer Nachtrag | Kit-Verhalten (`d4fa015`, `git show`) | Abnahmekriterium (Kurzform) | Status |
|---|---|---|---|---|---|
| **`DEV-N01`** | Boden-Pickup `1..110` + `OBJET.IO`-Konvertierung (`61..80`, `25 -> -57`) | Ref: `objet-pickup-test-contract.md` (N132, `P1–P26`); Nachtrag: N141 (`469092a`, `SW-OBJ1–19`, Hoth) | `src/lib/ishar/original-ground-runtime.ts:10-12,19,22,29,32`, `src/routes/playtest.tsx:1031-1032` — nur `[9,10]` auf `map === 1`, keine Konvertierung | Alle `1..110` auf beliebiger Map abhebbar; `336/536/736+id -> 0`, `8039+id` unverändert; `61..80` & `25 -> -57` konvertiert | `known` |
| **`DEV-N02`** | Boden-Drop `1..110` (inkl. Code `16`), Frontzelle (`map == 1`) vs. aktuelle Zelle (`map != 1`) | Ref: `drop-equip-test-contract.md` (N134, `D1–D10`); Nachtrag: N143 (`D10`, Alderaan) | `src/lib/ishar/original-ground-runtime.ts:39-49` (Z. 40 `![9,10]`, `map !== 1`), `src/routes/playtest.tsx:957,1310` — liefert `null` | Drop für `1..110` inkl. `16` klappt auf `map == 1` (`front`) und `map != 1` (`current`); `Save 10..13` bei `16` unverändert | `known` |
| **`DEV-N03`** | Stapel-Rest `quantity == 0` nach `-125`-Klick → Porträt-Drop auf `c1` | **Neu (kein N132–N139-Fall):** N141 (`469092a`, `SW-OBJ10`, Hoth) | `src/lib/ishar/original-hand-runtime.ts:68` liefert `{ id, quantity: 0 }`; `original-stack-runtime.ts:22` & `original-hand-runtime.ts:22` blocken `quantity < 1` | Drop von `{ id: -49, quantity: 0 }` auf lebenden `c1` setzt `c1 s0 = -49`, `Stack[c1] += 0`, Cursor leer | `known` |
| **`DEV-N04`** | Boden-Drop auf belegten Slot überschreibt still an Index `id` (**bewusste Abweichung: Überschreiben wie im Original**) | Ref: `drop-equip-test-contract.md` (N134, `D11`); Nachtrag: N143 (`D11`, Alderaan) | `src/lib/ishar/original-ground-runtime.ts:42-43` — Fail-Closed-Guard liefert bewusst `null` bei `336/536/736+id !== 0` | Belegter Slot `id` wird direkt mit Zielzelle/`map`/`facing` überschrieben, Cursor leer (`0`); kein `null`-Abbruch | `known` (**bewusste Abweichung**) |
| **`DEV-N05`** | Item-Benutzen (`FRISE L_03ccf`: `-57/-51/-50/16`) & Alchemie-Auswertung / Verwerfen | Ref: `use-alchemy-test-contract.md` (N135, `C1–C12`, `A1–A12`); Quelle: N67, N75–N78, N93–N94 (Hoth) + **N147 (`4ef0ce8`, `C13-B`, `A13-B`, `A8-neg`, Alderaan)** | Kein Benutzen-Modul in `src/lib/ishar/`; `src/routes/playtest.tsx:1318-1339` ohne Benutzen-Trigger | `-57/-51/-50/16` wirken bei `HP > 0 && class != -1`; `Save 10..13` ausgewertet/verworfen, Status-Icon in `Save 7579+10c+j` | `known` |
| **`DEV-N06`** | Ausrüstungsslots `11/13/14`, Wrap `mod 256` (`E15`), `-31`, `-49`-Tausch, Entnahme bei `HP == 0` (`E16`) | Ref: `drop-equip-test-contract.md` (N134, `E1–E14`); Nachtrag: N143 (`E15`, `E16`, Alderaan) | `src/lib/ishar/original-equipment-runtime.ts:3-4,11,19` nur `slot === 12`; `original-inventory-runtime.ts:6` ohne `-31`; `playtest.tsx:1300,1326` blendet `11/13/14` aus | Slots `11/13/14` aktiv; Rüstung `mod 256` (`& 255`) ohne Clamp; `-31` zugelassen; Entnahme aus `11..14` auch bei `HP == 0` | `known` |
| **`DEV-N07`** | `MARCHAND.IO` Waffenkauf `< -89` (`-116..-90`) | Ref: `remaining-gaps-test-contract.md` (N139, `H2`); Quelle: N70 (`SW-S2`, Hoth) | `src/lib/ishar/original-commerce.ts:24` — wirft Exception bei `purchase.objectCode < -89` | Kauf von `-116..-90` (z. B. `-114`) bucht `P_ware` ab und platziert Code ins Inventar; `-125` und `>= 0` weiter abgelehnt | `known` |
| **`DEV-N08`** | Türformen T1/T2/T3 (`useOnDoorForm`, `Save 7389/7410/7411`, `Save 80..81`) | Ref: `world-trigger-test-contract.md` (N133, `W1–W7`); Quelle: N131 (`048cf6c`, Alderaan) | `src/lib/ishar/door-mechanics.ts:92-103` implementiert, aber in `src/routes/playtest.tsx:38` unverdrahtet (0 Save-Writes) | T1/T2/T3 setzen `Save 7389/7410/7411 = 1` ohne Item-Verbrauch; T3 prüft `Save 80..81 == 1` lesend | `known` |
| **`DEV-N09`** | Nischen-Drop/-Pickup (`17..22`, `map == 5`, `Save 7431 + |B| - 10`) | Ref: `world-trigger-test-contract.md` (N133, `W20–W22`); Quelle: N113 (`958e93c`, `WIU1B/1BP/2`, Alderaan) | `src/lib/ishar/door-mechanics.ts:63-73` vorhanden, aber in `original-ground-runtime.ts:19,22,40,52` & `playtest.tsx:38` unverdrahtet | Drop/Pickup von `17..22` auf `map == 5` (`A ∈ {78,79}, B ∈ -59..-11`) toggelt `Save 7431 + |B| - 10` und Bodenbytes | `known` |
| **`DEV-N10`** | Zell-Trigger T5 (`B == 71, -19` inkl. Verbrauch ohne Szene `35`) & T6 (`B == 89, -20` → `mat 159 -> Save 895 = 0, Cursor = -21`) | Ref: `world-trigger-test-contract.md` (N133, `W12–W16`); Nachtrag: N137 (`2873088`, `world-trigger-followup-native.md`, Alderaan) | Im gesamten `src/lib/ishar/` (u. a. `door-mechanics.ts:1-178`) nicht vorhanden | T5 verbraucht `-19` auch ohne Szene `35` (mit Szene `35` zusätzlich `Save 7442/7392 = 1`); T6 spawnt `mat 159`, Klick → `Save 895 = 0`, Cursor `-21` | `known` |

---

## 2. Pseudo-Fixtures für Codex (`DEV-N01`–`DEV-N10`)

Die folgenden TS/JSON-artigen Blöcke definieren pro Abweichung exakt Vorbedingung (synthetische Save-Offsets), Aktion, erwartete Original-Writes (inkl. nativem Nachtrag), heutiges Kit-Verhalten (`d4fa015`) und Abnahmegrenzen. Alle Save-Offsets sind dezimal; bei BE16-Feldern umfasst `offset` 2 Bytes (`n..n+1`).

```ts
// Gemeinsames Schema (nur Spezifikation, keine echte Projektdatei)
type AcceptanceCase = {
  id: string;
  devId: `DEV-N${string}`;
  status: "known" | "suspected" | "unknown";
  policy?: "standard" | "conscious-deviation-original-overwrite";
  contractRef: string;              // Verweis auf N132..N139 oder "NEW"
  nativeSource: string;             // Nxxx + Hoth/Alderaan-Label + Hash <= 12
  kitToday_d4fa015: string;         // Datei:Zeile via git show
  preconditionSave: Record<string, number | string>;
  action: string;
  expectedOriginalWrites: Record<string, number | string>;
  acceptanceBounds: string[];
};
```

### `DEV-N01` — Boden-Pickup `1..110` & `OBJET.IO`-Konvertierung (`known`)
*Vollständige Fallmatrix `P1–P26` nur referenziert: `objet-pickup-test-contract.md` (N132). Nachfolgend kanonischer Smoke-Fall (`25 -> -57`) + Verweis auf `61..80`.*

```json
{
  "id": "ACC-N01-PICKUP-CONV",
  "devId": "DEV-N01",
  "status": "known",
  "contractRef": "objet-pickup-test-contract.md (N132: P1..P26)",
  "nativeSource": "N127 (945f1ec, Hoth), N141 (469092a, SW-OBJ1..19, Hoth), N100 (SW-GND5..7, Hoth)",
  "kitToday_d4fa015": "src/lib/ishar/original-ground-runtime.ts:10-12,19,22,29,32 & src/routes/playtest.tsx:1031-1032 (nur [9,10] auf map===1, keine OBJET.IO-Konvertierung)",
  "preconditionSave": {
    "2..3 (row)": 10,
    "4..5 (col)": 10,
    "6..7 (facing)": 2,
    "8..9 (map)": 2,
    "361 (336+25, WorldRow[25])": 11,
    "561 (536+25, WorldCol[25])": 10,
    "761 (736+25, WorldMap[25])": 2,
    "8064 (8039+25, WorldDir[25])": 3
  },
  "action": "pickOriginalGround(save, view(map=2, row=10, col=10, facing=2), id=25)",
  "expectedOriginalWrites": {
    "361 (WorldRow[25])": 0,
    "561 (WorldCol[25])": 0,
    "761 (WorldMap[25])": 0,
    "8064 (WorldDir[25])": "unchanged (3)",
    "cursor.id": -57,
    "cursor.quantity": "unchanged/1 (stackable)"
  },
  "acceptanceBounds": [
    "Ergebnis != null fuer id in 1..110 unabhaengig von map === 1.",
    "Exakt 3 Bodenbytes (336+id, 536+id, 736+id) auf 0; 8039+id unveraendert.",
    "Konvertierung gemaess P1..P26: 25 -> -57, 35..60 -> -10, 61..80 deterministisch ueber RNG-Inject (oprnd(2) -> -90/-49, Menge oprnd(10)+8)."
  ]
}
```

### `DEV-N02` — Boden-Drop `1..110` inkl. Code `16` (`map == 1` vs. `map != 1`) (`known`)
*Vollständige Fallmatrix `D1–D10` nur referenziert: `drop-equip-test-contract.md` (N134). Nachfolgend kanonischer Delta-Fall `D10` aus N143.*

```json
{
  "id": "ACC-N02-DROP-CODE16-NONMAP1",
  "devId": "DEV-N02",
  "status": "known",
  "contractRef": "drop-equip-test-contract.md (N134: D1..D10)",
  "nativeSource": "N100 (SW-GND1..7, Hoth), N113 (958e93c, WIU1B, Alderaan), N143 (D10, Alderaan: drop-equip-native-probes.md)",
  "kitToday_d4fa015": "src/lib/ishar/original-ground-runtime.ts:39-49 (Z.40 ![9,10] || view.map!==1) & src/routes/playtest.tsx:957,1310 -> liefert null",
  "preconditionSave": {
    "2..3 (row)": 12,
    "4..5 (col)": 14,
    "6..7 (facing)": 3,
    "8..9 (map)": 2,
    "10..11 (alchemyA)": 100,
    "12..13 (alchemyB)": 200,
    "352 (336+16)": 0,
    "552 (536+16)": 0,
    "752 (736+16)": 0,
    "held.id": 16
  },
  "action": "dropOriginalGround(save, view(map=2, row=12, col=14, facing=3), id=16)",
  "expectedOriginalWrites": {
    "352 (WorldRow[16])": 12,
    "552 (WorldCol[16])": 14,
    "752 (WorldMap[16])": 2,
    "8055 (8039+16, WorldDir[16])": 3,
    "10..13 (alchemyA/B)": "unchanged (100, 200)",
    "cursor": 0
  },
  "acceptanceBounds": [
    "map === 1 schreibt Frontzelle (row+dr, col+dc); map !== 1 schreibt aktuelle Zelle (row, col).",
    "Alle positiven Codes 1..110 inkl. 16 werden akzeptiert (kein Whitelist-Abbruch auf [9,10]).",
    "Save 10..13 bleibt bei Code 16 bitidentisch unveraendert."
  ]
}
```

### `DEV-N03` — Stapel-Rest `quantity == 0` nach `-125`-Klick → Porträt-Drop auf `c1` (`known`)
*Kein bestehender Fall in N132–N139 — vollständig neu aus N141 (`SW-OBJ10`, Hoth).*

```json
{
  "id": "ACC-N03-ZERO-QTY-STACK-DROP",
  "devId": "DEV-N03",
  "status": "known",
  "contractRef": "NEW (nicht in N132..N139)",
  "nativeSource": "N141 (469092a, SW-OBJ10, objet-pickup-native-2.md, Hoth)",
  "kitToday_d4fa015": "src/lib/ishar/original-hand-runtime.ts:68 liefert { id: -49, quantity: 0 }, aber original-stack-runtime.ts:22 & original-hand-runtime.ts:22 lehnen quantity < 1 mit null ab",
  "preconditionSave": {
    "c1.present": 1,
    "c1.hp (1268..1269)": 10,
    "c1.bp[0] (1066..1067)": 0,
    "c1.stackCounter (T4bbc[c1, -49])": 0,
    "held": "{ id: -49, quantity: 0 }"
  },
  "action": "receiveOriginalStackItem(save, { id: -49, quantity: 0 }, carrier=1) / placeOriginalHandItem(..., slot=0)",
  "expectedOriginalWrites": {
    "1066..1067 (c1.bp[0])": -49,
    "T4bbc[c1, -49]": 0,
    "cursor": 0
  },
  "acceptanceBounds": [
    "Ergebnis != null fuer genau quantity === 0 bei gueltigem Stapelcode (insb. -49 nach -125-Klick).",
    "c1.bp[0] erhaelt -49; Stapelzaehler wird um +0 erhoeht (bleibt 0); Cursor wird geleert.",
    "Negative Mengen (< 0) oder Mengen > limit(id) bleiben weiterhin abgelehnt (null)."
  ]
}
```

### `DEV-N04` — Boden-Drop auf belegten Slot (`D11` — **bewusste Abweichung: Überschreiben wie im Original**) (`known`)
*Vollständiger Vertrag nur referenziert: `drop-equip-test-contract.md` (N134, `D11`) + N143 (`D11`, Alderaan).*

```json
{
  "id": "ACC-N04-DROP-OVERWRITE-D11",
  "devId": "DEV-N04",
  "status": "known",
  "policy": "conscious-deviation-original-overwrite",
  "contractRef": "drop-equip-test-contract.md (N134: D11)",
  "nativeSource": "N143 (D11, DEPB -> DEPBA, drop-equip-native-probes.md, Alderaan)",
  "kitToday_d4fa015": "src/lib/ishar/original-ground-runtime.ts:42-43 bricht bei bytes[336+id]!==0 || bytes[536+id]!==0 || bytes[736+id]!==0 bewusst mit null ab",
  "preconditionSave": {
    "2..3 (row)": 15,
    "4..5 (col)": 16,
    "6..7 (facing)": 1,
    "8..9 (map)": 1,
    "345 (336+9, vorbelegt)": 5,
    "545 (536+9, vorbelegt)": 6,
    "745 (736+9, vorbelegt)": 1,
    "8048 (8039+9, vorbelegt)": 4,
    "held.id": 9
  },
  "action": "dropOriginalGround(save, view(map=1, row=15, col=16, facing=1), id=9)",
  "expectedOriginalWrites": {
    "345 (WorldRow[9])": 15,
    "545 (WorldCol[9])": 15,
    "745 (WorldMap[9])": 1,
    "8048 (WorldDir[9])": 1,
    "cursor": 0
  },
  "acceptanceBounds": [
    "BEWUSSTE ABWEICHUNG (Entscheidung: Originaltreue -> Ueberschreiben wie im Original).",
    "Fail-Closed-Guard in original-ground-runtime.ts:42-43 wird entfernt; Drop liefert gueltiges Save statt null.",
    "Die 4 Bytes an Index id werden direkt mit neuer Zielzelle, map und facing ueberschrieben (keine Freiliste, kein Duplikat)."
  ]
}
```

### `DEV-N05` — Item-Benutzen (`FRISE L_03ccf`: `-57/-51/-50/16`) & Alchemie-Auswertung (`known`)
*Vollständige Fallmatrix `C1–C12`, `A1–A12` nur referenziert: `use-alchemy-test-contract.md` (N135).*

```json
{
  "id": "ACC-N05-USE-ALCHEMY-SMOKE",
  "devId": "DEV-N05",
  "status": "known",
  "contractRef": "use-alchemy-test-contract.md (N135: C1..C12, A1..A12)",
  "nativeSource": "N67, N75, N76, N78, N93, N94 (Hoth)",
  "kitToday_d4fa015": "Kein Benutzen-Modul in src/lib/ishar/; src/routes/playtest.tsx:1318-1339 ohne Benutzen-Trigger; original-hand-runtime.ts:26-37 nur Zutaten-Zugabe",
  "preconditionSave": {
    "c0.class (1000)": 1,
    "c0.hp (1266..1267)": 10,
    "c0.bp[0] (1036..1037)": 16,
    "10..11 (alchemyA)": 1000,
    "12..13 (alchemyB)": 1000,
    "7579..7588 (c0 status icons)": "all 0"
  },
  "action": "useOriginalItem(save, carrier=0, slot=0) // analog fuer -57, -51, -50 und 2-stufiges Verwerfen",
  "expectedOriginalWrites": {
    "10..11 (alchemyA)": 0,
    "12..13 (alchemyB)": 0,
    "1036..1037 (c0.bp[0])": "16 (Flasche bleibt erhalten)",
    "7579+j (c0 status icon)": "non-zero gemaess A1..A12 (bei gueltiger Mischung)",
    "gate_dead_or_absent": "0 Writes bei HP <= 0 oder class == -1"
  },
  "acceptanceBounds": [
    "Alle 4 Benutzungscodes (-57, -51, -50, 16) decken C1..C12 und A1..A12 aus use-alchemy-test-contract.md ab.",
    "Gate HP > 0 && class != -1 blockiert 0-Write-sauber bei Toten/Leerslots.",
    "Zweistufiges Code-16-Verwerfen setzt Save 10..13 auf 0 bei Erhalt der Flasche."
  ]
}
```


**Delta-Eintrag zu `DEV-N05` — N147 (`4ef0ce8`, Alderaan `use-gold-native-probes.md`, `known`):**
`C13-B`, `A13-B` und `A8-neg` sind nun nativ belegt (`known`); **keiner der drei Befunde weicht von der bisherigen statischen Erwartung ab** (volle Deckung mit `FRISE.IO 27117c124caf`):
- **`C13-B` (`-51` bei 10 vollen Status-Slots `Save 7579..7588 != 0`):** `Save 1266+2c = q * 10`, **0 Status-Slot-Writes** (`Save 7579..7588` unverändert, kein Überlauf in `Save 7589`), Cursor `0` (`known`).
- **`A13-B` (Code `16` auf Benutzen-Icon bei `HP == 0`):** **0 Effekt-Writes**, `Save 10..13` unverändert, **Cursor bleibt `16`** (`known`).
- **`A8-neg` (Code `16` mit negativem `a < 0, b != 0`, z. B. `Save 10..13 = (-1, 2)`):** Fallback `L_03ec9 -> L_03efa` schreibt `Save 1266+2c = 5`, `Save 7579 = 99`, `Save 10..13 -> (0, 0)`, **Cursor bleibt `16`** (`known`).

### `DEV-N06` — Ausrüstungsslots `11/13/14`, Wrap `mod 256` (`E15`) & Entnahme bei `HP == 0` (`E16`) (`known`)
*Vollständige Fallmatrix `E1–E14` nur referenziert: `drop-equip-test-contract.md` (N134). Nachfolgend Delta-Fixture für `E15`/`E16` aus N143.*

```json
{
  "id": "ACC-N06-EQUIP-11-13-14-WRAP-DEAD",
  "devId": "DEV-N06",
  "status": "known",
  "contractRef": "drop-equip-test-contract.md (N134: E1..E14)",
  "nativeSource": "N64, N66, N73 (Hoth), N143 (E15, E16, drop-equip-native-probes.md, Alderaan)",
  "kitToday_d4fa015": "src/lib/ishar/original-equipment-runtime.ts:3-4,11,19 (nur slot===12); original-inventory-runtime.ts:6 (ohne -31); playtest.tsx:1300,1326 (blendet 11/13/14 aus)",
  "preconditionSave": {
    "c0.present": 1,
    "c0.hp (1266..1267)": 0,
    "c0.slot11 (1058..1059)": -60,
    "c0.armor (1336)": 254,
    "delta_armor(-60)": "A_item (symbolisch, z.B. +5 -> (254+5) & 255 = 3 beim Anlegen; (3-5) & 255 = 254 beim Ablegen)"
  },
  "action": "1) placeOriginalEquipmentItem(save_alive, code=-60, carrier=0, slot=11) [E15]; 2) takeOriginalEquipmentItem(save_dead_hp0, carrier=0, slot=11) [E16]",
  "expectedOriginalWrites": {
    "E15_armor (1336)": "(254 + A_item) & 255 (kein Clamp bei 255)",
    "E16_slot11 (1058..1059)": 0,
    "E16_armor (1336)": "(armor_before - A_item) & 255",
    "E16_cursor": -60
  },
  "acceptanceBounds": [
    "Slots 11 (-81..-60), 13 (-49..-40 inkl. -49-Tausch) und 14 (-39..-30 inkl. -31) sind freigeschaltet.",
    "Ruestungsarithmetik auf Slot 11 nutzt exakt 8-Bit-Wrap (& 255) ohne Clamp (E15).",
    "Entnahme aus allen Slots 11..14 funktioniert bei person.present && hp <= 0 ohne HP>0-Gate (E16)."
  ]
}
```

### `DEV-N07` — `MARCHAND.IO` Waffenkauf `< -89` (`-116..-90`) (`known`)
*Vollständiger Vertrag nur referenziert: `remaining-gaps-test-contract.md` (N139, `H2`).*

```json
{
  "id": "ACC-N07-SHOP-WEAPON-LT-89",
  "devId": "DEV-N07",
  "status": "known",
  "contractRef": "remaining-gaps-test-contract.md (N139: H2)",
  "nativeSource": "N70 (SW-S2, Hoth)",
  "kitToday_d4fa015": "src/lib/ishar/original-commerce.ts:24 wirft Exception bei purchase.objectCode < -89",
  "preconditionSave": {
    "c0.present": 1,
    "c0.hp (1266..1267)": 10,
    "c0.gold (1006..1007 / 1026..1027)": "G_start >= P_ware",
    "c0.bp[0] (1036..1037)": 0,
    "purchase.objectCode": -114,
    "purchase.price": "P_ware"
  },
  "action": "applyOriginalShopPurchase(save, { objectCode: -114, price: P_ware }, carrier=0)",
  "expectedOriginalWrites": {
    "1036..1037 (c0.bp[0])": -114,
    "c0.gold": "G_start - P_ware (G_rest)"
  },
  "acceptanceBounds": [
    "Alle Waffencodes -116..-90 werden ohne Exception gekauft und ins Inventar uebernommen.",
    "Sentinel -125 und Codes >= 0 werden weiterhin abgelehnt.",
    "Gold-Abbuchung exakt G_start - P_ware."
  ]
}
```

### `DEV-N08` — Türformen T1/T2/T3 (`useOnDoorForm`, `Save 7389/7410/7411`) (`known`)
*Vollständige Fallmatrix `W1–W7` nur referenziert: `world-trigger-test-contract.md` (N133).*

```json
{
  "id": "ACC-N08-DOOR-FORMS-T1-T2-T3",
  "devId": "DEV-N08",
  "status": "known",
  "contractRef": "world-trigger-test-contract.md (N133: W1..W7)",
  "nativeSource": "N131 (048cf6c, door-forms-armor-wrap-native.md, Alderaan)",
  "kitToday_d4fa015": "src/lib/ishar/door-mechanics.ts:92-103 (useOnDoorForm) vorhanden, aber in src/routes/playtest.tsx:38 unverdrahtet (0 Save-Writes)",
  "preconditionSave": {
    "80..81 (T3 gate flag)": 1,
    "7389 (doorIdx 8, T1)": 0,
    "7410 (doorIdx 29, T2)": 0,
    "7411 (doorIdx 30, T3)": 0,
    "held": "-17 (fuer mat 66 / T1) | -21 (fuer mat 67 / T2) | -22 (fuer mat 68 / T3)"
  },
  "action": "Viewport-Klick mit gehaltenem Schluessel auf Tuerform mat 66 (T1), mat 67 (T2), mat 68 (T3)",
  "expectedOriginalWrites": {
    "7389 (bei T1: -17 auf mat 66)": 1,
    "7410 (bei T2: -21 auf mat 67)": 1,
    "7411 (bei T3: -22 auf mat 68 && Save 80..81 == 1)": 1,
    "80..81": "unchanged (1)",
    "held": "unchanged (kein Item-Verbrauch)"
  },
  "acceptanceBounds": [
    "T1/T2/T3 schreiben direkt in Save 7381 + doorIdx (7389, 7410, 7411).",
    "Bei T3 mit Save 80..81 == 0 erfolgt kein Write auf Save 7411 (0 Writes).",
    "Gehaltener Schluessel (-17/-21/-22) wird nicht verbraucht; Save 80..81 bleibt unveraendert."
  ]
}
```

### `DEV-N09` — Nischen-Drop/-Pickup (`17..22`, `map == 5`, `Save 7431 + |B| - 10`) (`known`)
*Vollständige Fallmatrix `W20–W22` nur referenziert: `world-trigger-test-contract.md` (N133).*

```json
{
  "id": "ACC-N09-NICHE-DROP-PICKUP",
  "devId": "DEV-N09",
  "status": "known",
  "contractRef": "world-trigger-test-contract.md (N133: W20..W22)",
  "nativeSource": "N113 (958e93c, WIU1B/WIU1BP/WIU2, Alderaan)",
  "kitToday_d4fa015": "src/lib/ishar/door-mechanics.ts:63-73 (nicheObject) vorhanden, aber in original-ground-runtime.ts:19,22,40,52 & playtest.tsx:38 unverdrahtet",
  "preconditionSave": {
    "2..3 (row)": 20,
    "4..5 (col)": 21,
    "6..7 (facing)": 2,
    "8..9 (map)": 5,
    "cell_plane_A": 78,
    "cell_plane_B": -15,
    "7436 (7431 + 15 - 10, nicheFlag)": 0,
    "353/553/753 (World[17])": "0, 0, 0",
    "held.id": 17
  },
  "action": "1) Drop id=17 in Nische (map=5, A=78, B=-15); 2) Pickup id=17 aus derselben Nische",
  "expectedOriginalWrites": {
    "after_drop_7436": 1,
    "after_drop_World[17]": "row=20, col=21, map=5 (aktuelle Zelle)",
    "after_pickup_7436": 0,
    "after_pickup_World[17]": "0, 0, 0"
  },
  "acceptanceBounds": [
    "Nischen-Codes 17..22 auf map === 5 mit A in {78,79} und B in -59..-11 schalten Save 7431 + |B| - 10 beim Drop auf 1 und beim Pickup auf 0.",
    "Drop platziert auf aktueller Zelle (r, c), nicht Frontzelle."
  ]
}
```

### `DEV-N10` — Zell-Trigger T5 (`B == 71, -19`) & T6 (`B == 89, -20` → `mat 159 -> -21`) (`known`)
*Vollständige Fallmatrix `W12–W16` nur referenziert: `world-trigger-test-contract.md` (N133) + nativer Nachtrag N137 (`2873088`, Alderaan).*

```json
{
  "id": "ACC-N10-CELL-TRIGGERS-T5-T6",
  "devId": "DEV-N10",
  "status": "known",
  "contractRef": "world-trigger-test-contract.md (N133: W12..W16)",
  "nativeSource": "N113 (958e93c, Alderaan), N137 (2873088, world-trigger-followup-native.md, Alderaan)",
  "kitToday_d4fa015": "Im gesamten src/lib/ishar/ (insb. door-mechanics.ts:1-178) nicht vorhanden",
  "preconditionSave": {
    "T5_no_scene35": "B=71, facing=4, scene!=35, held=-19, Save 7442=0, Save 7392=0",
    "T5_with_scene35": "B=71, facing=4, scene=35, held=-19, Save 7442=0, Save 7392=0",
    "T6_mat159": "B=89, facing=2, held=-20, Save 895 (WorldMap[159])=1"
  },
  "action": "1) T5-Klick mit -19 (ohne/mit scene=35); 2) T6-Klick mit -20 -> ANIMALS.IO Modus 2 spawnt mat 159 -> 1x Klick auf mat 159",
  "expectedOriginalWrites": {
    "T5_no_scene35": "cursor=0 (-19 verbraucht), Save 7442=0, Save 7392=0 (0 Flag-Writes)",
    "T5_with_scene35": "cursor=0 (-19 verbraucht), Save 7442=1, Save 7392=1",
    "T6_after_use": "cursor=0 (-20 verbraucht), mat 159 gespawnt",
    "T6_after_click_mat159": "Save 895=0, cursor=-21 (kein T4bbc-Stapel-Write)"
  },
  "acceptanceBounds": [
    "T5 verbraucht -19 auch ohne scene === 35 (bei 0 Flag-Writes); mit scene === 35 werden Save 7442 und 7392 auf 1 gesetzt.",
    "T6 verbraucht -20, spawnt mat 159 und liefert bei Klick exakt Save 895 -> 0 sowie Cursor -21."
  ]
}
```


### `DEV-N16` — Party-Gold-Transfer mit Borgen über `1000` (`T8`) (`known`)
*Neuer nativer Befund aus N147 (`4ef0ce8`, Alderaan `use-gold-native-probes.md`); Vertrag referenziert: `gold-tavern-test-contract.md` (N138, `T8`). Beträge rein synthetisch/symbolisch (`T_0`, `E_0`, `T_1`, `E_1`, `Δ_G`).*

```json
{
  "id": "ACC-N16-GOLD-BORROW-T8",
  "devId": "DEV-N16",
  "status": "known",
  "contractRef": "gold-tavern-test-contract.md (N138: T8)",
  "nativeSource": "N147 (4ef0ce8, T8, use-gold-native-probes.md, Alderaan), N104 (GLDA..GLDG, Alderaan)",
  "kitToday_d4fa015": "src/lib/ishar/original-npc-gold.ts:1-35 (debitOriginalGold/addOriginalGold als Helfer, originalNpcGoldTransfer Z.24-35 nur fuer Akteur-Gold 0x378a/0x3868) & original-gold-selection.ts:10-42; kein Party-zu-Party-Gold-Transfer auf Save 1006+2c/1026+2c",
  "preconditionSave": {
    "c0.hp (996..997)": 10,
    "c1.hp (998..999)": 10,
    "c0.goldThousands (1006..1007)": "T_0 (T_0 > 0, symbolisch)",
    "c0.goldRemainder (1026..1027)": "E_0 (0 <= E_0 < Δ_G < 1000, symbolisch)",
    "c1.goldThousands (1008..1009)": "T_1 (symbolisch)",
    "c1.goldRemainder (1028..1029)": "E_1 (symbolisch)",
    "14..17 (pendingGold)": 0,
    "transferAmount": "Δ_G (E_0 < Δ_G < 1000, symbolisch)"
  },
  "action": "Party-Gold-Teiltransfer c0 -> c1 um Δ_G (inkl. gehaltener '+'-Beschleunigung 0x04524 nach je 25 Wiederholungen x10 bis < 100) und Ablage auf Portraet c1",
  "expectedOriginalWrites": {
    "1006..1007 (c0.goldThousands)": "T_0 - 1 (Borgen ueber 1000 via FRISE.IO L_0689c)",
    "1026..1027 (c0.goldRemainder)": "E_0 + 1000 - Δ_G",
    "1008..1009 (c1.goldThousands)": "T_1 + floor((E_1 + Δ_G) / 1000)",
    "1028..1029 (c1.goldRemainder)": "(E_1 + Δ_G) % 1000",
    "14..17 (pendingGold)": "0 (unchanged)",
    "cursor": 0
  },
  "acceptanceBounds": [
    "Party-zu-Party-Gold-Transfer schreibt direkt auf Save 1006+2c und Save 1026+2c fuer Quelle und Ziel.",
    "Bei E_0 < Δ_G < 1000 wird exakt 1 aus T_0 geborgt (T_0 - 1, E_0 + 1000 - Δ_G); keine negative Restzahl.",
    "Gehaltene '+'-Schaltflaeche beschleunigt Schrittweite nach je 25 Ticks um Faktor 10 (solange < 100).",
    "Save 14..17 bleibt 0, Cursor wird geleert; Gate HP > 0 && class != -1 fuer beide Slots aktiv."
  ]
}
```

### `DEV-N17` — Gold-Tausender `signed16` auswerten & bei `T <= 0` ausblenden (`T3-UI`; **ersetzt `DEV-S01`**) (`known`)
*Status-Übergang: **`DEV-S01` ist durch `DEV-N17` ersetzt** (nativ belegt durch N147, `4ef0ce8`, Alderaan `use-gold-native-probes.md`). `DEV-S01` wird nicht separat weitergeführt.*

```json
{
  "id": "ACC-N17-GOLD-SIGNED-UI-T3",
  "devId": "DEV-N17",
  "status": "known",
  "replaces": "DEV-S01",
  "contractRef": "gold-tavern-test-contract.md (N138: T3-UI)",
  "nativeSource": "N147 (4ef0ce8, T3-UI, use-gold-native-probes.md, Alderaan)",
  "kitToday_d4fa015": "src/lib/ishar/original-commerce.ts:13 (view.getUint16) & src/lib/ishar/save-codec.ts:48-49 (readU16) lesen Save 1006+2c unsigned statt signed16",
  "preconditionSave": {
    "c1.present": 1,
    "c1.goldThousands (1008..1009)": "0x8000 (-32768 als signed16, T <= 0)",
    "c1.goldRemainder (1028..1029)": "E_1 (G_rest, symbolisch, 0 <= E_1 <= 999)"
  },
  "action": "readOriginalCarrier(save, 1) / save-codec gold-Feld lesen und Gold-Anzeige im Charakterblatt formatieren (FRISE.IO L_06c22, 0x06c33)",
  "expectedOriginalWrites": {
    "1008..1009 (c1.goldThousands)": "0x8000 (unchanged, 0 Fachwrites)",
    "1028..1029 (c1.goldRemainder)": "E_1 (unchanged, 0 Fachwrites)",
    "parsed_thousands": "signed16 (-32768 < 0)",
    "ui_rendered_gold": "nur E_1 (ohne Tausenderstelle und ohne Minuszeichen)"
  },
  "acceptanceBounds": [
    "original-commerce.ts:13 und save-codec.ts:48-49 lesen Save 1006+2c (und 1026+2c) als signed16 (getInt16) statt unsigned (getUint16/readU16).",
    "Die Charakterblatt-Darstellung prueft T > 0 (FRISE.IO 0x06c33): bei T <= 0 (einschliesslich 0x8000) wird ausschliesslich E_1 ohne Tausenderziffer und ohne Minuszeichen angezeigt.",
    "Lesen und Darstellen erzeugen 0 Save-Writes (Save 1008..1009 bleibt 0x8000, Save 1028..1029 bleibt E_1).",
    "DEV-S01 gilt als durch DEV-N17 ersetzt."
  ]
}
```

---

## 3. Nur referenzierte Fälle vs. neu spezifizierte Fälle (`known`)

- **Nur referenziert (keine Doppel-Ausformulierung):**
  - `DEV-N01`: `P1–P26` in `objet-pickup-test-contract.md` (N132)
  - `DEV-N02`: `D1–D10` in `drop-equip-test-contract.md` (N134)
  - `DEV-N04`: `D11` in `drop-equip-test-contract.md` (N134) *(hier als bewusste Abweichung mit Original-Überschreiben festgeschrieben)*
  - `DEV-N05`: `C1–C12`, `A1–A12` in `use-alchemy-test-contract.md` (N135)
  - `DEV-N06`: `E1–E14` in `drop-equip-test-contract.md` (N134)
  - `DEV-N07`: `H2` in `remaining-gaps-test-contract.md` (N139)
  - `DEV-N08`: `W1–W7` in `world-trigger-test-contract.md` (N133)
  - `DEV-N09`: `W20–W22` in `world-trigger-test-contract.md` (N133)
  - `DEV-N10`: `W12–W16` in `world-trigger-test-contract.md` (N133)
- **Neu / nativer Nachtrag als eigenes Delta-Fixture:**
  - **`DEV-N03` (`SW-OBJ10`, N141)** — komplett neu (war nicht in N132–N139).
  - **`DEV-N02` (`D10`, N143)**, **`DEV-N04` (`D11`, N143)**, **`DEV-N05` (`C13-B`, `A13-B`, `A8-neg`, N147)**, **`DEV-N06` (`E15`, `E16`, N143)**, **`DEV-N10` (`mat 159`, N137)** — als präzise Delta-Einträge/-Fixtures auf den bestehenden Verträgen ergänzt.
  - **`DEV-N16` (`T8`, N147)** und **`DEV-N17` (`T3-UI`, N147 — ersetzt `DEV-S01`)** — als neue native Abnahme-Fixtures ergänzt (Vertrag `gold-tavern-test-contract.md`, N138 referenziert).

---

## 4. Risiken (`known` / `suspected`)

1. **RNG-Determinismus bei `DEV-N01` (`61..80`, `suspected`):** Für reproduzierbare Unit-Tests muss `oprnd(2)` / `oprnd(10)` im Kit injizierbar sein, sonst schwanken Ergebnis-ID (`-90`/`-49`) und Stapelmenge (`8..17`).
2. **`DEV-N04` (`D11`) Policy-Drift (`known`):** Bestehende Kit-Tests auf `d4fa015` erwarten ggf. `null` beim Drop auf belegte Slots; bei Umstellung auf Original-Überschreiben müssen genau diese Legacy-Assertions explizit angepasst werden.
3. **Szenen- und Kartenkontext bei `DEV-N08`–`DEV-N10` (`suspected`):** `door-mechanics.ts` ist als Pure-Helper vorhanden, aber erst die Verdrahtung in `playtest.tsx` liefert die tatsächlichen Save-Offsets (`7389/7410/7411`, `7431+|B|-10`, `7442/7392/895`); reine Unit-Tests der Helper ohne Save-Adapter-Integration würden Verdrahtungslücken verdecken.
4. **Keine native Kit-Abnahme (`known`):** Alle Spezifikationen sind statisch gegen `d4fa015` erstellt; echte Grün-Abnahme erfordert nach Umsetzung die Ausführung der Kit-Testsuite durch Codex.
