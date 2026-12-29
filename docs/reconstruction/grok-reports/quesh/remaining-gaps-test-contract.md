# Ishar 2 – Lokaler Codex-Testvertrag: Restlücken (`G07`, `G14`, `G15`, `G19`, `G20`, `G21`) & Gesamtabdeckung `G01–G21`

Stand: rein statischer Testvertrag (keine neue Forschung, kein Emulator-Lauf, keine Produktänderung). Alle Ausgangs- und Erwartungswerte sind vollständig synthetisch; Preise sind ausschließlich symbolisch (`P_ware`, `P_ein`, `P_aus`). Keine Item-, Akteur-, NPC- oder Figurennamen, keine Originalwerte.

**Prüfung gegen `ishar2-kit-gap-register.md` (N134) & bestehende Testverträge:**

- **`G13`** (Sockel `mat 69` & Szenenmodus `L_00c3e`) ist **bereits vollständig abgedeckt** durch `world-trigger-test-contract.md` (N133, `W23–W27`) und wird hier nicht dupliziert.
- **`G07`** (Porträt-Drop-Transfer & Ziel-Sonderregeln außerhalb `[9, 10]`) hatte **noch keinen** eigenen Codex-Testvertrag (`P12–P13` in N132 testen nur den Boden-Pickup, nicht den Porträt-Drop-Empfang `FRISE L_0032b/L_007e3/L_03bef`) und wird hier mit abgedeckt.
- **Verbleibende 6 Lücken mit neuen, kollisionsfreien Präfixen** (bereits belegt: `U, P, W, D, E, C, A, T, K`):
  - **`G07` → `PD1–PD7`** (Porträt-Drop-Transfer; umbenannt von `R1–R7` zur Kollisionsvermeidung mit den Register-IDs `R01–R08`)
  - **`G14` → `M1–M6`** (Bewegung, Spieluhr, Hunger & Gift-Tick)
  - **`G15` → `S1–S9`** (Zauberbuch, Heil-/Kur-/Buff-Zauber & Statusliste)
  - **`G19` → `H1–H7`** (Händler-Kauf `MARCHAND.IO`)
  - **`G20` → `V1–V5`** (`VTEMPLE.IO` & `PPECHAP.IO`)
  - **`G21` → `B1–B7`** (Bank-Dienst `PP3BAN.IO`)
- **Branch-Stand (`git fetch` mit vollem Refspec, nur `git show`):** `origin/workbench/playable-slice` Commit **`d4fa015`** (nicht neuer als `d4fa015`; lokaler Clone-`HEAD` unverändert `bb42748`); `origin/grok/reports-2026-10-18` Commit `2873088`.

---

## 1. G07 – Porträt-Drop-Transfer (`FRISE.IO L_0032b / L_007e3 / L_03bef`, `PD1–PD7`)

| ID | Ausgangszustand (synthetisch, Ziel `c = 1`) | Aktion | Erwartete Writes & Cursor | Evidenz |
|---|---|---|---|---|
| `PD1` | `bp0 = -89`, `bp1 = 0`, Cursor `9` bzw. `16` (`Save 10/12` gesetzt) | Porträt-Drop `c1` | `Inv[c1, bp1] = 9` bzw. `16` (`Save 10/12` unverändert, kein Brauen); Cursor `0` | **nativ** (N97 `SW-PDR1`, `SW-PDR2`, `known`) |
| `PD2` | `bp0..8` voll (`9`), `h9 = -57`, `Save[7651] = 6`, Cursor `{-57, q: 3}` | Porträt-Drop `c1` | Pass 1 findet `h9` trotz vollem Rucksack: `Save[7651]: 6 -> 9`; Cursor `0` | **nativ** (N97 `SW-PDR6`, `known`) |
| `PD3` | `bp0 = -49`, `Save[7659] = 17` (bzw. `-56` mit `8`), Cursor `{-49, q: 5}` (bzw. `{-56, q: 5}`) | Porträt-Drop `c1` | Teil-Überlauf bis Cap `20` (`17 -> 20`, Rest `2`) bzw. Cap `10` (`8 -> 10`, Rest `3`), kein zweiter Slot | **nativ** (N97 `SW-PDR7`, `SW-PDR8`, `known`) |
| `PD4` | `bp0 = 16`, `bp1 = 0`, Cursor `{-55, q: 2}` (bzw. `-54` am Cap `10` + `16` in `bp2`) | Porträt-Drop `c1` | legt regulär in `bp1` ab (kein Brauen über Porträt-Drop!) bzw. lehnt bei Cap `10` ab (0 Writes) | **nativ** (N97 `SW-PDR4`, `SW-PDR9`, `known`) |
| `PD5` **Ablehnung** | `bp0..8` voll (`9`), `h9/h10 = 0`, Cursor `-90` (Nicht-Stapel) | Porträt-Drop `c1` | **0 Writes** (Porträt-Drop legt Nicht-Stapel nie in Hände); Cursor bleibt `-90` | **nativ** (N97 `SW-PDR3`, `SW-PDR10B`, `known`) |
| `PD6` **Ablehnung** | Fall A: `c1 HP = 0, class != -1`; Fall B: `c1 HP = 0, class == -1`, Cursor `9` | Porträt-Drop `c1` | **jeweils 0 Writes** (Gate `0x007c9`); Cursor bleibt `9` | **nativ** (N97 `SW-PDR11`, `SW-PDR12`, `known`) |
| `PD7` | Cursor **`-10`** (nach Pickup `35..60`, `Save 14..17 = (10, 0)`), `c1 HP > 0, class != -1`, Rucksack voll | Porträt-Drop `c1` (`0x0032b`, `abs(0x2d16) == 10`) | Gold `c1` `+ (10, 0)` (umgeht Handpanel & Rucksack), `Save 14..17 -> (0, 0)`, Cursor `0` | **statisch** (N92 §1, N105, `known` statisch) |

---

## 2. G14 – Bewegung, Spieluhr, Hunger & Gift-Tick (`GERDEP.IO / TIMDEP.IO / FRISE.IO`, `M1–M6`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Evidenz |
|---|---|---|---|---|
| `M1` | `Save 3 = 10`, `Save 5 = 10`, `Save 7 = 1`, `Save 9 = 2`, Zielzelle frei, mind. 1 lebende Figur mit `Save 1186+2c = 0` | Vorwärts-Schritt | `Save 5: 10 -> 9`, `Save 69 = 0`, Nachschritt (`afterStep`) & Hunger-Zähler `+1` | **statisch** (N101 `T1`, `known` statisch) |
| `M2` **Ablehnung** | Wie `M1`, aber Zielzelle Ebene `A < 0` (Wand) | Vorwärts-Schritt | `Save 3/5` unverändert (0 Positions-Writes), kein `L_013af`; Translations-Hungerzähler `+1` | **statisch** (N101 `T2`, `known` statisch) |
| `M3` **Ablehnung** | Alle lebenden belegten Figuren haben `Save 1186+2c != 0` (Handlungsunfähigkeit) ODER `map = 4, cellB = 90` mit `Save 7734+c = 0` | Vorwärts-Schritt | **0 Positions-Writes** (blockiert durch Gate `Save 1186` bzw. Kartenschutz `Save 7734`) | **statisch** (N101 `T3`, `T4`, `known` statisch) |
| `M4` | 5 Translationsbefehle, belegte Figur `class != -1`, `Save 1301+c = 1`, `Save 1326+c = 4` | 5. Translationsbefehl | Nahrung `Save 1326+c` sinkt gemäß Hunger-Abzug alle 5 Translationen (bei Unterlauf Verhungern) | **statisch** (N101 `T5`, `known` statisch) |
| `M5` | Spieluhr `Save 44..49` (`Stunde, Tag, Tick`), Uhrfreigabe aktiv | Tick-Fortschritt bis Stunden-/Tageswechsel | `Save 48..49` inkrementiert → bei Schwelle `Save 44 += 1` (bei `>= 24` → `0`, `Save 46 += 1`), Tür `28` bei Stunde `1`/`4`, Tagesphase `Save 90` | **statisch** (N101, `known` statisch) |
| `M6` | Figur `HP = 4`, `Save 1266+2c = 2`, `ID != -1`, Position unverändert, danach 1 Positionswechsel | Gift-Tick (alle 250 Frames) bis `HP <= 0`, dann Bewegungsschritt | `-Save 1266+2c` pro Tick → bei `HP <= 0` Stufe 1 (`L_05f26`: `HP=0, XP=0`, Formation `0`) → nach Zellenwechsel Stufe 2 (`L_00c12`: `class=-1, ID=-1, Gold=0`) | **nativ** (N87 Prüfpunkt `2`, `known`) |

---

## 3. G15 – Zauberbuch, Heil-/Kur-/Buff-Zauber & Statusliste (`GESORT.IO`, `S1–S9`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Evidenz |
|---|---|---|---|---|
| `S1` | Spruch `1` (Heilung): `c0(Level=2, Save 1321=4, power=2 -> Kosten 6)`, `c1(HP=38/40)` | Spruch `1` auf `c1` | `c1 HP -> 40` (Cap `MaxHP`); `c0 Save 1321: 4 -> 0` (Pre-Check `> 0`, Klemmung `0`); Spruchbuch `1341/7899` unverbraucht | **nativ** (N91 `SW-GSR1`, `SW-GSR2`, `known`) |
| `S2` | Spruch `4` (Wiederbelebung): `c0(Save 1321=20, power=3)`, `c1(class=2, HP=0, XP=350)` (Stufe 1) | Spruch `4` auf `c1` | `c1 HP = 1`, `c1 XP = 0`, Signal `32` setzt Marker `2` in ersten freien `Save 7111`-Slot, `c0 Save 1321 -= 9` | **nativ** (N91 `SW-GSR3/3B`, `known`) |
| `S3` **Ablehnung** | Spruch `4` auf lebendes Ziel (`HP > 0`) ODER geräumten Slot (Stufe 2, `class == -1`) | Spruch `4` | **0 Writes**, **0 MP-Abzug** | **nativ** (N91 `SW-GSR4`, `SW-GSR5`, `known`) |
| `S4` | Spruch `9` (Entlähmung): `c1(Save 1258=100, Icons=[77, 23, 8, 0])` | Spruch `9` auf `c1` | `Save 1258 -> 0`, Signal `33` entfernt `23` & kompaktiert `[77, 8, 0, 0]`, MP-Abzug | **nativ** (N91 `SW-GSR6`, `known`) |
| `S5` | Spruch `10` (Entgiftung): `c1(Save 1268=5, Icons=[77, 99, 8, 0])` | Spruch `10` auf `c1` | `Save 1268 -> 0`, Signal `33` entfernt `99` & kompaktiert `[77, 8, 0, 0]`, MP-Abzug | **nativ** (N91 `SW-GSR7B`, `known`) |
| `S6` | Spruch `20` (Toggle): `c1(Save 1208 = 0` bzw. `1)` | Spruch `20` auf `c1` | `0 -> 1` (+ Icon `20`) bzw. `1 -> 0` (entfernt Icon `20`), MP-Abzug | **nativ** (N91 `SW-GSR8`, `SW-GSR9`, `known`) |
| `S7` | Einzelziel-Buffs `2` / `3` & Party-Buffs `5` / `6` / `8` (tote/leere Slots dabei) | Zaubern mit Stärke `power` | `2/3`: `Save 1216/1246 = 25+5*power`, Icon `2/3`; `5/6/8`: nur lebende Slots (`HP>0 && class!=-1`) `1246/1216 = 12+5*power`, `1481 = 25+5*power`, Icons `3/2/8` | **nativ** (N90 `1a`, `1b`, `known`) |
| `S8` **Ablehnung** | Caster `Save 1321+c == 0` | beliebiger Spruch | **0 Writes**, **0 MP-Abzug** | **nativ** (N91 `SW-GSR10`, `known`) |
| `S9` **Statusliste Grenze** | `c0` hat `9` bzw. `10` belegte Status-Slots (`Save 7579..7588`), neuer Status `99` | `L_01f41(0, 99)` | bei 9 Slots: `Save 7588 = 99`; bei 10 vollen Slots: **0 Writes**, kein Überlauf auf `Save 7589` | **nativ** (N87 `1a`, `1b`, `known`) |

---

## 4. G19 – Händler-Handel (`MARCHAND.IO`, `H1–H7`, Preise symbolisch `P_ware`)

| ID | Ausgangszustand (synthetisch, Figur `c = 0`) | Aktion | Erwartete Writes | Evidenz |
|---|---|---|---|---|
| `H1` | Gold `(T, E)` mit `E < P_E`, Gesamt `>= P_ware`, `bp0 = 9, bp1 = 0` | Kauf Nicht-Stapel `-61` (Preis `P_ware`) | Tausender-Borgen (`T -= 1, E += 1000 - P_E`), `Inv[c0, bp1] = -61`; nur Käufer `c0` zahlt (Einzelzahler) | **nativ** (N70 `SW-S1`, `known`) |
| `H2` | Gold `>= P_ware`, `bp0 = 0` | Kauf Waffencode **`< -89`** (z. B. `-114`, Preis `P_ware`) | Gold `- P_ware`, **`Inv[c0, bp0] = -114`** *(deckt Kit-Grenze `objectCode < -89` auf!)* | **nativ** (N70 `SW-S2`, `known`) |
| `H3` | Gold `>= P_ware`, `bp0..8` voll, `h9 = -50`, `Save[7638] = 8` (bzw. `-49` bei `17`) | Kauf Stapel-Bündel `q = 5` (Preis `P_ware`) | Cap-Teilaufnahme bis `10` (bzw. `20`): voller Preis `P_ware` abgebucht, `Save[7638]: 8 -> 10` (bzw. `17 -> 20`) | **nativ** (N70 `SW-S4A`, `SW-S4B`, `known`) |
| `H4` | Gold `>= P_ware`, `bp0 = 0`, `Save[7638] = 0` | Kauf Stapel `-50`, `q = 5` (Preis `P_ware`) | Gold `- P_ware`, `Inv[c0, bp0] = -50`, `Save[7638] = 5` | **statisch** (N65 `S3`, `known` statisch) |
| `H5` **Ablehnung** | Gold `c0 = P_ware − 1` (auch wenn `c1` reich ist!) | Kaufversuch `c0` | Meldung `-21`, **0 Writes** (Einzelzahler-Regel) | **nativ** (N70 `SW-S5`, `known`) |
| `H6` **Ablehnung** | Gold `>= P_ware`, `bp0 = -50`, `Save[7638] = 10` (Cap voll) | Kaufversuch `-50` | Meldung `-4`, **0 Writes** | **nativ** (N70 `SW-S6`, `known`) |
| `H7` **Ablehnung** | Gold `>= P_ware`, `bp0..8` voll (kein passender Stapel in `0..10`) | Kaufversuch Nicht-Stapel / neuer Stapel | Meldung `-4`, **0 Writes** | **nativ** (N70 `SW-S7`, `known`) |

---

## 5. G20 – `VTEMPLE.IO` & `PPECHAP.IO` (`V1–V5`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Evidenz |
|---|---|---|---|---|
| `V1` | `VTEMPLE.IO` auf Außen-Zone (`MAIN[0x0080] == 1`) | Betreten / Interaktion | rein dekorativ (kein Dienstleistungs-Menü), **0 Save-Writes** | **nativ** (N88 `SW-VTM2`, `SW-VTM3`, `known`) |
| `V2` | `PPECHAP.IO` (ausgelöst via `GESORT` Spruch `16`): `Save 1236 = 20`, `c0(HP=10/40, 0x2eee=50, Food=60)` | Ablauf bis `Save 1236 == 0` (2 × 10 Ticks) | `Save 1236 -> 0`; lebende Slots (`HP > 0`) erhalten pro 10 Ticks `+1` auf `HP`, `0x2eee` (`1321+c`), `Food` (`1326+c`) | **nativ** (N88 `SW-CAP1`, `SW-CAP2`, `known`) |
| `V3` | `Save 1236 = 20`, `c0(HP=39/40, 0x2eee=99, Food=100)`, `c1(HP=0/30, 0x2eee=10, Food=10)` | Ablauf bis `Save 1236 == 0` | `c0` geklemmt an `MaxHP`/`100`/`100`; **tote/leere Slots (`HP == 0`) unverändert** | **nativ** (N88 `SW-CAP1/2/4`, `known`) |
| `V4` **Gegenprobe** | `Save 1236 = 9` (`< 10` Ticks) bzw. `power = 0` (`Save 1236 <= 0`) | Ablauf | `Save 1236 -> 0`; **0 Regenerations-Writes** | **nativ** (N88 `SW-CAP3`, `SW-CAP3B`, `known`) |
| `V5` **Invariante** | `Save 1236 = 10`, `c0(Save 7579 = 99, Save 1266 = 5)` | Ablauf | Status-Icons (`7579`), `PendingDmg` (`1266`) und Spieluhr (`44/46/48`) bleiben **unverändert** | **nativ** (N88 `SW-CAP1/2/3B`, `known`) |

---

## 6. G21 – Bank-Dienst (`PP3BAN.IO`, `B1–B7`, Beträge symbolisch `P_ein`, `P_aus`)

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes | Evidenz |
|---|---|---|---|---|
| `B1` | `Save 46 = 15`, `Save 52 = 10` (`delta = 5`), Bank `Save 54/56` gesetzt | Bank betreten & sofort verlassen | Zinslauf auf Bankguthaben (`Save 54/56`), `Save 52: 10 -> 15` | **nativ** (N72 `SW-B1`, `known`) |
| `B2` | `Save 46 = 40`, `Save 52 = 10` (`delta = 30 -> Cap 10`), hohes Bankguthaben | Bank betreten & verlassen | `delta` geklemmt auf `10`, Bank-Cap `50.000`, `omul`-Zwischenbreite `> 32767` korrekt, `Save 52 -> 40` | **nativ** (N72 `SW-B2`, `SW-B3`, `known`) |
| `B3` | `delta = 0`, Bank `0.000`, lebende Figuren mit Gesamtgold `>= P_ein`, toter Slot `c3 (HP = 0)` | Einzahlen `P_ein` | Zwei-Pass-Abbuchung nur über lebende Slots (`HP > 0`), `c3` unverändert, Bank `+ P_ein` | **nativ** (N72 `SW-B4`, `known`) |
| `B4` **Quirk Q1** | `delta = 0`, `c0(HP>0): (0, 100)`, `c1(HP>0): (2, 500)`, Einzahlung `P_ein` löst Pass 2 aus | Einzahlen `P_ein` (`0x008e0`) | Pass-2-Abzug ohne Borrow-Quirk gemäß N68/N72 | **nativ** (N72 `SW-B5`, `known`) |
| `B5` **Quirk Q3** | `delta = 0`, Bank nahe `50.000`, Einzahlung überschreitet `50.000` | Einzahlen (`0x0025a`) | `oinf`-Clamp bei `50.000` | **nativ** (N72 `SW-B6`, `known`) |
| `B6` **Abhebung + Q2** | `delta = 0`, Bank `>= P_aus`, lebende Slots + toter Slot `c2 (HP = 0, Gold > 0)` | Abheben `P_aus` (vs. Kontrolle: sofort verlassen) | Verteilung auf lebende Slots (+ Rest `+1` + Carry) + Quirk Q2 (Nullung toter Slots bei Abhebung, nicht beim bloßen Verlassen) | **nativ** (N72 `SW-B7`, `SW-B8`, `known`) |
| `B7` **Ablehnung / Sonderpfad** | Fall A: Bank `0.000`, Party `0.000`; Fall B: `odirb(0x0d) == -54`, `Save 88 = 0` | Fall A: Ein-/Auszahlen versuchen; Fall B: Sonderpfad | Fall A: **0 Writes** (Menüpunkte gesperrt); Fall B: `Save 88` gesetzt gemäß N68 `T7` | **statisch** (N68 `T6`, `T7`, `known` statisch) |

---

## 7. Kit-Abweichungen (`origin/workbench/playable-slice`, Commit `d4fa015`, `HEAD` bleibt `bb42748`)

| Lücke | Datei (`d4fa015`) | Zeilen | Abweichung / Befund |
|---|---|---|---|
| **`G07`** | `src/lib/ishar/original-ground-runtime.ts`; `src/lib/ishar/original-inventory-runtime.ts`; `src/routes/playtest.tsx` | `original-ground-runtime.ts:51-74` (Z. 52 `![9,10]`); `original-inventory-runtime.ts:12-16` (nur `id === 10`, nicht `-10`); `playtest.tsx:1000` | `receiveOriginalGround` beschränkt auf `[9, 10]`; `originalPortraitItemDestination` prüft `id === 10` statt `abs(id) === 10` (Code `-10` aus `35..60` fehlt); Whitelist lässt Codes außerhalb `simpleOriginalInventoryCode` außen vor. |
| **`G14`** | `src/lib/ishar/cont-grid.ts`; `src/lib/ishar/door-mechanics.ts`; `src/routes/playtest.tsx` | `door-mechanics.ts:83-88` (`hourTick` unverdrahtet); `playtest.tsx:38` (kein `hourTick`-Import, kein Seitwärtsschritt, kein Save-7-Write beim Drehen) | Kein Schlaf-Gate (`Save 1186`), kein Kartenschutz (`Save 7734`), kein Hunger-Abzug alle 5 Translationen, kein Uhr-/Tick-Fortschritt, kein 250-Frame-Gift-Tick, kein Stufe-2-Tod bei Positionswechsel. |
| **`G15`** | `src/lib/ishar/save-codec.ts`; gesamtes `src/lib/ishar/` | `save-codec.ts:132` (Fehlzuordnung Status-Icons `7579..7628` vs. Spruchbuch `1341`/`7899`, N90) | Kein `GESORT.IO`-Adapter (Sprüche `1, 2, 3, 4, 5, 6, 8, 9, 10, 20`) und kein `L_01f41`/Signal-`33`-Statuslisten-Handler. |
| **`G19`** | `src/lib/ishar/original-commerce.ts`; `src/lib/ishar/original-merchants.ts` | `original-commerce.ts:24` (`purchase.objectCode < -89` wirft Fehler!); `original-commerce.ts:13` (`getUint16`); `original-merchants.ts:39-43` | Lehnt Waffencodes **`< -89`** (`-116..-90`, Fall `H2`) hart per Exception ab; nutzt `getUint16` beim Lesen der Goldwörter. |
| **`G20`** | gesamtes `src/` | – | Kein `PPECHAP.IO`-Countdown (`Save 1236`) / 10-Tick-Regenerations-Adapter (`VTEMPLE.IO` ist ohnehin rein dekorativ). |
| **`G21`** | gesamtes `src/` | – | Kein `PP3BAN.IO`-Bank-Adapter (`Save 52/54/56`, Zinslauf, Zwei-Pass-Ein-/Auszahlung, Quirks Q1–Q3). |

---

## 8. Native Kandidaten

1. **`PD7` (`G07`):** Porträt-Drop mit Code `-10` (nach Pickup von Welt-ID `35..60` mit `Save 14..17 = (10, 0)`) auf vollen Rucksack → bestätigt `abs(0x2d16) == 10` (`0x0032b`) nativ.
2. **`M1–M5` (`G14`):** Isolierte Schritt-/Uhr-/Hunger-Probe (5 Translationen → `Save 1326`-Abzug; Schlaf-Gate `Save 1186`; `Save 7734`-Kartenschutz) → `G14` ist abgesehen von `M6` (N87) bisher rein statisch (N101).
3. **`B7` (`G21`):** Ablehnung bei leerer Bank + `0` Party-Gold (`T6`) sowie Sonderpfad `odirb(0x0d) == -54` (`Save 88`, `T7`).

---

## 9. Vollständige Abdeckungstabelle `G01–G21` (alle Lücken aus N134)

*(Hinweis: Bereits umgesetzte Referenzen `R01–R08` inkl. `U1–U13` aus N102 sind im Kit `d4fa015` vorhanden und nicht mehr offen.)*

| Lücke | Thema (aus N134) | Testvertrag (Datei & Nachtrag) | Fallnummern | Nativ | Statisch | Pending | Gesamt |
|---|---|---|---|---:|---:|---:|---:|
| **`G01`** | Boden-Pickup `1..110` + `OBJET.IO` | `objet-pickup-test-contract.md` (N132) | `P1–P26` | 12 | 0 | 14* | 26 |
| **`G02`** | Boden-Drop `1..110`, Code `16`, `map != 1` | `drop-equip-test-contract.md` (N135) | `D1–D13` | 9 | 4 | 0 | 13 |
| **`G03`** | Benutzen / Verbrauchen (`L_03ccf`) | `use-alchemy-test-contract.md` (N136) | `C1–C13` | 12 | 1 | 0 | 13 |
| **`G04`** | Code-`16`-Alchemie, Verwerfen, Weltrezepte | `use-alchemy-test-contract.md` (N136) | `A1–A13` | 12 | 1† | 0 | 13 |
| **`G05`** | Ausrüstungsslots `11, 13, 14`, `-31`, Wrap | `drop-equip-test-contract.md` (N135) | `E1–E16` | 14 | 2 | 0 | 16 |
| **`G06`** | Party-Gold-Transfer (`signed16` o. Clamp) | `gold-tavern-test-contract.md` (N138) | `T1–T8` | 7 | 1 | 0 | 8 |
| **`G07`** | Porträt-Drop-Transfer & `-10`-Weiche | `remaining-gaps-test-contract.md` (dieser) | `PD1–PD7` | 6 | 1 | 0 | 7 |
| **`G08`** | Türformen T1–T3 (`useOnDoorForm`) | `world-trigger-test-contract.md` (N133) | `W1–W7` | 7 | 0 | 0 | 7 |
| **`G09`** | Nische `17..22` (`nicheObject`, `map == 5`) | `world-trigger-test-contract.md` (N133) | `W20–W22` | 3 | 0 | 0 | 3 |
| **`G10`** | Zell-Trigger T5 (`B==71`) & T6 (`B==89`) | `world-trigger-test-contract.md` (N133) + N137‡ | `W12–W16` | 3‡ | 0 | 2‡ | 5 |
| **`G11`** | Szenen-Trigger T7 (`scene == 9`) | `world-trigger-test-contract.md` (N133) | `W17–W18` | 2 | 0 | 0 | 2 |
| **`G12`** | Akteur-Übergabe Typ `30` (+Quirk) & `41` | `world-trigger-test-contract.md` (N133) | `W8–W11, W19` | 4 | 1 | 0 | 5 |
| **`G13`** | Sockel `mat 69` & Szenenmodus `L_00c3e` | `world-trigger-test-contract.md` (N133) | `W23–W27` | 0 | 5 | 0 | 5 |
| **`G14`** | Bewegung, Uhr, Hunger, Gift-Tick | `remaining-gaps-test-contract.md` (dieser) | `M1–M6` | 1 | 5 | 0 | 6 |
| **`G15`** | Zauberbuch, `GESORT.IO`, Statusliste | `remaining-gaps-test-contract.md` (dieser) | `S1–S9` | 9 | 0 | 0 | 9 |
| **`G16`** | Taverne Schlafen / Rasten (`P_rast`) | `gold-tavern-test-contract.md` (N138) | `K1–K6` | 5 | 1 | 0 | 6 |
| **`G17`** | Taverne & `FRISE` Rekrutierung | `gold-tavern-test-contract.md` (N138) | `K7–K11` | 5 | 0 | 0 | 5 |
| **`G18`** | Party-Entlassung & Zweistufen-Tod | `gold-tavern-test-contract.md` (N138) | `K12–K17` | 5 | 1 | 0 | 6 |
| **`G19`** | Händler-Handel (`MARCHAND.IO`, `< -89`) | `remaining-gaps-test-contract.md` (dieser) | `H1–H7` | 6 | 1 | 0 | 7 |
| **`G20`** | `VTEMPLE.IO` & `PPECHAP.IO` | `remaining-gaps-test-contract.md` (dieser) | `V1–V5` | 5 | 0 | 0 | 5 |
| **`G21`** | Bank-Dienst (`PP3BAN.IO`, Q1–Q3) | `remaining-gaps-test-contract.md` (dieser) | `B1–B7` | 6 | 1 | 0 | 7 |
| **Summe** | **21/21 offene Lücken abgedeckt** | **6 Codex-Testverträge** | **174 Fälle** | **133** | **25** | **16** | **174** |

*\* In `G01` sind die 14 `pending`-Fälle zugleich statisch über N105 belegt (`objet-pickup-native-2.md` ausstehend).*  
*† `A13` enthält Fall A (nativ, N94) und Fall B (`HP <= 0`, statisch, N71/N89) und wird hier konservativ unter statisch gezählt.*  
*‡ Nachtrag-137-Korrektur: `W13` und `W16` (`G10`) sind seit Nachtrag 137 (`world-trigger-followup-native.md`, `2873088`) nativ auf `known` geschlossen; `G10` ist damit nicht mehr `pending` (effektiv `5` nativ / `0` `pending`; Gesamtbilanz effektiv `135` nativ, `25` statisch, `14` `pending`, `174` gesamt).*
