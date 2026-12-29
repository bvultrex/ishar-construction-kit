# Ishar 2: Bündel 4B (`M2`, `M3-A`, `M3-B`) & Bündel 5a (`K17`) — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Grundlage:** Patch-Rezepte `N142` (`ishar2-probe-patch-recipes.md`).  
**Evidenzklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nicht belegt).  
**Referenzbasis:** Unmodifizierte Ausgangswerte liegen ausschließlich intern unter `SW-WSX-1` und `SW-WSX-2`; sämtliche synthetischen Testwerte sind als **mit Patch** gekennzeichnet. Gold, Preise, Gates und Rüstung sind nur symbolisch dargestellt (`(T_1, E_1)`, `G`, `P`, `S_min`, `±Δ`); keine Item-Namen, keine Originaltexte, keine Story- oder Szenenbeschreibungen.

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `GERDEP.IO` | `58d2c57ff3eb` | Kollision `A < 0` (`0x00640..0x007de`), Hungerzähler `dirb(0x1d)` (`0x001ba..0x001cb`), Schlaf-Gate `0x00b7c..0x00ba9` (`0x2e26`), `map == 4`-Schutz `0x00bbe..0x00c14` (`0x4c7e`) & Todesfalle `L_012ce` |
| `FRISE.IO` | `27117c124caf` | Positions-Cache `0x0024b..0x00251` (`dirb(0x67/0x68)`), Räumungs-Trigger `0x00a81 -> L_00ae1/L_00ae6 -> L_00c12` |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 3/5/7/9`, `67/69`, `996+2c`, `1006+2c`, `1026+2c`, `1186..1195`, `1276+c`, `1301/1326`, `1476+c`, `7111..7135`, `7734..7738`) |
| `CONT4.FIC` | `94e06e00be5c` | Karte `map = 4` (`X*60 + Y`), sichere Nicht-Todesfallen-Zelle `(X = 43, Y = 8)` mit `A != 0` und `B > 87` |

---

## 2. Zusammenfassung der vier Proben (`known`, alle Start-Saves mit Patch)

| Probe | Start → Ziel (mit Patch) | Geprüfte Bedingung | Native Beobachtung (`In -> N`) | Gegenprobe | Reload `N -> R` | Status |
|---|---|---|---|---|---|---|
| **M2** | `WSXA` (`5f28600c0749`) → `WSXAA` (`0849c607f7ef`) | `map = 1`, Frontzelle `A = -1`, `Save 67/69 = 1`, `Save 1301 = 1, 1326 = 4`, 5× Vorwärts | **0 Positions-Writes** (`Save 3/5` unverändert), **`Save 1326: 4 -> 3`** (blockierte Translationen erhöhen `dirb(0x1d)`) | `Save 67` und `Save 69` bleiben `1` | `WSXAAR` (`76ba178a7696`): **0 Fachwrites** | `known` |
| **M3-A** | `WSXB` (`fd5e19e18e94`) → `WSXBA` (`ef30dc49ddf7`) | `map = 1`, freie Frontzelle, `Save 1186..1195 = 5 × 200` (`0x2e26 != 0`), 1× Vorwärts | **0 Positions-Writes** (`Save 3/5` unverändert trotz freier Frontzelle; Timer zählt live `200 -> 163`) | `WSXC` → `WSXCA` (`b3a6aa133039`, `Save 1186..1187 = 0` für `c0`): Schritt gelingt (`Save 3: X_0 -> X_0 + 1`, `+1`) | `WSXBAR` (`e31574ce0dff`): **0 Fachwrites** | `known` |
| **M3-B** | `WSXD` (`0ab8436d084b`) → `WSXDA` (`13f97de007e5`) | `map = 4`, `(43, 9, dir = 1)` vor `(43, 8)` mit **`A != 0, B > 87`**, `Save 7734..7738 = 0`, 1× Vorwärts | Meldung `51` erscheint, **0 Positions-Writes** (`Save 3/5` unverändert, keine Todesfalle `L_012ce`) | `WSXE` → `WSXEA` (`c7d239005094`, `Save 7734..7738 = 1`): Schritt erlaubt (`Save 5: 9 -> 8`) | `WSXDAR` (`5049aa6da710`): **0 Fachwrites** | `known` |
| **K17** | `WSXF` (`702e0270df56`) → `WSXFA` → `WSXFG` → `WSXFB` (`acfaef8c9de2`) | `c1 HP = 0`, `c1`-Gold `(T_1, E_1)`, `Save 1277 = C_1` (`!= 255`), `Save 1477 = -1`, `Save 7112 = F_1` (`!= 0`) | **Laden ohne Schritt (`WSXFA`) räumt nicht**; erst 1 Vorwärtsschritt (`WSXFB`): **`Save 1277: C_1 -> 255`** (`-1`), `c1`-Gold **`(T_1, E_1) -> (0, 0)`**, **`Save 7112: F_1 -> 0`**, `Save 8035: A_aux -> 0` | 2 reine Drehungen (`WSXFG`): **0 Fachwrites** | `WSXFBR` (`23d60d8b7889`): **0 Fachwrites** | `known` |

---

## 3. Detailbefunde (`known`)

### 3.1 `M2` — Wandkollision `A < 0` + Hungerzähler-Inkrement (Basis `SW-WSX-1`, mit Patch)
- **Statisch (`GERDEP.IO 0x001ba..0x001cb`, `0x00640..0x007de`, `58d2c57ff3eb`):** `dirb(0x1d)` wird nach jeder Translation inkrementiert, auch wenn `dirb(0x16) == 0` die Bewegung gegen `A < 0` blockiert; Achsen-Marker `Save 67/69` (`0x5077`/`0x50a4`) werden nur bei erfolgreicher Bewegung genullt.
- **Nativ (`WSXA -> WSXAA`, `0849c607f7ef`):** Auf `map = 1` vor Nordwand `A = -1` lieferten 5× Vorwärts **0 Positions-Writes** (`Save 3/5` unverändert), unverändertes `Save 67 = 1, Save 69 = 1` und exakt **`Save 1326: 4 -> 3`**. Reload `WSXAAR` (`76ba178a7696`): **0 Fachwrites**.

### 3.2 `M3-A` — Schlaf-/Handlungsunfähigkeits-Gate `Save 1186..1195 != 0` (Basis `SW-WSX-1`, mit Patch)
- **Statisch (`GERDEP.IO L_00b7c..L_00ba9`, `58d2c57ff3eb`):** Vor jeder Bewegung prüft `0x00b96` für alle lebenden Slots `c = 0..4` (`class != -1, HP > 0`) `omainti(0x2e26) == 0`; ist kein lebender Slot frei (`!= 0`), bleibt `dirb(0x16) = 0`.
- **Nativ (`WSXB -> WSXBA`, `ef30dc49ddf7`):** Mit `Save 1186..1195 = 5 × 200` (während Laufzeit auf `163` heruntergezählt) blockierte das Gate trotz freier Frontzelle (**0 Positions-Writes**). Gegenprobe `WSXC -> WSXCA` (`b3a6aa133039`, nur `Save 1186..1187 = 0` für `c0`): Schritt gelang sofort (`Save 3: X_0 -> X_0 + 1`, `+1`). Reload `WSXBAR` (`e31574ce0dff`): **0 Fachwrites** (erwarteter Live-Countdown `163 -> 129`).

### 3.3 `M3-B` — Kartenschutz `map == 4`, `B > 87`, `Save 7734+c == 0` (Basis `SW-WSX-2`, mit Patch)
- **Statische Vorprüfung (`CONT4.FIC 94e06e00be5c`, `GERDEP.IO 0x00bbe..0x00c14` & `L_012ce`):** Auf `CONT4.FIC` existiert genau ein sicheres Zellenpaar mit Ziel `B > 87` **und `A != 0`** (vermeidet die `A == 0`-Todesfalle `L_012ce`): Start `(43, 9, dir = 1)` (sichere Nachbarzelle) → Ziel `(43, 8)` (`A != 0, B > 87`). `GERDEP.IO 0x00bd8` prüft für alle lebenden Slots `0x4c7e[c] == 0` (`Save 7734+c`), löst bei Treffer Meldung `51` (`clive 0x0012`) aus und blockiert (`dirb(0x16) = 0`).
- **Nativ (`WSXD -> WSXDA`, `13f97de007e5`):** Mit `Save 7734..7738 = 0` erschien Meldung `51` bei **0 Positions-Writes** (nur 2 Uhrbytes im Diff). Gegenprobe `WSXE -> WSXEA` (`c7d239005094`, `Save 7734..7738 = 1`): Schritt gelang (`Save 5: 9 -> 8`), alle 5 Slots blieben am Leben. Reload `WSXDAR` (`5049aa6da710`): **0 Fachwrites** (nur 3 Uhrbytes).

### 3.4 `K17` — Tavernen-Desertion-Nachzug & Prüfung `L_00ae6` beim Laden (Basis `SW-WSX-1`, mit Patch)
- **Statischer Befund zu `L_00ae6` beim Laden (`FRISE.IO 0x0024b..0x00251` & `0x00a81 -> L_00ae1/L_00ae6`, `27117c124caf`):** Beim Start von `FRISE.IO` initialisieren `0x0024b..0x00251` den Positions-Cache `dirb(0x67) = 0x2ab4` und `dirb(0x68) = 0x2ab5`. In der Hauptschleife ruft `0x00a81` `L_00ae1 -> L_00ae6` nur dann auf, wenn `0x2ab4 != dirb(0x67) || 0x2ab5 != dirb(0x68) || 0x4aa0 == 1`. Beim Laden eines Saves mit identischer Position `(X, Y)` löst `L_00ae6` daher **nicht** aus.
- **Native Prüfung beim Laden (`WSXF -> WSXFA`, `408bc488c812`, ohne Schritt):** **0 Fachwrites** auf `c1`-Felder (`Save 1277 = C_1`, `c1`-Gold `(T_1, E_1)`, `Save 7112 = F_1` blieben unverändert).
- **Gegenprobe (`WSXFA -> WSXFG`, `d58fb622ff31`, 2 Drehungen):** **0 Fachwrites** (nur 3 Uhrbytes).
- **Schritt-Auslösung (`WSXFG -> WSXFB`, `acfaef8c9de2`, 1 Vorwärtsschritt):** `Save 3: X_0 -> X_0 + 1` (`+1`) triggert `L_00ae6 -> L_00c12`: **`Save 1277: C_1 -> 255` (`-1`)**, `c1`-Gold **`(T_1, E_1) -> (0, 0)`**, **`Save 7112: F_1 -> 0`** und Hilfsbyte `Save 8035: A_aux -> 0`. Reload `WSXFB -> WSXFBR` (`23d60d8b7889`): **0 Fachwrites**.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Probe | Original nativ (DOSBox-X, `known`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| **M2** (`A < 0` + `dirb(0x1d)`) | Blockierte Translationen erhöhen `dirb(0x1d)` (`Save 1326: 4 -> 3`), `Save 67/69` bleiben `1` | Kein `GERDEP.IO`-Hungerzähler (`dirb(0x1d)`) in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **M3-A** (`Save 1186..1195`) | Alle lebenden Slots `0x2e26 != 0` blockieren Bewegung global; 1 freier Slot hebt Sperre auf | Kein `0x2e26`-Schlaf-Gate in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **M3-B** (`map == 4, B > 87, 0x4c7e`) | `Save 7734+c == 0` blockiert mit Meldung `51`; `== 1` erlaubt Schritt | `src/lib/ishar/cont-grid.ts:124` dokumentiert explizit: `Not modelled: ... map 4 B > 87 with member flag 0x4c7e == 0` | **Dokumentierte Lücke** |
| **K17** (`L_00ae6 -> L_00c12`) | Läuft nicht beim Laden bei unveränderter Position und nicht beim Drehen; räumt erst bei Positionswechsel (`1277 -> -1`, Gold `-> 0`, `7112 -> 0`) | `src/lib/ishar/original-formation.ts:3,6` kennt `ORIGINAL_FORMATION_OFFSET = 7111`; kein `FRISE.IO L_00ae6/L_00c12`-Räumungshandler in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |

---

## 5. Abnahmegrenzen, Integrität und Checks

- **Abnahmegrenzen:** Alle vier Proben liefen isoliert mit jeweils eigenem DOSBox-X-Neustart (`Reset`) auf synthetischen Einzelpatches. Bei `K17` galt die Nicht-Auslösung beim Laden für unveränderte Position `(X, Y)` gegenüber `dirb(0x67/0x68)`. Im Kit erfolgte ausschließlich ein statischer Code-Abgleich gegen Commit `d4fa01598c68`.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** `4/4` (`WSXAAR`, `WSXBAR`, `WSXDAR`, `WSXFBR`) mit jeweils **0 Fachwrites**.
- **Ungültige Versuche:** `0` (keine Kämpfe ausgelöst).
- **Originale:** Alle `311` Dateien vor und nach dem Lauf per SHA256 geprüft (`diff` leer); Kit-Arbeitsbaum unverändert.
