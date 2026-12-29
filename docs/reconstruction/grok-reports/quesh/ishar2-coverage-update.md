# Ishar 2 – Abdeckungsmatrix-Update (Deltas nach N141, N143, N147, N149)

**Zweck:** Schmale Fortschreibung der Abdeckungsmatrix aus **`remaining-gaps-test-contract.md` (N139)** bzw. **`ishar2-native-probe-queue.md` (N140, Stand nach N137)** auf den Stand nach allen nativen Nachträgen bis **N149 (`hoth/objet-pickup-native-3.md`)** (Ask-ID `ask-xymfho`).

**Ausgangsbasis (Altmatrix, nur referenziert — `known`):**
- `174` Fälle über `G01–G21`: **`135` nativ**, **`25` statisch**, **`14` pending** (alle `G01`), somit **`39` offen** (`25 + 14`).
- Maßgebliche native Nachträge nach N140 (`e26c0d3`, `known`):
  - **N141 (`469092a`, Hoth):** `objet-pickup-native-2.md`
  - **N143 (`344ad38`, Alderaan):** `drop-equip-native-probes.md`
  - **N147 (`4ef0ce8`, Alderaan):** `use-gold-native-probes.md`
  - **N149 (`6e2ee42`, Hoth, `hoth/objet-pickup-native-3.md`):** `P1, P2, P5, P8, P12, PD7` + Sentinel-Fälle `2a/2b` (`SW-OBJ25–29`)

**Regeln & Abnahmegrenzen (`known`):** Jede Aussage trägt `known`/`suspected`/`unknown`; Hash-Präfixe ≤ 12 Zeichen; keine native Kit-Abnahme; keine Originalwerte, Namen, Texte oder internen Pfade; Preise/Beträge symbolisch (`Δ_G` für Party-Gold-Transfer `T8`, `P_*` für Preise). Keine Commits, `HEAD` unverändert.

---

## 1. Delta-Liste gegenüber der Altmatrix (`N139` / `N140`) (`known`)

| Fall-ID | Lücke | Alter Status (N139/N140) | Neuer Status | Belegender Nachtrag & Commit (≤12) | Zählwirkung | Status |
|---|---|---|---|---|---|---|
| **`SW-OBJ10`** | `G01 / G07` | *(neu, nicht in 174)* | **`nativ`** | **N141** (`469092a`, Hoth) | **`+1` nativ, `+1` gesamt** | `known` |
| **`P14–P17`** | `G01` | `nativ` (Teilmenge `61..80`) | `nativ` (`20/20` vollständig) | **N141** (`469092a`, Hoth) | `±0` | `known` |
| **`D10`** | `G02` | `statisch` | **`nativ`** | **N143** (`344ad38`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`D11`** | `G02` | `statisch` | **`nativ`** | **N143** (`344ad38`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`E15`** | `G05` | `statisch` | **`nativ`** | **N143** (`344ad38`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`E16`** | `G05` | `statisch` | **`nativ`** | **N143** (`344ad38`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`C13`** (`C13-B`) | `G03` | `statisch` | **`nativ`** *(Hinweis: `C13-A` `class==-1` statisch `known`)* | **N147** (`4ef0ce8`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`A13`** (`A13-B`) | `G04` | `statisch` *(gemischt A nativ, B statisch)* | **`nativ`** (vollständig `A+B`) | **N147** (`4ef0ce8`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`A8`** (`A8-neg`) | `G04` | `nativ` (`a > 0`) | `nativ` (vollständig inkl. `a < 0`) | **N147** (`4ef0ce8`, Alderaan) | `±0` | `known` |
| **`T8`** (`Δ_G`-Borgen) | `G06` | `statisch` | **`nativ`** | **N147** (`4ef0ce8`, Alderaan) | `+1` nativ, `-1` statisch | `known` |
| **`T3`** (`T3-UI`) | `G06` | `nativ` (Save-Überlauf) | `nativ` (Save + UI, ersetzt `DEV-S01`) | **N147** (`4ef0ce8`, Alderaan) | `±0` | `known` |
| **`P1`** | `G01` | `pending` | **`nativ`** (`SW-OBJ20`: `1 -> -59, q=1`) | **N149** (`6e2ee42`, Hoth) | `+1` nativ, `-1` pending | `known` |
| **`P2`** | `G01` | `pending` | **`nativ`** (`SW-OBJ30`: `7 -> -107`; erhöhte Sprite-Hitbox!) | **N149** (`6e2ee42`, Hoth) | `+1` nativ, `-1` pending | `known` |
| **`P5`** | `G01` | `pending` | **`nativ`** (`SW-OBJ22`: `11 -> -58, q=1`) | **N149** (`6e2ee42`, Hoth) | `+1` nativ, `-1` pending | `known` |
| **`P8`** | `G01` | `pending` | **`nativ`** (`SW-OBJ31`: `23 -> -108`; erhöhte Sprite-Hitbox!) | **N149** (`6e2ee42`, Hoth) | `+1` nativ, `-1` pending | `known` |
| **`P12`** | `G01` | `pending` | **`nativ`** (`SW-OBJ24`: `35 -> -10`, `Save 14..17 = (10,0)`) | **N149** (`6e2ee42`, Hoth) | `+1` nativ, `-1` pending | `known` |
| **`PD7`** | `G07` | `statisch` | **`nativ`** (`SW-OBJ24`: `-10` auf vollen Rucksack `c1`) | **N149** (`6e2ee42`, Hoth) | `+1` nativ, `-1` statisch | `known` |
| **`DEV-S03`** (`id===10` vs. `abs`) | `G07` | `statisch` (Kit-Abweichung) | **`nativ bestätigt`** (Kit prüft `id===10`, lehnt `-10` ab) | **N149** (`6e2ee42`, Hoth) | `±0` (an `P12`/`PD7` belegt) | `known` |
| **Sentinel `2a/2b`** (`SW-OBJ25–29`) | `G01 / G07` | *(Zusatzprobe außerhalb 174)* | **geschlossen (`nativ`)** (Symmetrie `h9/h10` + `-90` 0-Write) | **N149** (`6e2ee42`, Hoth) | `±0` (Zusatzprobe) | `known` |

**N149-Abweichungsprüfung (`known`):** Alle 6 Matrix-Proben (`P1, P2, P5, P8, P12, PD7`) und alle 5 Sentinel-Läufe (`SW-OBJ25–29`) bestätigen die statischen Erwartungen ohne Widerspruch; zwei wichtige Befunde wurden ergänzt: (1) `P2` (`id = 7`) und `P8` (`id = 23`) besitzen nativ **erhöhte Sprite-Hitboxen** (Kit `originalGroundPickupBounds` modelliert nur tiefe Hitboxen für `9/10`), (2) **`DEV-S03`** (`id === 10` statt `Math.abs(id) === 10` in `originalPortraitItemDestination` / `receiveOriginalGround`) ist über `P12`/`PD7` nativ belegt.

**100 %-nativ abgeschlossene Lücken (`known`):** **`G03` (13/13)**, **`G04` (13/13)**, **`G05` (16/16)**, **`G06` (8/8)** und nun auch **`G07` (7/7 = 100 %)**!

---

## 2. Neue Summen & Summenprüfung (`known`)

| Kennzahl | Altmatrix (N139/N140) | Delta (Kern `174`) | Neu (Kern `174`) | Neu (inkl. `SW-OBJ10`, `175`) | Status |
|---|---:|---:|---:|---:|---|
| **Nativ** | `135` | `+13` (`+8` stat., `+5` pend.) | **`148`** | **`149`** | `known` |
| **Statisch** | `25` | `-8` | **`17`** | **`17`** | `known` |
| **Pending** (`G01`) | `14` | `-5` | **`9`** | **`9`** | `known` |
| **Offen** (`Statisch + Pending`) | `39` | `-13` | **`26`** | **`26`** | `known` |
| **Gesamt** (`Nativ + Offen`) | **`174`** | `0` / `+1` | **`174`** | **`175`** (`174 + 1`) | `known` |

- **Skriptgestützte Summenprüfung (`known`):**
  - Altmatrix-Kern: `148 + 17 + 9 = 174` (`PASS`).
  - Gesamtstand inkl. `SW-OBJ10` (N141): `149 + 17 + 9 = 175 = 174 + 1` (`PASS`).
  - Offene Matrix-Fälle: `17` statisch + `9` pending = **`26` offen** (`26` gebündelt, **`0` ohne Bündel**, **`0` Doppelzuordnungen**, `PASS`).

---

## 3. Offene Fälle (`26` Matrix-Fälle) — Exakte 1:1-Bündelzuordnung (`known`)

### 3.1 Vergebene Bündel (`9` Matrix-Fälle — alle `9/9` offenen `G01`-`pending`-Fälle)

| Besitzer / Bündel | Fälle (exakt) | Lücke / Typ | Anzahl | Status |
|---|---|---|---:|---|
| **Hoth — `3a`** (N142) | `P6`, `P9`, `P11`, `P13`, `P18` | `G01` (`5` pending) | `5` | `known` |
| **Hoth — `3b`** *(ggf. bei Hoth, N142)* | `P19`, `P26` | `G01` (`2` pending) | `2` | `known` |
| **Alderaan — `S1`** (Szenen-Proben, N146) | `P21` (`PP3MN`, `mat 152`), `P20` (`RELICMAN`, `mat 160`) | `G01` (`2` pending) | `2` | `known` |

### 3.2 Noch unvergebene Bündel (`17` Matrix-Fälle — alle `17/17` offenen `statisch`-Fälle)

| Bündel (unvergeben) | Fälle (exakt) | Lücke / Typ | Anzahl | Status |
|---|---|---|---:|---|
| **`4A`** (N142, angeglichen) | `M1`, `M4`, `M5` | `G14` (`3` statisch) | `3` | `known` |
| **`4B`** (N142, angeglichen) | `M2`, `M3` *(in N142 als 2 Teilrezepte `M3-A` + `M3-B`; zählt in der 174er-Matrix als **1 Fall** `M3`)* | `G14` (`2` statisch / `3` Rezepte) | `2` | `known` |
| **`5a`** (N142) | `K17` | `G18` (`1` statisch) | `1` | `known` |
| **`B7`** (N142 / N145) | `B7` (`PP3BAN.IO`, `CONT3.FIC A==-5, B==-54`) | `G21` (`1` statisch) | `1` | `known` |
| **`6` (`6a`–`6d`, neu in `ishar2-bundle6-recipes.md`)** | `6a`: `D13`, `W11`, `H4`; `6b`: `W23`, `W24`, `D12`; `6c`: `W25`, `W26`, `W27`; `6d`: `K6` | `G02` (`2`), `G12` (`1`), `G13` (`5`), `G16` (`1`), `G19` (`1`) — alle `statisch` | `10` | `known` |

### 3.3 Fälle ohne Bündel (`known`)
- **`0` Fälle ohne Bündel** — alle `10` zuvor ungebündelten `statisch`-Fälle (`D12, D13, W11, W23–W27, K6, H4`) sind nun in **`Bündel 6` (`ishar2-bundle6-recipes.md`)** erfasst.

---

## 4. Risiken & Hinweise (`known` / `suspected`)

1. **Teilrezepte `M3-A`/`M3-B` (`known`):** `4B` umfasst in N142 drei Rezepte (`M2`, `M3-A`, `M3-B`), zählt in der 174er-Matrix aber konsistent als **`2` Fälle** (`M2`, `M3`).
2. **Abnahmegrenze (`known`):** Rein statische Fortschreibung der Abdeckungsmatrix; keine native Kit-Abnahme.
