# Ishar 2 – Statische Patch-Rezepte für die Restwarteschlange (`Bündel 3a, 3b, 4, K17` + `B7`-Notiz)

Stand: rein statische Vorbereitung (kein Emulator-Lauf, keine SAV-Writes, keine Commits, keine Produkt- oder Vertragsänderungen). Alle Werte sind vollständig synthetisch; Preise sind ausschließlich symbolisch. Keine Item-, Akteur-, NPC- oder Figurennamen, keine Originalwerte, keine Original-Pixelassets.

**Grundlagen:** `objet-pickup-test-contract.md` (N132), `movement-clock-hunger-contract.md` (N101), `gold-tavern-test-contract.md` (N138), `remaining-gaps-test-contract.md` (N139), `ishar2-native-probe-queue.md`, `other-trade-service-contract.md` (N68) sowie die native Patch-Methodik aus `objet-pickup-native.md` (N127), `ground-drop-pickup-native.md` (N100), `world-trigger-followup-native.md` (N137) und `bank-pp3ban-native.md` (N72).

---

## 0. Allgemeine Lauf- & Messkonvention (alle Rezepte)

- **Save-Format:** 8359-Byte-Ishar-2-Save (`Header 0x00, 0x02`). Alle Mehrfachbyte-Wörter sind **BE16 (`signed16`)**; Einzelbyte-Felder sind **1 B (`uint8` bzw. `int8`)**.
- **Relative Ortsangaben:** Party steht auf synthetischer Ausgangszelle `(r, c)` mit Blickrichtung `facing ∈ {1..4}` (`Save 3 = r`, `Save 5 = c`, `Save 7 = facing`, `Save 9 = map`); Frontzelle ist `(r_f, c_f)` gemäß `facing` (`1: (r, c-1)`, `2: (r+1, c)`, `3: (r, c+1)`, `4: (r-1, c)`).
- **Reload-Check:** Nach jedem Lauf `N` in neuem Slot speichern, Emulator neu laden und als Kontrollsave `R` speichern; fachlicher Diff `N -> R` muss **0 Fachwrites** ergeben (Uhr-/Tick-Bytes `Save 44..49` außerhalb der Uhrprobe ausgenommen).
- **Generisches Abbruchkriterium (alle Proben):** Unerwarteter Kampf-Trigger, Absturz/Freeze, abweichender `Save 9` (`map`) oder `Save 19` (`scene`), oder Fachwrites im Reload `N -> R` → Lauf verwerfen, mit sauberem Basis-Save neu ansetzen.

---

## 1. Bündel 3a – `G01` `OBJET.IO`-Restkonvertierungen (`P6`, `P9`, `P11`, `P13`, `P18`)

**Gemeinsame Anforderungen an das Basis-Save (`B3A-BASE`):**
- Karte `map = 1` (`Save 9 = 1`), Außenbereich ohne aktive Innenraum-Szene, keine gegnerische Entität auf `(r, c)` oder `(r_f, c_f)`.
- Mindestens `c0` lebendig (`HP > 0`, `class != -1`), Charakterblatt geschlossen, Cursor leer.
- Basis-Clearing (einmalig im Basis-Template): `Save 1036..1055 = 0` (`c0` Inventar `s0..s9`), `Save 7629..7648 = 0` (`c0` Stapelzähler), `Save 14..17 = 0` (Goldbeutel-Zwischenspeicher).
- **Bündelbarkeit:** Alle 5 Proben nutzen **disjunkte Boden-Indizes** (`id ∈ {15, 24, 30, 60, 81}` → 0 Offset-Überschneidungen). Zwischen den Einzelproben erfolgt ein **Reset auf `B3A-BASE`** (nur jeweils die eigene `id` liegt auf `(r_f, c_f)`, damit sich Bodensprites auf derselben Frontzelle nicht verdecken).

### Rezept `P6` (`id = 15 -> -58, q = 1`)
- **Patch-Liste (auf `B3A-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `351` (`336+15`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 15` |
  | `551` (`536+15`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 15` |
  | `751` (`736+15`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8054` (`8039+15`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Bodenobjekt auf Frontzelle `(r_f, c_f)` → Linksklick auf Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Bereits `known` (statisch N105):* 3-Feld-Bodenlöschung (`351/551/751 -> 0`), `8054` bleibt `3`.
  - *Offen / zu messen (nativ):* Konvertierung `id = 15 -> -58` (`Save 1036..1037 = 0xffc6`) und Stapelzähler `Save 7630: 0 -> 1`.
  - *Gegenprobe:* `Save 7629` und `Save 7631..7648` bleiben `0`; `Save 8054 == 3`.
  - *Abbruchkriterium:* Kein Bodensprite auf `(r_f, c_f)` sichtbar oder Cursor bleibt leer.

### Rezept `P9` (`id = 24 -> -18`)
- **Patch-Liste (auf `B3A-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `360` (`336+24`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 24` |
  | `560` (`536+24`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 24` |
  | `760` (`736+24`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8063` (`8039+24`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Bodenobjekt `(r_f, c_f)` → Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Bereits `known`:* `360/560/760 -> 0`, `8063` bleibt `3`.
  - *Offen / zu messen:* `Save 1036..1037 -> -18` (`0xffee`), **0 Stapel-Writes** in `Save 7629..7648`.
  - *Gegenprobe:* Alle `Save 7629..7648 == 0`.
  - *Abbruchkriterium:* Konvertierung liefert Stapel-Write oder anderen Code.

### Rezept `P11` (`id = 30 -> -51, q = 1`)
- **Patch-Liste (auf `B3A-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `366` (`336+30`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 30` |
  | `566` (`536+30`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 30` |
  | `766` (`736+30`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8069` (`8039+30`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Bodenobjekt `(r_f, c_f)` → Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Bereits `known`:* `366/566/766 -> 0`, `8069` bleibt `3`.
  - *Offen / zu messen:* `Save 1036..1037 -> -51` (`0xffcd`), `Save 7637` (`7629 + 8`): `0 -> 1`.
  - *Gegenprobe:* Übrige `Save 7629..7648` bleiben `0`.
  - *Abbruchkriterium:* Kein Stapel-Write auf `Save 7637`.

### Rezept `P13` (`id = 60 -> -10` + `Save 14..17 = (10, 0)`)
- **Patch-Liste (auf `B3A-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `396` (`336+60`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 60` |
  | `596` (`536+60`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 60` |
  | `796` (`736+60`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8099` (`8039+60`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Bodenobjekt `(r_f, c_f)` → **sofort** Zwischen-Speicherung (oder Porträt-Drop `c0` mit vorher notiertem `c0`-Gold) → Speichern (`N`) → Reload (`R`). *(Hinweis: Vor Porträt-Drop sind `Save 14..15 = 10, Save 16..17 = 0` im Speicher; nach Porträt-Drop `c0` steigen `Save 1006..1007` um `+10` und `Save 14..17` gehen auf `(0, 0)`.)*
- **Messung:**
  - *Bereits `known`:* `396/596/796 -> 0`, `8099` bleibt `3`.
  - *Offen / zu messen:* Goldbeutel-Weiche (`Save 14..15 -> 10`, `Save 16..17 -> 0` beim Pickup; bzw. `+10` Tausender auf `Save 1006..1007` bei Porträt-Drop, kein Inventarslot-Write).
  - *Gegenprobe:* `Save 1036..1055 == 0`, `Save 7629..7648 == 0`.
  - *Abbruchkriterium:* Item landet als Inventarcode statt Goldgutschrift.

### Rezept `P18` (`id = 81 -> 81`, unverändert über `61..80`)
- **Patch-Liste (auf `B3A-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `417` (`336+81`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 81` |
  | `617` (`536+81`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 81` |
  | `817` (`736+81`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8120` (`8039+81`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Bodenobjekt `(r_f, c_f)` → Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Bereits `known`:* `417/617/817 -> 0`, `8120` bleibt `3`.
  - *Offen / zu messen:* Ungewandelte Ablage `Save 1036..1037 -> 81` (`0x0051`), 0 Stapel-Writes.
  - *Gegenprobe:* Kein `oprnd`-Umwandlungszweig (`!= -90`, `!= -49`).
  - *Abbruchkriterium:* Ungewollte Umwandlung oder fehlende Hitbox.

---

## 2. Bündel 3b – `G01` Grenzen & Sonder-IDs (`P19`, `P20`, `P21`, `P26`)

**Gemeinsame Anforderungen an das Basis-Save (`B3B-BASE`):** Identisch zu `B3A-BASE` (`map = 1`, `c0` lebendig, `Save 1036..1055 = 0`, `Save 7629..7648 = 0`).
- **Bündelbarkeit:** Alle 4 Proben nutzen **disjunkte Boden-Indizes** (`id ∈ {110, 160, 152, 68}` → **0 Offset-Überschneidungen**). Reset auf `B3B-BASE` zwischen den Einzelproben.

### Rezept `P19` (`id = 110 -> 110`, obere Sichtbarkeitsgrenze)
- **Patch-Liste (auf `B3B-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `446` (`336+110`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 110` |
  | `646` (`536+110`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 110` |
  | `846` (`736+110`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8149` (`8039+110`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Bodenobjekt `(r_f, c_f)` → Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* `446/646/846 -> 0`, `8149` bleibt `3`, `Save 1036..1037 -> 110` (`0x006e`), 0 Stapel-Writes.
  - *Gegenprobe:* Keine Konvertierung; `Save 7629..7648 == 0`.
  - *Abbruchkriterium:* `id = 110` wird nicht gerendert oder lehnt Pickup ab.

### Rezept `P20` (`id = 160 -> 6`, `SOURIS`-Umsetzung vor `OBJET`)
- **Patch-Liste (auf `B3B-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `496` (`336+160`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 160` |
  | `696` (`536+160`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 160` |
  | `896` (`736+160`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8199` (`8039+160`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Sonderobjekt auf `(r_f, c_f)` → Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* `496/696/896 -> 0`, `8199` bleibt `3`, `Save 1036..1037 -> 6` (`0x0006`).
  - *Gegenprobe:* 0 Stapel-Writes (`Save 7629..7648 == 0`).
  - *Abbruchkriterium / Risiko:* `id = 160 > 110` wird außerhalb seines regulären Spawns ggf. nicht durch `AFFOBJ` gerendert → falls unsichtbar ohne Hitbox, als `setup-gated` dokumentieren statt erzwingen.

### Rezept `P21` (`id = 152 -> -15`, `SOURIS`-Umsetzung vor `OBJET`)
- **Patch-Liste (auf `B3B-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `488` (`336+152`) | 1 B (`uint8`) | `r_f` | Boden-`row` für `id = 152` |
  | `688` (`536+152`) | 1 B (`uint8`) | `c_f` | Boden-`col` für `id = 152` |
  | `888` (`736+152`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8191` (`8039+152`) | 1 B (`uint8`) | `3` (`!= facing`) | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf Sonderobjekt `(r_f, c_f)` → Porträt `c0` → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* `488/688/888 -> 0`, `8191` bleibt `3`, `Save 1036..1037 -> -15` (`0xfff1`), keine weitere `OBJET`-Umwandlung.
  - *Gegenprobe:* 0 Stapel-Writes.
  - *Abbruchkriterium / Risiko:* Wie `P20` (`id = 152 > 110` ggf. szene-/render-abhängig).

### Rezept `P26` (Ablehnung Pickup: `depth != 0`, `id = 68` 2 Zellen entfernt)
- **Patch-Liste (auf `B3B-BASE`):**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `404` (`336+68`) | 1 B (`uint8`) | `r_f2` (`2` Zellen voraus) | Boden-`row` außerhalb Frontzelle (`depth = 1`) |
  | `604` (`536+68`) | 1 B (`uint8`) | `c_f2` (`2` Zellen voraus) | Boden-`col` außerhalb Frontzelle |
  | `804` (`736+68`) | 1 B (`uint8`) | `1` | Boden-`map = 1` |
  | `8107` (`8039+68`) | 1 B (`uint8`) | `3` | Synthetischer `facing`-Restwert `F` |
- **Aktion:** Linksklick auf den Bodenbereich der Front-/Tiefenzelle bei leerem Cursor → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* **0 Fachwrites** (`404/604/804/8107` unverändert, `Save 1036..1055 == 0`, `Save 7629..7648 == 0`, Cursor bleibt leer).
  - *Gegenprobe:* Vorwärtsschritt auf `(r_f, c_f)` macht `id = 68` erst danach greifbar.
  - *Abbruchkriterium:* Pickup gelingt trotz `depth != 0`.

---

## 3. Bündel 4 – `G14` Bewegung, Kollision, Gates, Hunger & Uhr (`M1–M5`)

**Konflikt- und Bündel-Analyse (wichtig!):**
- `M1`, `M4` und `M5` laufen auf derselben freien geraden Strecke auf `map = 1` mit **vollständig disjunkten Patch-Offsets** → **Teil-Bündel 4A** (1 gemeinsamer Kombi-Patch möglich, Reset zwischen den Einzelproben).
- `M2` (Wand direkt voraus), `M3-A` (Schlaf-Gate `Save 1186+2c != 0`) und `M3-B` (Kartenschutz `map = 4`, Zelle `B == 90`) benötigen abweichende Kamerakoordinaten (`Save 3/5/7/9`) bzw. blockieren Schritte global → **Teil-Bündel 4B** (3 isolierte Einzelpatches mit Reset, **nicht** mit 4A in einen ungetrennten Patch mischen).

### Teil-Bündel 4A (`M1`, `M4`, `M5` — konfliktfreier Kombi-Patch auf freiem `map = 1`-Gang)

**Anforderungen an Basis-Save (`B4A-BASE`):** `map = 1`, gerade freie Strecke von mind. 5 Zellen vor `(r, c)`, `c0` lebendig (`HP > 10`, `class != -1`), alle `Save 1186..1195 = 0`, Charakterblatt geschlossen, Cursor leer.

#### Rezept `M1` (Vorwärts-Schritt & Hilfsbyte `Save 67/69`)
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `67` | 1 B (`uint8`) | `1` | Marker vor `row`-Wechsel (`MAIN 0x5077`) |
  | `69` | 1 B (`uint8`) | `1` | Marker vor `col`-Wechsel (`MAIN 0x50a4`) |
- **Aktion:** 1 Vorwärtsschritt (Pfeil vorwärts) → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Bereits `known` (statisch N101):* Achsenbyte `Save 3` bzw. `Save 5` um `±1`.
  - *Offen / zu messen:* Nullung des korrespondierenden Hilfsbytes (`Save 67 -> 0` bei `row`-Wechsel bzw. `Save 69 -> 0` bei `col`-Wechsel) und `afterStep`-Bytes (`Save 7576..7578`).
  - *Gegenprobe:* Nicht-geänderte Achse bleibt unverändert; `Save 44..47` nicht durch Schritt selbst gesprungen.
  - *Abbruchkriterium:* Schritt blockiert (dann falsche Ausgangszelle).

#### Rezept `M4` (Hunger-Abzug alle 5 Translationen)
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `1301` (`1301+0`) | 1 B (`uint8`) | `1` | Hunger-Teiler `Save 1301+c = 1` (jede 5er-Runde trifft) |
  | `1326` (`1326+0`) | 1 B (`uint8`) | `4` | Ausgangs-Nahrung `Food(c0) = 4` |
- **Aktion:** Exakt **5** Translationsbefehle (z. B. 5× vorwärts oder vor/zurück) → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* `Save 1326: 4 -> 3` nach dem 5. Translationsbefehl (Gegenprobe nach 4 Befehlen: noch `4`).
  - *Gegenprobe:* 5 Drehungen (links/rechts) verändern `Save 1326` **nicht**.
  - *Abbruchkriterium:* `Save 1326` sinkt bereits bei Schritt 1–4 oder gar nicht bei Schritt 5 (Hinweis auf anderen Zähler-Startwert beim Laden).

#### Rezept `M5` (Spieluhr-Stunden-/Tageswechsel & Tagesphase `Save 90`)
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `44..45` | 2 B (BE16) | `23` (`0x0017`) | Stunde `23` (1 Stunde vor Tageswechsel) |
  | `46..47` | 2 B (BE16) | `10` (`0x000a`) | Ausgangstag `10` |
  | `48..49` | 2 B (BE16) | `595` (`0x0253`) | Tick knapp unter Schwelle (`600` bzw. `1000`) |
  | `90` | 1 B (`uint8`) | `3` | Tagesphase Nacht (`Stunde >= 22`) |
- **Aktion:** Charakterblatt geschlossen halten, warten bis Tick die Schwelle überschreitet (bei `0x4fcc == 600` sofort, bei `1000` kurz weiterlaufen lassen) → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* `Save 48..49` wrapt auf `0..k`, `Save 44..45: 23 -> 0`, `Save 46..47: 10 -> 11`, `Save 90` bleibt `3` (Nacht `< 6`). Optional Folgetest bei `Save 44..45 = 7` → Wechsel auf `8` schaltet `Save 90: 2 -> 1`.
  - *Gegenprobe:* Bei offenem Charakterblatt inkrementiert `Save 48..49` nicht.
  - *Abbruchkriterium:* Uhr bleibt stehen (`0x51c6 == 0` in dieser Szene).

### Teil-Bündel 4B (`M2`, `M3-A`, `M3-B` — 3 isolierte Einzelpatches mit Reset)

#### Rezept `M2` (Kollision Ebene `A < 0` + Hungerzähler-Inkrement)
- **Anforderung Basis-Save:** Party steht auf `map = 1` direkt vor einer blockierenden Wandzelle (`Ebene A < 0`).
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `1301` | 1 B (`uint8`) | `1` | Hunger-Teiler `= 1` |
  | `1326` | 1 B (`uint8`) | `4` | Ausgangs-`Food(c0) = 4` |
- **Aktion:** 5× Vorwärts-Befehl gegen die Wand → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* `Save 3` und `Save 5` **unverändert** (0 Positions-Writes), aber `Save 1326: 4 -> 3` (belegt statisches N101-Verhalten: blockierte Translationen erhöhen trotzdem `dirb(0x1d)`!).
  - *Gegenprobe:* `Save 67/69` unverändert.
  - *Abbruchkriterium:* Party betritt die Wandzelle.

#### Rezept `M3-A` (Schlaf-/Handlungsunfähigkeits-Gate `Save 1186+2c != 0`)
- **Anforderung Basis-Save:** Wie `B4A-BASE` (freie Frontzelle vor `(r, c)`).
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `1186..1195` | 5 × 2 B (BE16) | je `50` (`0x0032`) | Setzt `MAIN 0x2e26 != 0` für alle 5 Slots `c = 0..4` |
- **Aktion:** 1 Vorwärts-Befehl sofort nach dem Laden (bevor Timer abläuft) → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* **0 Positions-Writes** (`Save 3`, `Save 5` unverändert trotz freier Frontzelle).
  - *Gegenprobe:* Mit `Save 1186..1187 = 0` für `c0` gelingt derselbe Schritt sofort.
  - *Abbruchkriterium:* Timer läuft vor Tastendruck auf `0` ab (dann Wert z. B. `200` wählen).

#### Rezept `M3-B` (Kartenschutz `map == 4`, Kandidat `B > 87`, `Save 7734+c == 0`)
- **Anforderung Basis-Save:** `map = 4` (`Save 9 = 4`), Party steht direkt vor einer Zelle mit `Ebene B == 90` (bzw. `> 87`), alle lebenden Slots haben `HP > 0`.
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `7734..7738` | 5 × 1 B (`uint8`) | je `0` | Schutzbyte `MAIN 0x4c7e = 0` für `c = 0..4` |
- **Aktion:** 1 Vorwärts-Befehl auf die `B == 90`-Zelle → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Offen / zu messen:* Meldung erscheint, **0 Positions-Writes** (`Save 3`, `Save 5` unverändert).
  - *Gegenprobe:* Mit `Save 7734..7738 = 1` für alle lebenden Slots ist der Schritt erlaubt.
  - *Abbruchkriterium:* Zelle hat `Ebene A == 0` (`L_012ce`-Todesfalle statt `B > 87`-Gate) → vorab Karte `CONT4` prüfen!

---

## 4. Bündel 5a – `G18` Nachzug Tavernen-Desertion (`K17`)

- **Anforderungen an das Basis-Save (`B5A-BASE`):** Wie `B4A-BASE` (`map = 1`, freie Frontzelle, `c0` lebendig mit `HP > 0`, `c1` belegt).
- **Bündelbarkeit:** Vollständig **konfliktfrei kombinierbar mit Teil-Bündel 4A** (`M1`, `M4`, `M5`), da `K17` ausschließlich Slot `c1`-Offsets und Formationsbyte `Save 7111..7135` patcht (0 Offset-Überschneidungen mit `M1/M4/M5`!).
- **Patch-Liste:**
  | Save-Offset | Breite / Endian | Synthetischer Wert | Zweck |
  |---|---|---|---|
  | `998..999` (`996+2*1`) | 2 B (BE16) | `0` (`0x0000`) | `HP(c1) = 0` (Zustand nach `TAVERNE 0x008ca`) |
  | `1008..1009` (`1006+2*1`) | 2 B (BE16) | `2` (`0x0002`) | Rest-Gold Tausender `c1` (`> 0`) |
  | `1028..1029` (`1026+2*1`) | 2 B (BE16) | `50` (`0x0032`) | Rest-Gold Einer `c1` (`> 0`) |
  | `1277` (`1276+1`) | 1 B (`int8`) | `2` (`!= -1`) | `class(c1)` noch gesetzt |
  | `1477` (`1476+1`) | 1 B (`int8`) | `0xff` (`-1`) | `ID(c1) = -1` (durch Desertion geräumt) |
  | `7112` (`7111+1`) | 1 B (`uint8`) | `2` | Synthetischer Formations-Marker für `c1` |
- **Aktion:** 1 Vorwärtsschritt (Positionswechsel löst `FRISE L_00ae6 -> L_00c12` aus) → Speichern (`N`) → Reload (`R`).
- **Messung:**
  - *Bereits `known` (statisch N80/N101):* `L_00ae6` triggert erst bei Positionswechsel (`row`/`col`-Änderung), nicht beim bloßen Drehen.
  - *Offen / zu messen:* `Save 1277 -> 0xff` (`-1`), `Save 1008..1009 -> 0`, `Save 1028..1029 -> 0`, Formations-Marker `Save 7112 -> 0`.
  - *Gegenprobe:* Reines Drehen (links/rechts ohne Schritt) lässt `Save 1277` und Gold `c1` unverändert.
  - *Abbruchkriterium:* Slot `c1` wird bereits vor dem Schritt beim Laden geräumt (dann Hinweis auf automatischen `L_00ae6`-Aufruf beim Szenenstart).

---

## 5. Kurz-Notiz zu `B7` (`G21` Bank `PP3BAN.IO`, kein Vollrezept)

- **Statischer Einstiegs-/Signalpfad (`known`, N68 `other-trade-service-contract.md`):**
  - `PP3BAN.IO` (`77346579e5ae`, Modul-ID `0x0055`) wird vom Innenraum-Dispatcher in **`MAIN.IO`** geladen und aktiviert: `0x0302d: cload 0x0055` → `0x0303e: clive 0x0055`, mit Übergabe `odirb(0x09) = 37` und **`odirb(0x0d) = olocb(0x51bc)`**.
  - **Fall A (`T6`, Ablehnung bei 0 Gold):** Regulärer Bank-Eintritt (Vorwärtsschritt in die Bank-Innenzelle wie in N72 `bank-pp3ban-native.md`) mit gepatchten `Save 54..57 = 0` (Bank `0.000`) und `Save 1006..1035 = 0` (Party `0.000`) → Ein- und Auszahlen gesperrt, Verlassen = 0 Writes.
  - **Fall B (`T7`, Sonderpfad `Save 88`):** Erfordert beim `MAIN.IO 0x0303e`-Aufruf den Parameter **`olocb(0x51bc) == -54` (`0xca`)**, sodass `PP3BAN.IO 0x00018..0x000d0` `MAIN 0x519e = 1` (`Save 88`), `+100` auf `goldThousands` des ersten Slots mit `HP > 0` und `TEXTIN.IO` Meldung `12` auslöst. Dieser Sonderpfad ist über einen reinen Save-Patch der Bank-Konto-Offsets **nicht** isoliert erreichbar, sondern nur über den `MAIN.IO`-Ereignispfad, der `0x51bc = -54` setzt.

---

## 6. Zusammenfassung der Konfliktprüfung & Risiken

| Bündel | Enthaltene Rezepte | Kombinierter Patch konfliktfrei? | Besonderheit / Risiko |
|---|---|---|---|
| **Bündel 3a** | `P6, P9, P11, P13, P18` | **Ja (0 Überschneidungen)** | Reset zwischen Proben nötig, da alle auf `(r_f, c_f)` liegen (Sprite-Verdeckung). |
| **Bündel 3b** | `P19, P20, P21, P26` | **Ja (0 Überschneidungen)** | `P20` (`160`) und `P21` (`152`) liegen `> 110`; ggf. render-/hitbox-abhängig. |
| **Teil-Bündel 4A** | `M1, M4, M5` (+ optional `K17`) | **Ja (0 Überschneidungen)** | `M4` hängt vom Laufzeit-Startwert von `dirb(0x1d)` ab; `M5` von `0x4fcc` (`600` vs. `1000`). |
| **Teil-Bündel 4B** | `M2`, `M3-A`, `M3-B` | **Getrennte Einzelpatches (Reset)** | Unterschiedliche Kamerakoordinaten (`Save 3/5/9`) bzw. globales Schritt-Gate; bei `M3-B` keine `A == 0`-Zelle wählen (`L_012ce`!). |
| **Bündel 5a** | `K17` | **Ja (auch mit 4A kombinierbar)** | Prüfen, ob `L_00ae6` erst nach Schritt oder schon beim Laden greift. |
