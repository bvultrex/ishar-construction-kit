# Ishar 2 – Native Probenwarteschlange & Aktualisierte Abdeckung (`G01–G21`)

Stand: rein statische Konsolidierung (keine neue Forschung, kein Emulator-Lauf, keine Produkt- oder Vertragsänderung, keine Commits). Alle Ausgangswerte sind synthetisch, Preise ausschließlich symbolisch (`P_ware`, `P_rast`, `P_ein`, `P_aus`). Keine Item-, Akteur-, NPC- oder Figurennamen, keine Originalwerte.

**Quell-Nachträge (Stand `origin/grok/reports-2026-10-18` Commit `990c7ee`, lokaler `HEAD` unverändert `bb42748`):**

- **N132:** `objet-pickup-test-contract.md` (`G01`, `P1–P26`)
- **N133:** `world-trigger-test-contract.md` (`G08–G13`, `W1–W27`)
- **N134:** `ishar2-kit-gap-register.md` (Priorisierung: Domäne A Item-Fluss → Domäne B Welt → Domäne C NPC/Handel)
- **N135:** `drop-equip-test-contract.md` (`G02`, `D1–D13`; `G05`, `E1–E16`)
- **N136:** `use-alchemy-test-contract.md` (`G03`, `C1–C13`; `G04`, `A1–A13`)
- **N137:** `world-trigger-followup-native.md` (Commit `2873088`, Alderaan): schließt `W13` (T5 ohne Szene `35`, Verbrauch `-19` bei 0 Writes auf `Save 7442/7392`) und `W16` (T6 `B == 89`, `facing == 2`, `-20` → `ANIMALS.IO` Modus `2` → `mat 159` → `SOURIS.IO L_00558`, `Save 895: M_159 -> 0`, Item `-21`, inkl. Gegenproben) nativ als **`known`** ab. **`G10` hat damit 0 `pending`-Fälle.**
- **N138:** `gold-tavern-test-contract.md` (`G06`, `T1–T8`; `G16–G18`, `K1–K17`)
- **N139:** `remaining-gaps-test-contract.md` (`G07`, `PD1–PD7` [vormals `R1–R7`]; `G14`, `M1–M6`; `G15`, `S1–S9`; `G19`, `H1–H7`; `G20`, `V1–V5`; `G21`, `B1–B7`)

---

## 1. Gesamtübersicht aller nativen Kandidaten (31 gesamt: 4 in Arbeit, 27 offen)

Geordnet nach Register-Priorität (**Domäne A Item-Fluss → Domäne B Welt → Domäne C NPC/Handel**) und Aufwand (gering = ohne Szene/Instanz, mittel = Map-/Bewegungssetup, hoch = aktive Szene/Instanz).

### 1.1 Bereits in Arbeit (Alderaan — nicht doppelt einplanen, 4 Kandidaten)

| Kandidat | Lücke / Nachtrag | Status | Bündelbar | Szene/Instanz | Patch-Felder (Adressen) | Beobachtungsfelder |
|---|---|---|---|---|---|---|
| `D10` | `G02` (N135) | **in Arbeit (Alderaan)** | ja (`map != 1`) | nein | `Save 3/5/7/9` (`map != 1`), `Save 10..13`, `Inv[c0, s0] = 16` | `Save 352/552/752/8055`, `Save 10..13` |
| `D11` | `G02` (N135) | **in Arbeit (Alderaan)** | ja (`map = 1`) | nein | `Save 345/545/745/8048 != 0`, `Inv[c0, s0] = 9` | `Save 345/545/745/8048` |
| `E15` | `G05` (N135) | **in Arbeit (Alderaan)** | ja (Charakterblatt) | nein | `Save 1058` (`slot 11 = -70`), Rüstungsbyte (`= 250`), `Inv[c0, s0] = -69` | `Save 1058`, Rüstungsbyte (`mod 256`) |
| `E16` | `G05` (N135) | **in Arbeit (Alderaan)** | ja (Charakterblatt) | nein | `Save 996..997 = 0` (`HP = 0`), `Save 1058/1062/1064` | `Save 1058/1062/1064`, Rüstungsbyte |

### 1.2 Offene Kandidaten – Domäne A: Item-Fluss (20 Kandidaten)

| Prio | Kandidat | Lücke / Nachtrag | Aufwand | Bündelbar (Cluster) | Szene/Instanz | Patch-Felder (nur Adressen) | Beobachtungsfelder |
|---:|---|---|---|---|---|---|---|
| 1 | `P1` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 337/537/737/8040` (`id=1`), `Save 1036..1055 = 0`, `Save 7629 = 0` | `Save 337/537/737/8040`, `Save 1036..1037` (`-59`), `Save 7629` (`1`) |
| 2 | `P2` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 343/543/743/8046` (`id=7`), `Save 1036..1055 = 0` | `Save 343/543/743/8046`, `Save 1036..1037` (`-107`), `Save 7629..7648` |
| 3 | `P5` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 347/547/747/8050` (`id=11`), `Save 1036..1055 = 0`, `Save 7630 = 0` | `Save 347/547/747/8050`, `Save 1036..1037` (`-58`), `Save 7630` (`1`) |
| 4 | `P8` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 359/559/759/8062` (`id=23`), `Save 1036..1055 = 0` | `Save 359/559/759/8062`, `Save 1036..1037` (`-108`) |
| 5 | `P12` | `G01` (N132) | gering | ja (`map=1` Boden, direkt vor `PD7`) | nein | `Save 371/571/771/8074` (`id=35`), `Save 14..17 = 0` | `Save 371/571/771/8074`, `Save 14..17` (`10, 0`), Cursor `-10` |
| 6 | `PD7` | `G07` (N139) | gering | ja (direkt nach `P12`) | nein | wie `P12` + `c1` `Save 1066..1083 != 0` (Rucksack voll), `Save 1008..1009 / 1028..1029` | `Save 1008..1009 / 1028..1029` (`+(10,0)`), `Save 14..17 -> (0,0)`, `Save 1066..1083` unverändert |
| 7 | `C13-B` | `G03` (N136) | gering | ja (Charakterblatt) | nein | `Save 7579..7588 != 0` (alle 10 voll), `Save 7589 = 0`, `Save 1036 = -51`, `Save 7637 = q`, `Save 1266..1267 = 0` | `Save 1266..1267`, `Save 7579..7588` unverändert, **`Save 7589 == 0`** (kein Überlauf) |
| 8 | `A13-B` | `G04` (N136) | gering | ja (Charakterblatt) | nein | `Save 996..997 = 0` (`HP = 0`), `Save 10..13 = (1101, 0)`, `Save 1036 = 16` | `Save 10..13` unverändert, `Save 996..997` unverändert |
| 9 | `A8-neg` | `G04` (N136) | gering | ja (Charakterblatt) | nein | `Save 10..13 = (-1, 2)`, `Save 1266..1267 = 0`, `Save 7579 = 0`, `Save 1036 = 16` | `Save 1266..1267 -> 2`, `Save 7579 -> 99`, `Save 10..13 -> (0, 0)` |
| 10 | `T8` | `G06` (N138) | gering | ja (Charakterblatt) | nein | `Save 1006..1007 = 2`, `Save 1026..1027 = 100`, `Save 1008..1009 = 0`, `Save 1028..1029 = 50` | `Save 1006..1007 -> 1`, `Save 1026..1027 -> 800`, `Save 1028..1029 -> 350` |
| 11 | `T3-UI` | `G06` (N138) | gering | ja (Charakterblatt) | nein | `Save 1008..1009 = 0x8000` (`-32768`), `Save 1028..1029 = 900` | UI-Anzeige im Charakterblatt nach Reload + `Save 1008..1009 / 1028..1029` |
| 12 | `P6` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 351/551/751/8054` (`id=15`), `Save 7630 = 0` | `Save 351/551/751/8054`, `Save 1036..1037` (`-58`), `Save 7630` (`1`) |
| 13 | `P9` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 360/560/760/8063` (`id=24`), `Save 1036..1055 = 0` | `Save 360/560/760/8063`, `Save 1036..1037` (`-18`) |
| 14 | `P11` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 366/566/766/8069` (`id=30`), `Save 7637 = 0` | `Save 366/566/766/8069`, `Save 1036..1037` (`-51`), `Save 7637` (`1`) |
| 15 | `P13` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 396/596/796/8099` (`id=60`), `Save 14..17 = 0` | `Save 396/596/796/8099`, `Save 14..17` (`10, 0`), Cursor `-10` |
| 16 | `P18` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 417/617/817/8120` (`id=81`) | `Save 417/617/817/8120`, Cursor `81` |
| 17 | `P19` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 446/646/846/8149` (`id=110`) | `Save 446/646/846/8149`, Cursor `110` |
| 18 | `P20` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 496/696/896/8199` (`id=160`) | `Save 496/696/896/8199`, Cursor `6` (`SOURIS`) |
| 19 | `P21` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 488/688/888/8191` (`id=152`) | `Save 488/688/888/8191`, Cursor `-15` (`SOURIS`) |
| 20 | `P26` | `G01` (N132) | gering | ja (`map=1` Boden) | nein | `Save 404/604/804` nicht auf Frontzelle bzw. `id=151/158` | 0 Writes auf `Save 336..935` & `Save 8039..8238`, Cursor `0` |

*(Hinweis: 14 `P`-Fälle + 1 `PD7` + 3 `C/A`-Fälle + 2 `T`-Fälle = **20** offene Domäne-A-Kandidaten.)*

### 1.3 Offene Kandidaten – Domäne B: Welt (5 Kandidaten)

| Prio | Kandidat | Lücke / Nachtrag | Aufwand | Bündelbar (Cluster) | Szene/Instanz | Patch-Felder (nur Adressen) | Beobachtungsfelder |
|---:|---|---|---|---|---|---|---|
| 21 | `M1` | `G14` (N139) | mittel | ja (Bewegung `map=1`) | nein | `Save 3/5/7/9`, `Save 67/69`, `Save 1186..1195 = 0` | `Save 3/5`, `Save 67/69 -> 0`, `Save 7576..7578` |
| 22 | `M2` | `G14` (N139) | mittel | ja (Bewegung `map=1`) | nein | `Save 3/5/7` vor Wand (`A < 0`), `Save 1326..1330` | `Save 3/5` unverändert, Hungerzähler `+1` |
| 23 | `M3` | `G14` (N139) | mittel | ja (`map=1` + `map=4`) | nein | Fall A: `Save 1186+2c != 0` für alle lebenden Slots; Fall B: `Save 9 = 4`, Zelle `B == 90`, `Save 7734..7738 = 0` | `Save 3/5` unverändert (0 Positions-Writes) |
| 24 | `M4` | `G14` (N139) | mittel | ja (Bewegung `map=1`) | nein | `Save 1301+c = 1`, `Save 1326+c = 4` (5 Translationen) | `Save 1326+c` Dekrement nach 5. Translation |
| 25 | `M5` | `G14` (N139) | mittel | ja (Uhr-Tick) | nein | `Save 44..49` kurz vor Stunden-/Tageswechsel, `Save 90` | `Save 44..49`, `Save 90`, Tür `28` bei Stunde `1`/`4` |

### 1.4 Offene Kandidaten – Domäne C: NPC / Handel (2 Kandidaten)

| Prio | Kandidat | Lücke / Nachtrag | Aufwand | Bündelbar (Cluster) | Szene/Instanz | Patch-Felder (nur Adressen) | Beobachtungsfelder |
|---:|---|---|---|---|---|---|---|
| 26 | `K17` | `G18` (N138) | gering | ja (1 Bewegungsschritt) | nein | `c1`: `Save 998..999 = 0`, `Save 1277 != -1`, `Save 1477 = -1`, `Save 1008..1009 / 1028..1029 > 0`, `Save 7111..7135` Marker gesetzt | `Save 1277 -> -1`, `Save 1008..1009 / 1028..1029 -> (0,0)`, Formations-Marker `-> 0` |
| 27 | `B7` | `G21` (N139) | hoch | nein (Einzellauf Bank) | **ja (`PP3BAN.IO`)** | Fall A: `Save 54..57 = 0`, `Save 1006..1035 = 0`; Fall B: `odirb(0x0d) == -54`, `Save 88 = 0` | Fall A: 0 Writes; Fall B: `Save 88` |

---

## 2. Zuteilungsvorschlag (je ≤ 6 Proben, keine Doppelplanung mit `D10/D11/E15/E16`)

### Bündel Hoth (6 Proben — Domäne A: `G01` `OBJET.IO`-Kernklassen + `G07` `PD7`)
- **Proben:** `P1`, `P2`, `P5`, `P8`, `P12`, `PD7`
- **Begründung:** Alle 6 Proben laufen auf demselben `map = 1`-Boden-Basis-Save ohne Szenen- oder Instanzwechsel. Sie decken die fünf offenen `OBJET.IO`-Konvertierungsklassen (`1 -> -59`, `7 -> -107`, `11 -> -58`, `23 -> -108`, `35 -> -10` + `Save 14..17`) ab und schließen mit `PD7` direkt an `P12` an (`-10`-Porträt-Drop auf vollen Rucksack `c1` → schließt **`G07`** auf 7/7 nativ ab).

### Bündel Alderaan (5 Proben — Domäne A: `G03 / G04 / G06` Charakterblatt-Grenzen, *nach Abschluss von `D10/D11/E15/E16`*)
- **Proben:** `C13-B`, `A13-B`, `A8-neg`, `T8`, `T3-UI`
- **Begründung:** Alle 5 Proben laufen auf einem einzigen Charakterblatt-Basis-Save ohne Boden-, Map- oder Szenenwechsel und ohne jede Überschneidung mit dem laufenden `D10/D11/E15/E16`-Bündel. Schließt **`G03` (13/13)**, **`G04` (13/13)** und **`G06` (8/8)** vollständig nativ ab.

### Restwarteschlange (16 offene Kandidaten für spätere Bündel)
1. **Warteschlange Bündel 3a (Domäne A, `G01` Rest-Konvertierungen, 5 Proben, `map = 1`):** `P6`, `P9`, `P11`, `P13`, `P18`
2. **Warteschlange Bündel 3b (Domäne A, `G01` Grenzen & Sonder-IDs, 4 Proben, `map = 1`):** `P19`, `P20`, `P21`, `P26`
3. **Warteschlange Bündel 4 (Domäne B, `G14` Bewegung / Uhr / Hunger, 5 Proben, ohne Szene):** `M1`, `M2`, `M3`, `M4`, `M5`
4. **Warteschlange Bündel 5 (Domäne C, `G18` & `G21`, 2 Proben):** `K17` (ohne Szene), `B7` (aktive Bank-Szene `PP3BAN.IO`)

---

## 3. Aktualisierte Abdeckungstabelle `G01–G21` (Stand nach N137, inkl. `PD1–PD7`)

| Lücke | Thema (N134) | Testvertrag (Datei & Nachtrag) | Fallnummern | Nativ | Statisch | Pending | Gesamt |
|---|---|---|---|---:|---:|---:|---:|
| **`G01`** | Boden-Pickup `1..110` + `OBJET.IO` | `objet-pickup-test-contract.md` (N132) | `P1–P26` | 12 | 0 | 14* | 26 |
| **`G02`** | Boden-Drop `1..110`, Code `16`, `map != 1` | `drop-equip-test-contract.md` (N135) | `D1–D13` | 9 | 4 | 0 | 13 |
| **`G03`** | Benutzen / Verbrauchen (`L_03ccf`) | `use-alchemy-test-contract.md` (N136) | `C1–C13` | 12 | 1 | 0 | 13 |
| **`G04`** | Code-`16`-Alchemie, Verwerfen, Weltrezepte | `use-alchemy-test-contract.md` (N136) | `A1–A13` | 12 | 1† | 0 | 13 |
| **`G05`** | Ausrüstungsslots `11, 13, 14`, `-31`, Wrap | `drop-equip-test-contract.md` (N135) | `E1–E16` | 14 | 2 | 0 | 16 |
| **`G06`** | Party-Gold-Transfer (`signed16` o. Clamp) | `gold-tavern-test-contract.md` (N138) | `T1–T8` | 7 | 1 | 0 | 8 |
| **`G07`** | Porträt-Drop-Transfer & `-10`-Weiche | `remaining-gaps-test-contract.md` (N139) | `PD1–PD7` | 6 | 1 | 0 | 7 |
| **`G08`** | Türformen T1–T3 (`useOnDoorForm`) | `world-trigger-test-contract.md` (N133) | `W1–W7` | 7 | 0 | 0 | 7 |
| **`G09`** | Nische `17..22` (`nicheObject`, `map == 5`) | `world-trigger-test-contract.md` (N133) | `W20–W22` | 3 | 0 | 0 | 3 |
| **`G10`** | Zell-Trigger T5 (`B==71`) & T6 (`B==89`) | `world-trigger-test-contract.md` (N133) + **N137** | `W12–W16` | **5** | 0 | **0** | 5 |
| **`G11`** | Szenen-Trigger T7 (`scene == 9`) | `world-trigger-test-contract.md` (N133) | `W17–W18` | 2 | 0 | 0 | 2 |
| **`G12`** | Akteur-Übergabe Typ `30` (+Quirk) & `41` | `world-trigger-test-contract.md` (N133) | `W8–W11, W19` | 4 | 1 | 0 | 5 |
| **`G13`** | Sockel `mat 69` & Szenenmodus `L_00c3e` | `world-trigger-test-contract.md` (N133) | `W23–W27` | 0 | 5 | 0 | 5 |
| **`G14`** | Bewegung, Uhr, Hunger, Gift-Tick | `remaining-gaps-test-contract.md` (N139) | `M1–M6` | 1 | 5 | 0 | 6 |
| **`G15`** | Zauberbuch, `GESORT.IO`, Statusliste | `remaining-gaps-test-contract.md` (N139) | `S1–S9` | 9 | 0 | 0 | 9 |
| **`G16`** | Taverne Schlafen / Rasten (`P_rast`) | `gold-tavern-test-contract.md` (N138) | `K1–K6` | 5 | 1 | 0 | 6 |
| **`G17`** | Taverne & `FRISE` Rekrutierung | `gold-tavern-test-contract.md` (N138) | `K7–K11` | 5 | 0 | 0 | 5 |
| **`G18`** | Party-Entlassung & Zweistufen-Tod | `gold-tavern-test-contract.md` (N138) | `K12–K17` | 5 | 1 | 0 | 6 |
| **`G19`** | Händler-Handel (`MARCHAND.IO`, `< -89`) | `remaining-gaps-test-contract.md` (N139) | `H1–H7` | 6 | 1 | 0 | 7 |
| **`G20`** | `VTEMPLE.IO` & `PPECHAP.IO` | `remaining-gaps-test-contract.md` (N139) | `V1–V5` | 5 | 0 | 0 | 5 |
| **`G21`** | Bank-Dienst (`PP3BAN.IO`, Q1–Q3) | `remaining-gaps-test-contract.md` (N139) | `B1–B7` | 6 | 1 | 0 | 7 |
| **Summe** | **21/21 Lücken abgedeckt** | **N132–N139 (inkl. N137)** | **174 Fälle** | **135** | **25** | **14** | **174** |

*\* `G01`: die 14 `pending`-Fälle sind zugleich statisch über N105 belegt.*  
*† `A13`: gemischt (Fall A nativ N94, Fall B `HP <= 0` statisch N71/N89).*
