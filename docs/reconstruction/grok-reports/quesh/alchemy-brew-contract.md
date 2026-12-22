# Ishar 2 – Statischer Vertrag: Alchemie / Trank-Brauen & `Save 10..13` (Code-`16`-Flasche)

Stand: Statische ALIS-Bytecode-Analyse aller 142 Ishar-2-`.IO`-Skripte gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Alle Beispiel-, Mengen-, Koordinaten- und Zustandswerte sind rein synthetisch. Keine Original-SAV-Werte, keine Originaltexte, keine Originalnamen.

---

## 1. Vollständiger Skript-Scan & `Save 10..13`-Layout (`known`)

### 1.1 Exakte Byte-/Wort-Grenzen von `Save 10..13` (`known`)
Verifiziert über die Save-/Load-Sequenzen in `IO.IO` (`0df1f34cf251`, `0x006d6`/`0x006da`, `0x00ab1`/`0x00ab5`, `0x00e08`/`0x00e0c`) sowie `MAIN.IO` (`bfab5e917593`):

| Save-Offset | Breite | Typ | `MAIN`-RAM | Rolle |
|---:|---:|---|---|---|
| **`10..11`** (`Save 10`) | 2 B | **BE16 (`signed16`)** | `0x4c38` | Akkumulator **A** (Zutaten-Codes `-55..-52` dezimal kodiert; `-51` setzt auf `-1`) |
| **`12..13`** (`Save 12`) | 2 B | **BE16 (`signed16`)** | `0x4c3a` | Akkumulator **B** (Zutaten-Codes `-59..-56` dezimal kodiert) |

- **Keine Einzelbyte-Zugriffe:** In sämtlichen 142 Ishar-2-`.IO`-Skripten existiert **kein einziger Zugriff** auf `0x4c39` (`Save 11`) oder `0x4c3b` (`Save 13`) als Einzelbyte (`known`). Beide Felder werden ausschließlich als vorzeichenbehaftete 16-Bit-Wörter (`omainw` / `smainw` / `amainw`, `cfreadv`/`cfwritev` BE16) gelesen und geschrieben.

### 1.2 Alle `.IO`-Skripte mit Zugriff auf `0x4c38` / `0x4c3a` (`known`)
Ein vollständiger Bytecode- und Listing-Scan über alle 142 Ishar-2-`.IO`-Skripte ergibt exakt **5 Skripte** mit echten Zugriffen auf `Save 10..13`:

| Skript | SHA-256 (12 Z.) | PC-Bereiche | Zugriff | Funktion |
|---|---|---|---|---|
| **`FRISE.IO`** | `27117c124caf` | `0x0308c`–`0x03138`, `0x03a31`–`0x03a56`, `0x03e06`–`0x03f17` | R/W | **Kern-Alchemie:** Zugabe von Zutaten (`-59..-51`) auf Code `16` im Inventar (`L_02e20`), Trinken/Konsumieren (`L_03ccf` / `L_03e06`), zweistufiges Leeren/Wegwerfen (`L_03a01`). |
| **`SOURIS.IO`** | `78df7c73f880` | `0x00810`–`0x00867` | R/W | **3D-Welt-Anwendung:** Wertet 2 Spezialrezepte `(2100, 1000)` und `(11, 10)` beim Klick mit Code `16` auf bestimmte Welt-Entitäten aus, nullt `0x4c38`/`0x4c3a` und sendet Signal `34`. Normaler Boden-Drop (`0x008cf`–`0x00a1b`) lässt `Save 10..13` unverändert. |
| **`OBJET.IO`** | `51ec1fdf24be` | `0x00551`–`0x005c3` | nur R | **Reine Darstellung:** Zeigt für Code `16` Sprite `254` falls `0x4c38 != 0 \|\| 0x4c3a != 0` (gefüllt), sonst Sprite `241` (leer). Keine Save-Writes. |
| **`IO.IO`** | `0df1f34cf251` | `0x006d6`/`0x006da`, `0x00ab1`/`0x00ab5`, `0x00e08`/`0x00e0c` | R/W | Persistenz (Lesen/Schreiben von `Save 10` und `Save 12` als BE16). |
| **`PARAM.IO`** | `d06a65de1362` | `0x008ce`/`0x008d2`, `0x00b17`/`0x00b1d` | W | Spielstart-Initialisierung aus `RAZ.FIC` bzw. Rücksetzen auf `0, 0`. |

*(Hinweis: Der Rohbyte-Treffer `FRISE.IO 0x056b3` ist ein Fehlalarm innerhalb einer unbeteiligten Instruktion `0x05699`, kein Zugriff auf `0x4c3a`.)*

### 1.3 Kein separates Kessel-Menü – Einstieg & Zutaten-Übergabe (`known`)
- **Kein Kessel-Skript:** Es gibt in Ishar 2 **kein** separates Alchemie-/Kessel-UI-Skript. Das gesamte Mischen/Brauen erfolgt direkt im Inventar über **Code `16`** als einziges globales Trankgefäß (Singleton-Objekt: einmalige Spielstart-Initialisierung über `PARAM.IO`, ein globales Weltobjekt-Slot-Tupel `Save 352/552/752/8055`, keine Erzeugung oder Duplikation in Shops oder anderen Skripten).
- **Einstieg zum Hinzufügen von Zutaten (`FRISE.IO L_02e20`, `0x03046`–`0x03157`):**
  - Wird aufgerufen aus `L_02c0f` (`0x02c0f` → `0x02c18 cbz24 L_02e20`), sobald am Cursor ein Gegenstand liegt (`MAIN[0x2d16] != 0`) und auf einen belegten Inventarslot mit Inhalt `16` geklickt wird.
  - **Wichtig (`known`):** `L_02c0f` → `L_02e20` wird nicht nur für **Hand-Slots `9`/`10`** (sowohl im Charakterblatt `0x02610`→`0x026c3` als auch im Handpanel `0x0259c`→`0x025e3`), sondern **identisch auch für Rucksack-Slots `0..8`** (`0x02610`→`0x026c3`) aufgerufen! Das Hinzufügen von Zutaten funktioniert also in **allen 11 Slots `0..10`** (`T2d8e[c][s] == 16`).
  - **Nicht** erreichbar über Porträt-Ablage (`L_03bef`), da diese nur den ersten freien Rucksack-Slot `0..8` sucht und `L_02e20` nicht aufruft.
  - **Zutaten-Menge `q`:** Stammt immer aus dem transienten Cursor-Stapelzähler `T4bbc[id + 59]` (`MAIN 0x4bbc`, nicht aus dem persistenten Inventar-Stapelzähler `Save 7629 + 20c + (id + 59)`), weil die Zutat zuvor per `L_02c0f` auf den Cursor entnommen wurde und `L_03580` bei Zielslot `old == 16` sofort zurückkehrt (`0x03596`–`0x035a3`), ohne irgendetwas umzubuchen.

---

## 2. Kombinations-/Rezept-Mechanik, Lebenszyklus & Guards (`known`)

### 2.1 Zutaten-Zugabe auf Slot mit Code `16` (`FRISE 0x03046`–`0x03157`, `known`)
Vorlauf in `L_02e20`:
1. `0x02e20`: `loc100 = T2d8e[c][slot]` (`== 16`).
2. `0x02e2e L_03580`: erkennt `loc100 == 16` (`0x03596`) → sofort `cret`, kein Stapelzähler-Write.
3. `0x02e32 L_03b98`: nur bei Hand-Slot `9`/`10`: falls in der Gegenhand `-125` steht, wird diese auf `0` gesetzt (bei Rucksack `0..8` No-Op).
4. `0x02e36`–`0x0301f`: Zweihand-/Sentinel-/Stapel-Zielprüfungen übersprungen (`16` ist kein Stapel, `!= -125`).
5. **`0x03046` (`loc100 == 16`) & `0x03053` (`-59 <= held <= -51`):**
   - Bei Treffer: `cswitch2 (held + 59)` (`0x03069`) mit `q = T4bbc[held + 59]`:

| Gehaltener Code | `cswitch2`-Index | PC | Akkumulator-Operation (signed16, mod `2^16`) | Save-Offset |
|---:|---:|---|---|---:|
| **`-59`** | `0` | `0x0308c` | `Save 12 += q * 1000` | `12..13` (`0x4c3a`) |
| **`-58`** | `1` | `0x030a3` | `Save 12 += q * 100` | `12..13` (`0x4c3a`) |
| **`-57`** | `2` | `0x030b9` | `Save 12 += q * 10` | `12..13` (`0x4c3a`) |
| **`-56`** | `3` | `0x030cf` | `Save 12 += q * 1` | `12..13` (`0x4c3a`) |
| **`-55`** | `4` | `0x030e2` | `Save 10 += q * 1000` | `10..11` (`0x4c38`) |
| **`-54`** | `5` | `0x030f9` | `Save 10 += q * 100` | `10..11` (`0x4c38`) |
| **`-53`** | `6` | `0x0310f` | `Save 10 += q * 10` | `10..11` (`0x4c38`) |
| **`-52`** | `7` | `0x03125` | `Save 10 += q * 1` | `10..11` (`0x4c38`) |
| **`-51`** | `8` | `0x03138` | `Save 10 = -1` (**Überschreiben**, `q` ignoriert, `Save 12` unverändert!) | `10..11` (`0x4c38`) |

- **Überlauf / Deckelung:** Es existiert **keine** Deckelung und keine Ziffernbegrenzung. `cadd` addiert direkt auf dem 16-Bit-Wort (`int16` Wrap-Around modulo `65536`); bei Überträgen (z. B. `q >= 10` eines einzelnen Zutatencodes) laufen Dezimalstellen ineinander über.
- **Abschluss (`0x0313e`–`0x03157`):** `T4bbc[held + 59] = 0`, `ckill 0x2fc0`, `MAIN[0x2d16] = 0`, `cmouson`. Der Inventar-Slot mit Code `16` und alle persistenten Stapelzähler `Save 7629+...` bleiben unverändert.
- **Andere gehaltene Codes auf Ziel `16`:**
  - **`-50` oder `-49`:** `0x03053` ist `false` → `L_0315b` → `0x03161` findet `T4bbc != 0` → Abbruch ohne Tausch und ohne `Save 10/12`-Write (Cursor bleibt gehalten).
  - **Alle Nicht-Stapel-Codes (Waffen, Rüstungen, Code `9`, Code `16` usw.):** `0x03053` ist `false` → `L_0315b` → regulärer Slot-Tausch (`T2d8e[c][slot] = held`, Cursor wird `16`, `Save 10/12` bleiben unverändert).

### 2.2 Alle Rezept-Auswertungen beim Trinken (`FRISE L_03ccf → L_03e06`, `known`)
Ausgelöst durch Klick auf das Mund-/Benutzen-Icon im Charakterblatt (`y ∈ [99..115]`, `x ∈ [184..207]`, `0x02ab5 → L_03ccf`) mit `MAIN[0x2d16] == 16`.
**Einstiegs-Guard (`0x03ccf`):** `HP(c) > 0` (`Save 996+2c`) **UND** `class(c) != -1` (`Save 1276+c`). Kein Klassen-, Rassen-, Level- oder Attribut-Guard!

Auswertung als strikte `if / else if`-Kette auf `(a, b) = (Save 10, Save 12)` (`signed16`):

| # | Bedingung `(a, b)` | Minimale Zutaten-Kombi (Beispiel) | PC | Save-Write(s) auf Figur `c` | Nachgelagerte Spielmechanik (`known`) |
|---:|---|---|---|---|---|
| 1 | `a == 1101 && b == 0` | `1×(-55), 1×(-54), 1×(-52)` | `0x03e06` | `Save 1321 + c` (`0x2eee`, 1 B) = `100` | Setzt Energie/MP-Balken auf `100`. |
| 2 | `a == 101 && b == 2` | `1×(-54), 1×(-52), 2×(-56)` | `0x03e2b` | `Save 1326 + c` (`0x2ef6`, 1 B) = `100` | Setzt Food-Balken auf `100`. |
| 3 | `a == 1101 && b == 1` | `1×(-55), 1×(-54), 1×(-52), 1×(-56)` | `0x03e4f` | `Save 1226 + 2c` (`0x2e62`, BE16) = `15`; danach `L_01f41(c, 98)` → Byte `98` in `Save 7579 + 10c + j` | Unverwundbarkeits-/Ausweich-Timer: `EATT.IO` (`d5ef72a5b25e`, `0x00ab1`) setzt gegnerische Trefferchance auf `-1`; `FRISE 0x0722b` zählt pro Tick herunter und räumt bei `0` Icon `98`. |
| 4 | `a == 1 && b == 1` | `1×(-52), 1×(-56)` | `0x03e81` | `Save 1186 + 2c` (`0x2e26`, BE16) = `1` *(kein Icon-Write)* | Kurzer Handlungsunfähigkeits-/Schlaf-Timer: `EATT.IO 0x00a8d` setzt gegnerische Trefferchance auf `95%`, `GERDEP.IO` (`58d2c57ff3eb`, `0x00b96`) blockiert Bewegung falls alle lebenden Figuren `!= 0`, `FRISE 0x00933` pausiert Hunger-Tick, `FRISE 0x071c7` dekrementiert pro Tick. |
| 5 | `a == 0 && b == 101` | `1×(-58), 1×(-56)` | `0x03ea5` | `Save 7734 + c` (`0x4c7e`, 1 B) = `1` | Permanentes Schutz-Flag: `GERDEP.IO 0x00bd8` prüft für alle lebenden Figuren auf `map == 4` (`dirb(0x14) > 87`), ob `0x4c7e != 0`, sonst wird Betreten blockiert. |
| 6 | Sonst, falls `a != 0 \|\| b != 0` | jede sonstige Mischung (inkl. `-51` → `a = -1`) | `0x03ec9` | `Save 1266 + 2c` (`0x2e92`, BE16) = **`(a > 0 ? 1 : 5)`**; danach `L_01f41(c, 99)` → Byte `99` in `Save 7579 + 10c + j` | Verzögerter Schaden / Vergiftung: `FRISE 0x00a23`–`0x00a57` zieht `0x2e92` von `HP(c)` ab (geklemmt `>= 0`) und nullt `0x2e92`. (Bei `a <= 0`, u. a. durch `-51` oder rein `b != 0`, Schaden `5`; bei `a > 0` Schaden `1`.) |
| 7 | `a == 0 && b == 0` | leere Flasche | `0x03f11` | kein Effekt-Write | No-Op. |

- **Abschluss (`0x03f11`–`0x03f1d`):** Schreibt stets `Save 10 = 0` und `Save 12 = 0`. **`MAIN[0x2d16]` bleibt `16`** (geleerte Flasche verbleibt am Cursor).

### 2.3 Zwei Spezialrezepte in der 3D-Welt (`SOURIS.IO 0x007c6`–`0x00868`, `known`)
Klick in die 3D-Ansicht mit `MAIN[0x2d16] == 16` und `MAIN[0x4aa0] == 0`:
- Trifft `ctstform(1, 0) -> ent != -1` und `cmatent == 1`: prüft `T3d2e[ohimb(ent, 0x0d)]` (`0x007f7`):
  - **Typ `41` (`L_00810`):** falls **`a == 2100 && b == 1000`** (z. B. `2×(-55), 1×(-54), 1×(-59)`) → schreibt `Save 10 = 0`, `Save 12 = 0`, sendet **Signal `34`** an `ent`, `cstop`. **Flasche `16` bleibt am Cursor.**
  - **Typ `25` (`L_0083f`):** falls **`a == 11 && b == 10`** (z. B. `1×(-53), 1×(-52), 1×(-57)`) → schreibt `Save 10 = 0`, `Save 12 = 0`, sendet **Signal `34`** an `ent`, `cstop`. **Flasche `16` bleibt am Cursor.**
  - Passt weder Typ noch `(a, b)`: Sprung zu `L_00868 → L_00a1b` (0 Save-Writes, kein Boden-Drop, Flasche `16` bleibt am Cursor).

### 2.4 Lebenszyklus von Code `16` (Erzeugen, Leeren, Wegwerfen, Boden-Drop, `known`)
- **Erzeugen / Fund:** Kein Craft- oder Kaufpfad erzeugt Code `16`; Initialisierung erfolgt einmalig beim Spielstart (`PARAM.IO`).
- **Zweistufiges Wegwerfen (`FRISE L_03a01`, `0x03a31`–`0x03a6b`, Charakterblatt `y ∈ [99..115], x ∈ [232..255]`):**
  1. **Stufe 1 (`a != 0 \|\| b != 0`, `0x03a31`):** Schreibt `Save 10 = 0`, `Save 12 = 0` und kehrt **ohne** Cursor-Clear zurück → Inhalt ausgegossen, leere Flasche `16` bleibt am Cursor.
  2. **Stufe 2 (`a == 0 && b == 0`, `0x03a60`):** Setzt `MAIN[0x2d16] = 0`, löscht Cursor-Entität (`ckill 0x2fc0`), `cmouson` → Code `16` wird endgültig verworfen (0 Save-Writes).
- **Boden-Drop (`SOURIS.IO 0x008cf`–`0x00a1b`):** Schreibt `Save 752 = map`, `Save 352 = targetRow`, `Save 552 = targetCol`, `Save 8055 = facing`, leert Cursor; **`Save 10` und `Save 12` bleiben unverändert** (der Inhalt bleibt beim Ablegen am Boden erhalten).
- **Guards-Übersicht (`known`):**
  - Keine Klassen-, Rassen-, Level- oder Attribut-Guards auf irgendeinem Alchemie-Pfad.
  - `HP(c) > 0 && class(c) != -1` wird explizit beim Trinken (`L_03ccf`) geprüft; `L_02e20` (Zutaten-Zugabe) und `L_03a01` (Wegwerfen) besitzen selbst kein `HP > 0`-Gate.

---

## 3. Exakte Save-Write-Reihenfolge & Ablehnungen (`known`)

### 3.1 Save-Write-Reihenfolge pro Pfad (`known`)
1. **Zutat `-59..-52` auf Slot mit Code `16` (`FRISE 0x0308c`–`0x03157`):**
   - *(nur Hand `9`/`10` bei inkonsistenter Gegenhand `-125`)*: `Save 1036 + 30c + 2*other = 0` (`L_03b98`) → `Save 12 += q*f` (für `-59..-56`) bzw. `Save 10 += q*f` (für `-55..-52`) → transient `T4bbc[id+59] = 0`, `0x2d16 = 0`.
2. **Zutat `-51` auf Slot mit Code `16` (`FRISE 0x03138`–`0x03157`):**
   - *(ggf. `L_03b98`)* → `Save 10 = -1` (`Save 12` unberührt) → transient `T4bbc[8] = 0`, `0x2d16 = 0`.
3. **Trinken von Code `16` (`FRISE L_03e06`–`0x03f1d`):**
   - Effekt-Write auf Figur `c` (`Save 1321+c` ODER `Save 1326+c` ODER `Save 1226+2c` → `Save 7579+10c+j = 98` ODER `Save 1186+2c` ODER `Save 7734+c` ODER `Save 1266+2c` → `Save 7579+10c+j = 99`) → **`Save 10 = 0`** → **`Save 12 = 0`** (Cursor bleibt `16`).
4. **Welt-Anwendung auf Typ `41`/`25` (`SOURIS 0x00810`/`0x0083f`):**
   - **`Save 10 = 0`** → **`Save 12 = 0`** → Signal `34` an Entität (Cursor bleibt `16`).
5. **Wegwerfen Stufe 1 (`FRISE 0x03a50`):**
   - **`Save 10 = 0`** → **`Save 12 = 0`** (Cursor bleibt `16`).
6. **Wegwerfen Stufe 2 (`FRISE 0x03a60`):**
   - **0 Save-Writes**, transient `0x2d16 = 0`.

### 3.2 Ablehnungs-/Abbruchpfade (`known`)
- **0 Save-Writes (und Cursor unverändert):**
  - Trinken (`L_03ccf`) bei `HP(c) <= 0` oder `class(c) == -1`.
  - Zugabe von `-50` oder `-49` auf Slot `16` (Ausnahme: nur bei inkonsistenter Gegenhand `-125` würde `L_03b98` vorab `other = 0` schreiben).
  - Welt-Anwendung (`SOURIS 0x007c6`) auf Entität mit unpassendem Typ oder unpassendem `(a, b)`.
- **Effektiv 0 Byte-Änderungen (Idempotentes Schreiben von `0, 0`):**
  - Trinken von Code `16` bei `(a, b) == (0, 0)`: schreibt `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `16`.

---

## 4. Abgleich gegen Kit-Commit `f2a77b9` (`known`)

Geprüft im Read-Only-Klon gegen Commit `f2a77b9`:

| Datei (`f2a77b9`) | Befund / Abweichung | Schwere / Status |
|---|---|---|
| `src/lib/ishar/ishar2-save-layout.ts` | Deckt `Save 10` (`0x4c38`, `be16-word`), `Save 12` (`0x4c3a`, `be16-word`) sowie alle Rezept-Zieloffsets (`996, 1186, 1226, 1266, 1276, 1321, 1326, 7579, 7734`) exakt ab. | **passt** |
| `src/lib/ishar/original-hand-runtime.ts` (Z. 22–31) | **Bug D1 (`known`):** `if (old === 16)` fängt **jeden** gehaltenen Code ab, auch Nicht-Stapel (z. B. Code `9`, Waffen). Ohne `quantity` entsteht `NaN` → `setInt16` überschreibt `Save 10` oder `Save 12` mit **`0`** und löscht den Cursor! Original (`0x03053`) verzweigt für alle Nicht-Stapel in den normalen Tausch `L_0315b` ohne `Save 10/12` zu berühren. | **Bug** |
| `src/lib/ishar/original-hand-runtime.ts` (Z. 17, 22–31) | **Fehlende Rucksack-Zugabe (`known`):** `placeOriginalHandItem` akzeptiert nur `slot: 9 \| 10`. Im Original (`FRISE L_02610 → L_02c0f → L_02e20`) funktioniert die Zutaten-Zugabe auf Code `16` identisch auch in **Rucksack-Slots `0..8`**. | **Lücke** |
| `src/lib/ishar/original-hand-runtime.ts` (Z. 22–31 vs. Z. 54) | **Grenzfall D2 (`suspected`):** `old === 16` kehrt vor der `-125`-Gegenhand-Freigabe (`L_03b98`) zurück. | **Grenzfall** |
| `src/lib/ishar/original-inventory-runtime.ts` (Z. 6–7) | `transferableOriginalInventoryCode(16)` liefert `false` → Code `16` lässt sich im Kit weder aus Slots entnehmen noch zurücklegen/tauschen. | **Lücke** |
| `src/lib/ishar/original-ground-runtime.ts` (Z. 22, 39) | Beschränkt Boden-Drop/Aufnahme auf `[9, 10]`; Code `16` (Boden-Drop + `SOURIS`-Welt-Rezepte `(2100, 1000)` / `(11, 10)`) fehlt. | **Lücke** |
| `src/lib/ishar/save-codec.ts` | Enthält keine Alchemie-/`Save 10..13`-Logik. | **Lücke** |
| Konsum & Wegwerfen (`FRISE L_03e06`, `L_03a01`) | Weder der Konsum-Adapter (`L_03e06` inkl. `L_01f41`) noch das zweistufige Wegwerfen (`L_03a01`) existieren in `f2a77b9`. | **Lücke** |

---

## 5. Synthetische Testfälle (T1–T6)

Alle Werte rein synthetisch (Charakter `c = 0`, `class(0) = 1`, `HP(0) = 30` sofern nicht anders angegeben; `Save 10` = `a`, `Save 12` = `b`, BE16 signed16).

| # | Szenario & Pfad | Synthetischer Startzustand | Aktion | Erwarteter Endzustand & exakte Writes |
|---|---|---|---|---|
| **T1** | Zutaten-Zugabe in Rucksack-Slot (`FRISE 0x0308c..0x03125`) | `Slot[0][3] = 16`, `Save 10 = 100`, `Save 12 = 0` | Cursor `{id: -55, q: 1}` auf `Slot[0][3]`, danach Cursor `{id: -52, q: 1}` auf `Slot[0][3]` | `Save 10 = 1101` (`100 + 1000 + 1`), `Save 12 = 0`; `Slot[0][3]` bleibt `16`; Cursor `null` (`T4bbc` genullt); keine Inventar-Zähler-Writes. |
| **T2** | Zugabe `-51` überschreibt `Save 10` (`FRISE 0x03138`) | `Slot[0][9] = 16`, `Save 10 = 1101`, `Save 12 = 2` | Cursor `{id: -51, q: 4}` auf `Slot[0][9]` | `Save 10 = -1` (`0xffff`, überschrieben trotz `q = 4`), `Save 12 = 2` (unverändert), Cursor `null`. |
| **T3** | Konsum Rezept `(1101, 1)` + Status-Icon `98` (`FRISE L_03e4f`) | `Save 10 = 1101`, `Save 12 = 1`, `Save 1226 = 0`, `Save 7579..7580 = [99, 0]` | Mund-Icon mit Cursor `{id: 16}` auf `c = 0` | Write-Reihenfolge: `Save 1226 = 15` → `Save 7580 = 98` → `Save 10 = 0` → `Save 12 = 0`. **Cursor bleibt `{id: 16}`.** |
| **T4** | Konsum Fehlgebräu mit `a <= 0` (`FRISE L_03ec9` → `L_03efa`) | `Save 10 = -1`, `Save 12 = 2`, `Save 1266 = 0`, `Save 7579 = 0` | Mund-Icon mit Cursor `{id: 16}` auf `c = 0` | Write-Reihenfolge: `Save 1266 = 5` (da `a <= 0`) → `Save 7579 = 99` → `Save 10 = 0` → `Save 12 = 0`. **Cursor bleibt `{id: 16}`.** |
| **T5** | Zweistufiges Wegwerfen (`FRISE L_03a01`) | `Save 10 = 0`, `Save 12 = 101` | 1. Klick Verwerfen mit `{id: 16}`; 2. Klick Verwerfen mit `{id: 16}` | Nach 1. Klick: `Save 10 = 0`, `Save 12 = 0`, **Cursor bleibt `{id: 16}`**. Nach 2. Klick: **0 Save-Writes**, Cursor `null`. |
| **T6** | Ablehnungen: `-49` auf `16` & Konsum bei `HP == 0` | Fall A: `Slot[0][9] = 16`, `Save 10 = 101`, `Save 12 = 2`, `Slot[0][10] = 0`; Fall B: `HP(0) = 0`, `Save 10 = 1101`, `Save 12 = 0` | Fall A: `{id: -49, q: 5}` auf `Slot[0][9]`; Fall B: Mund-Icon mit `{id: 16}` | **Jeweils exakt 0 Save-Writes**, `Save 10`/`Save 12` unverändert, Cursor bleibt unverändert gehalten. |

---

## 6. Offene Punkte
- **Signal `34`-Auswertung in Welt-Entitäten (`suspected`):** `SOURIS.IO` sendet bei den beiden Welt-Rezepten `(2100, 1000)` (`T3d2e == 41`) und `(11, 10)` (`T3d2e == 25`) Signal `34` an die getroffene 3D-Entität. Deren nachgelagerte Szenen-/Quest-Reaktion liegt außerhalb des engen `Save 10..13`-Alchemie-Vertrags.
- **Nachgelagerte Tick-Auswertung (`known` im Rahmen von `FRISE`/`EATT`/`GERDEP`):** Die periodische Verarbeitung von `Save 1186+2c`, `Save 1226+2c` und `Save 1266+2c` erfolgt in der Haupt-/Zeitgeberschleife und nicht im Trank-Handler selbst.
