# Ishar 2 – Lokaler Codex-Testvertrag: Party-Gold-Transfer (`G06`, `T1–T8`) & Taverne / Party (`G16–G18`, `K1–K17`)

Stand: rein statischer Testvertrag (keine neue Forschung, kein Emulator-Lauf, keine Produktänderung). Alle Ausgangs- und Erwartungswerte sind vollständig synthetisch; sämtliche Kosten werden ausschließlich symbolisch (`P_rast`, `P_mahlzeit`) angegeben. Keine NPC- oder Figurennamen, keine Originalwerte. Jeder Befund trägt eine explizite Evidenzstufe (`known` / `suspected` / `unknown`).

**Quellen (SHA-256-Präfix ≤ 12 Zeichen / Commit):**

- **Statische Verträge:** `taverne-sleep-rest-contract.md` (N74), `taverne-recruit-contract.md` (N77), `party-dismiss-slot-clear-contract.md` (N80), `taverne-payment-contract.md`, `other-trade-service-contract.md` (N68)
- **Native Nachweise (Hoth & Alderaan):** `party-gold-transfer-native.md` (N104), `taverne-sleep-rest-native.md` (N79), `taverne-sleep-edge-cases-native.md` (N81), `taverne-recruit-native.md` (N82), `party-murder-death-native.md` (N84), `party-dismiss-native.md` (N85)
- **Branch-Stand (`git fetch` mit vollem Refspec, nur `git show`):** `origin/workbench/playable-slice` Commit **`d4fa015`** (nicht neuer als `d4fa015`; lokaler Clone-`HEAD` unverändert `bb42748`); `origin/grok/reports-2026-10-18` Commit `6503815`.

---

## 1. G06 – Party-Gold-Transfer (`FRISE.IO L_0401c..0x04474`, `T1–T8`)

### 1.1 Save-Felder, Signed-Arithmetik & Ablauf (`known`)

- **Goldwörter je Figur `c` (`0..4`):** Tausender `Save[1006 + 2c]` (`0x2d68`) und Einer `Save[1026 + 2c]` (`0x2d80`), jeweils **BE16 `signed16`** (kein Clamp auf `32767`).
- **Ablauf (`FRISE.IO`):**
  1. Auswahl im Charakterblatt (`L_0401c`, transiente Wörter `0x0106` Einer / `0x0108` Tausender); Nullbetrag wird bei `0x04329` nicht an den Cursor übernommen.
  2. Übernahme an den Cursor setzt `MAIN 0x2d16 = -7` (transient, **nicht** in `Save 14/16`).
  3. Porträt-Klick auf Ziel `d`: Gate `0x043a0` verlangt **`HP(d) > 0`** (`Save 996 + 2d`) **UND** **`class(d) != -1`** (`Save 1276 + d`).
  4. Bei bestandenem Gate: `L_0689c` zieht Betrag von Quelle `c` ab (mit Borgen über `1000`), `L_06865` addiert auf Ziel `d` (Übertrag bei Einer `> 999`: `T += trunc(E / 1000)`, `E %= 1000`; `signed16`-Wrap bei `> 32767`).

### 1.2 Synthetische Testfälle `T1–T8`

Gemeinsame Basis: gültiger 8359-Byte-Puffer, `c0` und `c1` lebendig (`HP > 0`, `class != -1`), `Save[14..17] = (0, 0)`, Schreibweise Gold `(T, E)` = `(Tausender, Einer)`.

| ID | Ausgangszustand (synthetisch) | Aktion | Erwartete Writes (`Save 1006+2c`, `Save 1026+2c`) | Cursor & `Save 14/16` | Evidenz |
|---|---|---|---|---|---|
| `T1` **Teiltransfer** | `c0 (2, 500)`, `c1 (0, 100)` | Teilbetrag `(0, 2)` von `c0` → Porträt `c1` | `c0: (2, 500) -> (2, 498)`; `c1: (0, 100) -> (0, 102)` | Cursor `0`; `Save 14/16` bleibt `0` | **nativ** (N104 `GLDA`, `known`) |
| `T2` **Übertrag `1000`** | `c0 (1, 200)`, `c1 (0, 800)` | Vollbetrag `(1, 200)` von `c0` → Porträt `c1` | `c0: (1, 200) -> (0, 0)`; `c1: (0, 800) -> (2, 0)` | Cursor `0`; `Save 14/16` bleibt `0` | **nativ** (N104 `GLDB`, `known`) |
| `T3` **`signed16`-Überlauf** | `c0 (1, 0)`, `c1 (32767, 900)` | Vollbetrag `(1, 0)` von `c0` → Porträt `c1` | `c0: (1, 0) -> (0, 0)`; **`c1: (32767, 900) -> (-32768 [0x8000], 900)`** (kein Clamp; Reload-stabil) | Cursor `0` | **nativ** (N104 `GLDD`, `known`) |
| `T4` **Ablehnung Quelle `0`** | `c0 (0, 0)`, `c1 (0, 50)` | Versuch Übernahme an Cursor (`0x04329`) | **0 Writes** (`c0 (0, 0)`, `c1 (0, 50)` unverändert) | kein Cursor `-7` | **nativ** (N104 `GLDC`, `known`) |
| `T5` **Eigenes Porträt** | `c0 (3, 250)`, `c1 (0, 10)` | Vollbetrag von `c0` → eigenes Porträt `c0` | **Netto 0 Fachwrites** (`c0` bleibt `(3, 250)`) | Cursor `0` | **nativ** (N104 `GLDE`, `known`) |
| `T6` **Ablehnung `HP == 0`** | `c0 (2, 0)`, `c1 (0, 40)` mit **`c1 HP = 0`** | Vollbetrag von `c0` → Porträt `c1` | **0 Writes** (Gate `0x043a0`) | Cursor bleibt `-7` | **nativ** (N104 `GLDF`, `known`) |
| `T7` **Ablehnung `class == -1`** | `c0 (2, 0)`, `c2 (0, 40)` mit **`c2 class = -1`** | Vollbetrag von `c0` → Porträt `c2` | **0 Writes** (Gate `0x043a0`) | Cursor bleibt `-7` | **nativ** (N104 `GLDG`, `known`) |
| `T8` **Borgen & Schrittweite** | `c0 (2, 100)`, `c1 (0, 50)` | Teilbetrag `(0, 300)` von `c0` → `c1` (`L_0689c`) bzw. `>= 25` Plus-Wiederholungen (`0x04524`) | `c0: (2, 100) -> (1, 800)` (Borgen); `c1: (0, 50) -> (0, 350)`; Schrittweite verzehnfacht ab `25` bis `< 100` | Cursor `0` | **statisch** (N104 `0x0689c` / `0x04524`, `known` statisch) |

---

## 2. G16–G18 – Taverne Schlafen/Rasten, Rekrutieren & Entlassen (`K1–K17`)

### 2.1 Relevante Save-Felder (`known`)

- **Uhrzeit / Tag:** `Save[44..45]` (Stunde, BE16), `Save[46..47]` (Tag, BE16), `Save[48..49]` (Tick, BE16).
- **Charakterfelder (`c = 0..4`):** `Save[986 + 2c]` (XP/Verknüpfung, BE16), `Save[996 + 2c]` (HP, BE16), `Save[1016 + 2c]` (MaxHP, BE16), `Save[1006 + 2c]` / `Save[1026 + 2c]` (Gold T/E, BE16), `Save[1036 + 30c + 2s]` (Inventar `s = 0..14`), `Save[1276 + c]` (Klasse, `-1` = leer), `Save[1321 + c]` (Ausdauerfeld `0x2eee`), `Save[1326 + c]` (Food), `Save[1476 + c]` (Charakter-ID, `-1` = leer).
- **Party-Matrizen & Pool:** Formation `Save[7111..7135]` (25 B), Affinitäten `Save[7356 + 5a + b]` (25 B, `int8`), Status-Icons `Save[7579 + 10c + j]` (50 B), Tavernen-Pool `Save[8239 + 8t + p]`.

### 2.2 Synthetische Testfälle `K1–K17` (Kosten ausschließlich symbolisch `P_rast`)

| ID | Bereich & Ausgangszustand (synthetisch) | Aktion | Erwartete Writes & Folgen für Zeit / Heilung / Inventar / Gold | Evidenz |
|---|---|---|---|---|
| `K1` **G16 Schlafen Standard** | `Save[44] = 10`, `Save[46] = 3`, `c0` (`HP < MaxHP`, `0x2eee < 100`, Gold `>= P_rast`) | Übernachten bestätigen (`-24 -> OK`) | `Save[44]: 10 -> 18` (`+8`), `Save[46]` bleibt `3`; `HP -> MaxHP`, `Save[1321+c] -> 100`; Zwei-Pass-Abbuchung exakt `P_rast` | **nativ** (N79 `SW-TSL1`, `known`) |
| `K2` **G16 Mitternacht-Wrap** | `Save[44] = 20`, `Save[46] = 5`, Party-Gold `>= P_rast` | Übernachten bestätigen | `Save[44]: 20 -> 4` (`(20 + 8) mod 24`), **`Save[46]: 5 -> 6`** (`+1` Tag); Abbuchung `P_rast` | **nativ** (N79 `SW-TSL2`, `known`) |
| `K3` **G16 Tote Figur zahlt mit** | `c0` (`HP > 0`, Gold `< P_rast`), `c1` (**`HP = 0`**, `class != -1`, Restgold für `P_rast`) | Übernachten bestätigen | Zwei-Pass-Zahlung ohne `HP`-Gate: **`c1` zahlt mit** bis Summe `= P_rast`; Regeneration nur für `HP > 0` (`c1` bleibt `HP = 0`) | **nativ** (N81 Fall `1`, `known`) |
| `K4` **G16 Ablehnung (0 Writes)** | Fall A: Party-Gold `= P_rast − 1`; Fall B: Gold `>= P_rast`, Abbruch im Dialog (`-24 -> exit`) | Übernachten versuchen / abbrechen | **jeweils 0 Writes** (Fall A: Meldung `-21`; Zeit, HP, Gold unverändert) | **nativ** (N79 `SW-TSL3`, `SW-TSL4`, `known`) |
| `K5` **G16 Nacht-Ereignis** | Fall A: `aff(c1, c0) = -2`, `aff(c1, c2) = -2` (Schwelle); Fall B: `aff(c1, c0) = -1` (sicher) | Übernachten bestätigen | Fall A: deterministische Desertion + Rucksack-Diebstahl (`c1` geräumt); Fall B: **keine Desertion**, `c1` bleibt besetzt | **nativ** (N79 `SW-TSL5`, N81 `3a/3b`, `known`) |
| `K6` **G16 Quirk `t = 14`** | Taverne `t = 14` (`TAVERNE.IO 0x001cd`, außerhalb `MAIN`-Aufruf-Range) | Preisberechnung | unnormalisierte Preis-Zweiwort-Darstellung in `0x001cd` | **statisch** (N74, N81 Fall `2`, `known` statisch) |
| `K7` **G17 Rekrutieren Standard** | Freier Slot `c1` (`HP = 0`), Kandidat im Pool `Save[8239+8t+p]`, Abstimmung `yes == no` (Unentschieden) | Kandidat wählen + bestätigen (`-12 -> OK`) | **0 Gold-Kosten** (kostenlos); Kandidaten-Gold & -Inventar in `c1` kopiert; Pool-Slot auf `-1`; `L_0194b`-Malus `-M_vote` gegen Gegenstimmen; Formations-Marker nach `Save 7111`-Scan | **nativ** (N82 `SW-TRC1`, `SW-TRC8`, `known`) |
| `K8` **G17 Toter Slot als Ziel** | `c0, c2..c4` lebendig, `c1` **`HP = 0`, `class != -1`** (toter besetzter Slot) | Kandidat wählen + bestätigen | Zielslot = erster `HP == 0` (**`c1` wird überschrieben**); Party-Gold der übrigen unverändert | **nativ** (N82 `SW-TRC2`, `known`) |
| `K9` **G17 Ablehnung Party voll** | `c0..c4` alle `HP > 0 && class != -1` (`live_count == 5`) | Kandidat wählen | Meldung `-10`, **0 Writes** | **nativ** (N82 `SW-TRC3`, `known`) |
| `K10` **G17 Ablehnung Abstimmung/Abbruch** | Fall A: `yes < no`; Fall B: `yes >= no`, Spieler bricht Bestätigung `-12` ab | Kandidat wählen | **jeweils 0 Writes** (Fall A: Meldung `-11`, **kein** `L_0194b`-Malus; Pool unverändert) | **nativ** (N82 `SW-TRC4`, `SW-TRC5`, `known`) |
| `K11` **G17 Sonder-Guard `52`/`51`** | Fall A: `cand == 52` ohne lebenden `51`; Fall B: `cand == 52` mit lebendem `51` (Pair-Bonus) | Kandidat `52` wählen | Fall A: Meldung `13`, **0 Writes**; Fall B: Aufnahme regulär | **nativ** (N82 `SW-TRC6`, `SW-TRC7`, `known`) |
| `K12` **G18 Entlassen regulär** | `c2` (`HP > 0`, Gold `> 0`, Inventar belegt, Formation belegt), Abstimmung `yes == no` | Entlassen (`FRISE L_01a94`) + bestätigen (`-9 -> OK`) | `L_0194b`-Malus (geklemmt `>= 0`); Slot-Räumung `L_00c12`: `class=-1`, `ID=-1`, `HP=0`, `XP=0`, **`Gold -> (0, 0)`**, Formation `0`, Status-Icons `0` (**Inventar-Slots bleiben als ungenutzte Bytes stehen**, nicht an andere Figuren übertragen) | **nativ** (N85 `SW-DIS1`, `SW-DIS5`, `known`) |
| `K13` **G18 Ablehnung Abstimmung/Abbruch** | Fall A: `yes < no`; Fall B: `yes >= no`, Abbruch Bestätigung `-9` | Entlassen versuchen | **jeweils 0 Writes** (Fall A: Meldung `-8`, kein Malus) | **nativ** (N85 `SW-DIS2`, `SW-DIS3`, `known`) |
| `K14` **G18 Guard aktiver Slot** | Ziel `d == odirb(0x13)` (aktiver Slot) bzw. leerer/toter Slot | Entlassen versuchen | **0 Writes** (kein Dialog, keine Abstimmung) | **nativ** (N85 `SW-DIS4`, `known`) |
| `K15` **G18 Zweistufen-Tod (`L_01b88`)** | `c2` lebendig (`HP > 0`, Gold `> 0`, Inventar belegt) | Eliminieren ohne Abstimmung (Stufe 1), dann 1 Bewegungsschritt (Stufe 2) | **Stufe 1:** `HP=0, XP=0`, Status-Icons `0`, Formation `0`, symmetrische Affinitätsänderung (`+30/-20/+10`). **Stufe 2 (`L_00ae6 -> L_00c12`):** `class=-1, ID=-1, Gold -> (0, 0)`; Inventar bleibt stehen | **nativ** (N84 `PMDA -> PMDAA -> PMDAD`, `known`) |
| `K16` **G18 Sonderfall `ID 51` & Game Over** | Fall A: Ziel `Save[1476+d] == 51`; Fall B: letzter lebender Slot fällt auf `0` | Eliminieren / Tod | Fall A: Täter stirbt sofort mit (Stufe 1); Fall B: Game-Over-Signal `csend 0, 18` ohne Save | **nativ** (N84 `PMDB`, Prüfpunkt `2a/2b`, `known`) |
| `K17` **G18 Nachzug Desertion** | Nach `TAVERNE 0x008ca`: `c1` (`HP=0, class != -1, ID=-1, Gold > 0, Formation != 0`) | Bewegungsschritt (`FRISE L_00ae6`) | `L_00c12` räumt nach: `class=-1`, `Gold -> (0, 0)`, Formation `0` | **statisch** (N80 `T6`, `known` statisch) |

---

## 3. Kit-Abweichungen gegen `workbench/playable-slice` (`d4fa015`, `known`)

Statische Prüfung per `git show` gegen Commit **`d4fa015`** (lokaler `HEAD` bleibt `bb42748`, keine Produktänderung).

| Bereich | Datei (`d4fa015`) | Zeilen | Konkrete Abweichung / Lücke |
|---|---|---|---|
| **G06 Signed-Gold-Lesen** | `src/lib/ishar/original-commerce.ts` | Z. 13 | `readOriginalCarrier` liest `goldThousands` (`1006+2c`) und `goldRemainder` (`1026+2c`) mit **`view.getUint16`** statt `getInt16` → nach `signed16`-Überlauf (`T3`: `0x8000`) wird `32768` statt `-32768` gelesen. |
| **G06 Signed-Gold-Codec** | `src/lib/ishar/save-codec.ts` | Z. 48–49 | `readField` für `ishar2` + `gold` nutzt **`readU16`** statt signed 16-Bit → gleicher Vorzeichenfehler nach Überlauf `0x8000`. |
| **G06 Party-Gold-Transfer** | `src/lib/ishar/original-npc-gold.ts`; `src/lib/ishar/original-gold-selection.ts`; `src/routes/playtest.tsx` | `original-npc-gold.ts:1-35`; `original-gold-selection.ts:10-42`; `playtest.tsx` | Arithmetik-Helfer (`addOriginalGold`, `debitOriginalGold`) und Auswahl-Helfer sind vorhanden, aber `originalNpcGoldTransfer` (Z. 20–35) schreibt in Akteur-Gold (`0x378a`/`0x3868`), **nicht** in Party-Gold (`Save 1006/1026`). Der Party-Transfer-Pfad (`L_0401c` → Cursor `-7` → Gate `0x043a0` → Quelle/Ziel) fehlt vollständig. |
| **G16 Taverne Schlafen** | `src/lib/ishar/original-tavern.ts`; `src/routes/playtest.tsx` | `original-tavern.ts:1-86` (insb. Z. 33–34 `getUint16`); `playtest.tsx:1343` | `original-tavern.ts` deckt nur Mahlzeit (`feedOriginalTavernParty`, `payOriginalTavernMeal`) und Lauschen ab; zudem liest Z. 33–34 Gold ebenfalls per `getUint16`. Übernachten (`+8` h, Tages-Wrap, `HP -> MaxHP`, `0x2eee -> 100`, Nacht-Ereignis/Desertion) fehlt vollständig. |
| **G17/G18 Rekrutieren & Entlassen** | `src/lib/ishar/` & `src/routes/playtest.tsx` | gesamtes `src/` | Weder Rekrutierung (`TAVERNE L_0091e` / `FRISE 0x01446`: Pool, Abstimmung, `L_0194b`-Malus, `cand 52/51`, Zielslot `HP == 0`) noch Entlassung (`FRISE L_01a94` / `L_00c12`), Zweistufen-Tod (`L_01b88` / `L_00ae6`) oder Game-Over-Schwelle sind umgesetzt. |

---

## 4. Abnahmegrenzen & Native Kandidaten

### 4.1 Abnahmegrenzen
- **G06 (`8` Fälle `T1–T8`):** `7` nativ belegt (`T1–T7`, N104), `1` nur statisch (`T8`), `0` `pending`.
- **G16–G18 (`17` Fälle `K1–K17`):** `15` nativ belegt (`K1–K5`, `K7–K16`, N79/N81/N82/N84/N85), `2` nur statisch (`K6`, `K17`), `0` `pending`.
- **Gesamt (`25` Fälle):** `22` nativ belegt, `3` nur statisch, `0` `pending`.
- Alle nativen Läufe sind synthetische Patch-Läufe in DOSBox-X; der Kit-Abgleich gegen `d4fa015` ist rein statisch via `git show`.

### 4.2 Native Kandidaten (Hoth / Alderaan)
1. **`T8` (Party-Gold-Teiltransfer mit Borgen über die Tausendergrenze, z. B. `(2, 100) − (0, 300) = (1, 800)`):** N104 prüfte nur Teiltransfer ohne Borgen (`GLDA`) und Volltransfer (`GLDB`); eine Kurzprobe bestätigt `L_0689c`-Borgen beim Party-Transfer direkt nativ.
2. **`T3`-Anzeige (UI-Darstellung eines negativen Tausenderworts `-32768` im Charakterblatt):** N104 bestätigte Save/Reload von `0x8000`, las die UI-Anzeige nach Reload aber nicht ab (`unknown`).
3. **`K17` (Nachzug einer Tavernen-Desertion durch `FRISE L_00ae6` nach einem Bewegungsschritt):** Klärt nativ die genaue Übergangskette von `TAVERNE 0x008ca` (`HP = 0, ID = -1`) in die endgültige Slot-Räumung `L_00c12`.
