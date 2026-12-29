# Ishar 1 — Vertrag für die Beziehungsmatrix `Save 4003` (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`FRISE.IO` `3bd158963fda`, `ITAVERNE.IO` `f3bed78c5fb9`, `TEXTIN.IO` `d1f987bc6e74`, `GERDEP.IO` `8b3f93c1acf8`, `PARAM.IO` `f42ea12ceffa`, `MAIN.IO` `27c5834de005`). Keine Aussage über andere Editionen oder Plattformen.
- **Abnahmegrenze:** Rein statische Bytecode- und Save-Layout-Analyse über sämtliche `.IO`-Skripte im Profil. Es gilt eine strikte **Ishar-1-SAV-Schreibsperre**; es wurden keine Spielstände geschrieben und keine native Laufzeit-Abnahme durchgeführt. Keine Originalnamen, keine Original-Matrix- oder Stammdatenwerte, keine Originaltexte.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode und Save-Sequenz belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Adress-Klarstellung (`known`):** Die `5 × 5`-Beziehungsmatrix liegt im RAM bei **`MAIN 0x377e`** und im Save bei **`Save 4003 + 5a + b`** (`25 × s8`, `MAIN.IO 0x0497c`). `MAIN 0x166c` (`Save 733 + c`, `5` Bytes) ist ein slotbezogenes Attribut, das zusammen mit `0x3eb2` in die Initialformel für `0x377e` eingeht.

---

## 1. Alle Schreibpfade auf `0x377e` (`Save 4003 + 5a + b`)

**Status:** `known` (vollständiger Scan aller `.IO`-Skripte nach `0x377e`).  
**Abnahmegrenze:** Rein statisch; keine native Laufzeit-Abnahme.

| # | Ereignis / Skript | PC | Zielzelle(n) | Delta / Wert | Clamp | Symmetrie | Status |
|---:|---|---|---|---|---|---|---|
| **1** | Neues Spiel (`PARAM.IO` `f42ea12ceffa`) | `0x007a7` | `0x377e[0..4][0..4]` | `= 0` | — | symmetrisch | `known` |
| **2** | `FRISE`-Start (`FRISE.IO` `3bd158963fda`) | `0x001c4` | `0x377e[0][0]` (`Save 4003`) | `= 4` | — | Diagonale | `known` |
| **3** | Aufnahme (`FRISE.IO L_0143e`) | `0x0149f`, `0x014b9` | `0x377e[j][s]` und `0x377e[s][j]` für alle lebenden `j` | Initialformel (§3) | **kein Clamp** | **symmetrisch** (`[j][s]` vor `[s][j]`) | `known` |
| **4** | Attentat auf Gruppenmitglied (`FRISE.IO L_0199c`) | `0x01ac8`, `0x01af9`, `0x01b2a`, `0x01b5b` | `0x377e[j][a]` für alle lebenden Zeugen `j != a` | `+2` / `-1` / `+1` / `-2` (s. u.) | **kein Clamp** (`s8`) | **asymmetrisch** (nur `[j][a]`) | `known` |
| **5** | Eigenbeschuss / Treffer auf Mitglied (`FRISE.IO L_06321`) | `0x06493` | `0x377e[j][a]` (`j` getroffen, `a` Akteur) | **`-1`** | **kein Clamp** (`s8`) | **asymmetrisch** (nur `[j][a]`) | `known` |

### 1.1 Attentats-Regeln und Write-Reihenfolge (`FRISE.IO L_0199c`, `0x019c3..0x01b95`, `known`)

Mit Täter `a = dirb(0x11)` und Opfer `t = dirb(0x13)` (Vorbedingungen: `t != -1`, `Klasse[t] != -1`, `HP[t] > 0`, `t != a`):

1. **Opfer-Writes vor Matrix-Update:** Entfernt `t + 1` aus Formationsraster `0x364c` (`Save 3758..3782`), setzt `HP[t] = 0` (`Save 468 + 2t`), bei `NPC-ID[t] == 27` `Save 20..21 = -1` (`0x41e4`), setzt `NPC-ID[t] = -1` (`Save 4028 + t`), ruft `L_06c57` (`L_06dbe`), sendet Signal `22` an `BUSTE`, ruft `L_04efa`.
2. **Zeugen-Schleife (`j = 0..4`, Gate `HP[j] > 0 && Klasse[j] != -1 && j != a`):**
   - `rel[j][a] > 0 && rel[j][t] <= 0` → **`rel[j][a] += 2`** (`0x01ac8`)
   - `rel[j][a] > 0 && rel[j][t] > 0` → **`rel[j][a] -= 1`** (`0x01af9`)
   - `rel[j][a] <= 0 && rel[j][t] <= 0` → **`rel[j][a] += 1`** (`0x01b2a`)
   - `rel[j][a] <= 0 && rel[j][t] > 0` → **`rel[j][a] -= 2`** (`0x01b5b`), gefolgt vom Vergeltungs-Check (`0x01b68`, §2.1).

### 1.2 Eigenbeschuss-Write-Reihenfolge (`FRISE.IO L_06321..0x064fa`, `known`)

Trifft Akteur `a = dirb(0x11)` ein Mitglied `j = dirb(0x22)` im Raster:
1. `HP[j] -= (rnd(5) + 1)` (`0x0644e`, `Save 468 + 2j`),
2. `0x3cee[j][0..4] = 0` (`0x0645e`, `Save 4713 + 5j + k`),
3. falls `HP[j] < 0`: Clamp `HP[j] = 0` (`0x06489`),
4. **`0x377e[j][a] -= 1`** (`0x06493`, `Save 4003 + 5j + a`, asymmetrisch, ohne Clamp).

### 1.3 Ereignisse ohne Schreibzugriff auf `0x377e` (`known`)

Entlassung (`FRISE L_0176c`), Abstimmungen, Taverne (`ITAVERNE.IO`), Dialog (`TEXTIN.IO`), Bewegung/Zeit (`GERDEP.IO`), regulärer Tod (`L_06c57`/`L_00a37`), Hilfe/Schutz (`FRISE L_01be5`) und Geschenke/Handel schreiben `0x377e` **nicht**.

---

## 2. Schwellen für Desertion, Vergeltungs-Angriff und Verweigerung (`known`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch.

| # | Effekt | Skript & PC | Schwelle auf `0x377e` | Folge-Writes & Signale |
|---:|---|---|---|---|
| **1** | **Sofort-Vergeltungs-Attentat** | `FRISE.IO` `0x01b68..0x01b85` | Im 4. Attentats-Zweig nach `-2`: **`rel[j][a] < -2`** (`<= -3`) | Rollentausch (`t := a`, `a := j`), Sprung nach `L_019c3`: Zeuge `j` **tötet Täter `a` sofort** (inkl. erneuter Zeugen-Schleife). |
| **2** | **Desertion nach Rasten** | `ITAVERNE.IO` `0x006e7..0x008ba` | Erster besetzter Slot `i`, für den **kein** anderer besetzter Slot `j != i` **`rel[i][j] > -2`** hat (alle `<= -2`); zusätzlich `rnd(3) == 0`-Sonderpfad für NPC-IDs `{21, 28, 15, 10}` | Diebstahl (je 1 Slot `k ∈ 0..8` mit `-57 < Code < -19` → `0` bei jedem `j != i`), dann `Klasse[i] = 1`, `HP[i] = 0`, `NPC-ID[i] = -1`, `BUSTE` Signal `22`, gefolgt von `FRISE L_00a37`/`L_00a76` (`Klasse = -1`, Gold `= 0`, Raster/Timer `= 0`). |
| **3** | **Aktions-Verweigerung (`L_01be5`)** | `FRISE.IO` `0x01c19..0x01c41` | **`rel[a][t] < -1`** (`<= -2`) | Meldung `-3`, **0 Save-Writes** (sonst `0x3cee[t][a] = 1` bzw. `+1 HP` und `0x3cee[t][t] = 1`). |
| **4** | **Entlassungs-Abstimmung** | `FRISE.IO` `0x017f5..0x018b1` | `rel[j][t] < 0` = Ja, `== 0` = Enthaltung, `> 0` = Nein | Entlassung bei `yes >= no` (0 Matrix-Writes). |
| **5** | **Dialog-Warnung (nur Anzeige)** | `TEXTIN.IO` `0x00536`, `0x005f3` | `rel[a][b] < -1` (Paar) bzw. kein `rel[a][b] > -2` (alle) | Nur Textausgabe, **0 Save-Writes**. |
| **6** | **Begegnungs-Auswahl (`GERDEP`)** | `GERDEP.IO` `0x00e4e` | Höchstes `rel[e][2c]` unter lebenden `e != 2c` (ohne NPC-IDs `{5, 11, 12, 21, 25, 29, 30}`) | Steuert Gebäude-Signal `17` / Meldung `-4`, **0 Matrix-Writes**. |

---

## 3. Initialwerte bei Aufnahme (`FRISE.IO 0x01439..0x014e0`, `known`)

- **Regel:** Bei Aufnahme in Slot `s` wird für jedes lebende Mitglied `j` (`Klasse[j] != -1 && HP[j] > 0`) berechnet:
  `val = T_379c[Klasse_j][Klasse_s] − 2 + 2 · T_3eb2[Attr166c_j][Attr166c_s] − |Attr16cc_j − Attr16cc_s|`
- **Tabellen & Quellen (ohne Originalwerte):**
  - `MAIN 0x379c` (`19 × 19` Bytes, von `MAIN.IO 0x04608` geladen, nicht im Save),
  - `MAIN 0x3eb2` (`7 × 7` Bytes, nicht im Save),
  - Slot-Felder `0x1664` (`Save 728 + c`), `0x166c` (`Save 733 + c`), `0x16cc` (`Save 778 + c`).
- **Write-Reihenfolge & Quirk (`known`):** Schreibt `val` zuerst in `Save 4003 + 5j + s` (`0x0149f`), dann symmetrisch in `Save 4003 + 5s + j` (`0x014b9`). Quirk: In der vorgelagerten Rekrutier-Abstimmung (`0x0121e`) werden `0x166c`/`0x1ebe` vor dem Zugriff auf `0x3eb2` um `−1` verschoben; beim Schreiben der Matrix (`0x01473`) fehlt das `−1`.

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Andere Save-Adresse:** Ishar 1 `Save 4003 + 5a + b` (`0x377e`, `25 × s8`) vs. Ishar 2 `Save 7356 + 5a + b`.
2. **Kein `-10`-Straf-Write bei Entlassung (`L_0194b` fehlt):** Entlassung und Abstimmungen ändern in Ishar 1 `0x377e` nicht.
3. **Attentat (`+2 / -1 / +1 / -2`) ohne Clamping + Sofort-Vergeltung (`< -2`):** Im 4. Fall führt `rel[j][a] < -2` unmittelbar zum rekursiven Vergeltungs-Attentat (`L_019c3`).
4. **Eigenbeschuss (`-1` in `0x06493`):** Asymmetrischer Abzug nur auf `rel[j][a]`, ohne Clamping.
5. **Startup-Initialisierung:** `FRISE.IO 0x001c4` setzt `0x377e[0][0] = 4`.

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show d4fa015:<pfad>` geprüft; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statische Inspektion; keine Builds, keine Tests, keine native Abnahme.

- `src/lib/ishar/ishar1-save-layout.ts` liest `Save 4003` (`0x377e`, 25 Bytes) als rohen Block; es gibt im Kit `d4fa015` **keine** Ishar-1-Laufzeit-Abbildung für Initialisierung, Attentats-Deltas, Vergeltung, Eigenbeschuss oder Desertions-Schwellen.

---

## 6. Synthetische Testfälle (direkt nachbaubar)

Alle Werte rein synthetisch im `5216`-Byte-Layout von `MAIN.IO` `27c5834de005`:

1. **TF-01 — Attentat, Fall 1–3 (`+2`, `-1`, `+1`, asymmetrisch, ohne Vergeltung):**
   - *Vorbedingung:* Täter `a = 0`, Opfer `t = 1` (`HP = 20`); lebende Zeugen `j = 2` (`rel[2][0] = 1, rel[2][1] = 0`), `j = 3` (`rel[3][0] = 2, rel[3][1] = 3`), `j = 4` (`rel[4][0] = 0, rel[4][1] = -1`).
   - *Erwartung:* Opfer `1` tot (`Save 470..471 = 0`, `Save 4029 = -1`, Raster `= 0`); **`Save 4013 = 3`** (`rel[2][0] += 2`), **`Save 4018 = 1`** (`rel[3][0] -= 1`), **`Save 4023 = 1`** (`rel[4][0] += 1`); Gegenrichtungen `rel[0][2..4]` unverändert.
2. **TF-02 — Attentat, Fall 4 (`-2`) mit sofortiger Vergeltung (`< -2`):**
   - *Vorbedingung:* Täter `a = 0` (`HP = 30`), Opfer `t = 1` (`HP = 20`), lebender Zeuge `j = 2` mit `Save 4013 = -1` (`rel[2][0] <= 0`) und `Save 4014 = 2` (`rel[2][1] > 0`).
   - *Erwartung:* `Save 4013` sinkt auf **`-3`** (`< -2`) → Vergeltungstrigger `0x01b68` springt nach `L_019c3` mit neuem Täter `2` und Opfer `0` → **`Save 468..469 = 0`** (`HP[0] = 0`), **`Save 4028 = -1`** (`NPC-ID[0] = -1`).
3. **TF-03 — Eigenbeschuss (`FRISE 0x06493`, `-1` asymmetrisch):**
   - *Vorbedingung:* Akteur `a = 0`, getroffenes Mitglied `j = 1` (`HP = 10`, `Save 4008 = 0`, `Save 4004 = 2`).
   - *Erwartung:* `Save 470..471` sinkt um `1..5`, `Save 4718..4722 = 0`, **`Save 4008 = -1`** (`rel[1][0] -= 1`); **`Save 4004` bleibt `2`** (`rel[0][1]` unverändert).
4. **TF-04 — Schutz-/Hilfe-Verweigerung (`FRISE 0x01c19`, `< -1` vs. `== -1`):**
   - *Fall A:* `Save 4004 = -2` (`rel[0][1] < -1`) → Meldung `-3`, **0 Save-Writes**.
   - *Fall B:* `Save 4004 = -1` (`rel[0][1] == -1`) → Gate passiert, `0x3cee` wird gesetzt.
5. **TF-05 — Desertion nach Rasten (`ITAVERNE.IO 0x0075f`, alle `<= -2` vs. ein Wert `> -2`):**
   - *Fall A:* Slot `1` besetzt, einziger anderer Slot `0`, `Save 4008 = -2` (`rel[1][0] <= -2`, nicht `> -2`) → Slot `1` desertiert (Diebstahl + `Klasse = 1, HP = 0, NPC-ID = -1` → `FRISE L_00a76`).
   - *Fall B:* `Save 4008 = -1` (`> -2`) und `rnd(3) != 0` → **keine** Desertion (0 Desertions-Writes).
6. **TF-06 — Entlassung schreibt Matrix nicht:**
   - *Vorbedingung:* Slot `0` stimmt gegen Slot `1` (`Save 4004 = -3`, `yes >= no`).
   - *Erwartung:* Slot `1` wird per `L_00a76`/`L_06dbe` geräumt; alle 25 Bytes `Save 4003..4027` bleiben **unverändert**.
