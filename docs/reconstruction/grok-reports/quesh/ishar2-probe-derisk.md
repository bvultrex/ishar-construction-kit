# Ishar 2 – Statischer Risikoabbau für die Restwarteschlange (`B7-T7`, `P20/P21`, `M4/M5`)

Stand: rein statische ALIS-Bytecode- und Kartendaten-Analyse (kein Emulator-Lauf, keine SAV-Writes, kein Commit, keine Produkt- oder Altvertragsänderung). Alle Beispiel- und Patch-Werte sind vollständig synthetisch; Preise sind ausschließlich symbolisch. Keine Item-, Akteur-, NPC- oder Figurennamen, keine Originalwerte. Jede Aussage trägt eine explizite Evidenzstufe (`known` / `suspected` / `unknown`).

**Geprüfte Originaldateien (SHA-256-Präfix ≤ 12 Zeichen):**

| Datei | SHA-256 (12) | Rolle |
|---|---|---|
| `MAIN.IO` | `bfab5e917593` | Nachrichten-Dispatcher `0x00332 -> L_003af` (`0x51bc`), Innenraum-Switch `L_02ce3`/`L_02ec6`, `omodel`-Init `L_003e7` (`0x4fcc`), Uhrblock `0x03f95` |
| `GERDEP.IO` | `58d2c57ff3eb` | Eingangs-`csend 17, B` (`0x00e74..0x00ea4`), Hunger-Zähler `dirb(0x1d)`/`dirb(0x1e)` (`0x001ba..0x00253`) |
| `AFFOBJ.IO` | `40b882fbadff` | 4 Blickrichtungs-Schleifen (`0x000ec`, `0x0016e`, `0x001f5`, `0x0027c`, alle `id <= 110`) |
| `SOURIS.IO` | `78df7c73f880` | `ctstform(512, 0)` + `cmatent & 511` (`0x00471..0x004c4`), Sonder-Switch `151..160` (`L_004e2..L_00572`) |
| `OBJET.IO` | `51ec1fdf24be` | Cursor-Entität `0x0004` (übernimmt `-15` bzw. `6` aus `SOURIS.IO L_0062e` ohne weitere Konvertierung) |
| `PP3BAN.IO` | `77346579e5ae` | Bank-Skript `0x0055`, Sonderpfad `odirb(0x0d) == -54` (`0x00018..0x000d0`, `Save 88`, `+G_bank` Tausender) |
| `PP3MN.IO` | `942c7e11c924` | Innenraum-Skript mit Form-Material `mat 152` (`0x0298` = `512 + 152`) & `oscan == 10` |
| `RELICMAN.IO` | `95dc527a02ad` | Szenen-Skript mit Form-Material `mat 160` (`0x02a0` = `512 + 160`) & `oscan == 10` |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 44..49`, `Save 88..89`, `Save 90`, `Save 1006+2c`, `Save 1301+c`, `Save 1326+c`; `dirb(0x1d)` nicht serialisiert) |
| `CONT3.FIC` | `0340856a122e` | Karte `map = 3` (90×60, Ebene A `[0:5400]`, Ebene B `[5400:10800]`, enthält Eingangszelle `A == -5, B == -54`) |

---

## 1. `B7-T7`: Natürlicher Spielpfad für `olocb(0x51bc) == -54` beim Bank-Aufruf (`known`)

### 1.1 Alle Schreibstellen von `0x51bc` & Bedeutung von `-54` (`known`)

- **Schreibstelle 1 (`MAIN.IO 0x003af`):** Einzige externe Schreibstelle im gesamten Spiel. Der Nachrichten-Dispatcher (`0x00332`) springt bei Nachricht **`17`** zu `L_003af`, liest den Nutzwert via **`cstore oscan, ->slocb(0x51bc)`** und startet `L_02ce3`.
- **Schreibstelle 2 (`MAIN.IO 0x0315f`):** Nur im Fallback nach `L_02ec6` (`cstore (olocb(0x51bc) oabs), ->slocb(0x51bc)`) für Codes außerhalb `-61..-50`.
- **Bedeutung von `-54`:** `-54` ist **kein Cursor-Item-Code**, sondern der **Karten-Ebene-B-Eingangscode (`MAIN 0x159c`)** für den einmaligen Bank-Sondereingang (im Gegensatz zum regulären Bank-Eingangscode `-53`).

### 1.2 Vollständiger natürlicher Spielpfad (`known`)

1. **`CONT3.FIC` (`0340856a122e`, `map = 3`):** Enthält regulär 3 Zellen mit `Ebene B == -54`, darunter eine Eingangszelle mit **`Ebene A == -5` und `Ebene B == -54`** (zum Vergleich: reguläre Bank auf derselben Karte hat `Ebene A == -5, Ebene B == -53`).
2. **Auslöser (`GERDEP.IO 0x00e54..0x00eb1`):** Ein Vorwärtsschritt (`dirb(0x11) == 1`) auf eine Zelle mit `Ebene A ∈ {-21, -20, -19, -18, -5}` auf `map ∈ {1, 2, 3, 7}` sendet per **`0x00ea4: csend n=1, oimmb(0), oimmb(17), odirb(0x14)`** die Nachricht `17` mit `odirb(0x14) = Ebene B = -54` an `MAIN.IO` und blockiert die eigentliche Bewegung (`dirb(0x16) = 0`).
3. **Einmal-Gate (`MAIN.IO 0x02ce3 -> L_02d00`):** `cswitch2 olocb(0x51bc)` verzweigt für `-54` nach `L_02d00` und prüft **`olocb(0x519e)` (`Save 88..89`)**:
   - Bei `Save 88..89 != 0`: sofort `cret` (Sondereingang gesperrt, 0 Writes).
   - Bei `Save 88..89 == 0`: Sprung `L_02e44 -> L_02ec6` (`-54: L_0301e`) → `cload 0x0099, 'sparoles.IO'` → `cload 0x0055, 'pp3ban.IO'` → `clive 0x0055` → `cstore olocb(0x51bc), ->shimb(0x51cc, 0x000d)` (`odirb(0x0d) = -54`).
4. **Wirkung (`PP3BAN.IO 0x00018..0x000d0`):** Setzt `MAIN 0x519e = 1` (`Save 88..89 -> 1`), addiert **`+G_bank`** auf `goldThousands` (`Save 1006+2c`) des ersten Slots `c ∈ 0..4` mit `HP(c) > 0` (ohne `class`-Prüfung), zeigt `TEXTIN.IO` Meldung `12` und beendet bei Klick.

### 1.3 Kompaktes Proben-Rezept für `B7-T7` (`known`)

- **Basis-Save:** `map = 3` (`Save 9 = 3`), Party steht direkt vor der `(A == -5, B == -54)`-Eingangszelle auf `CONT3.FIC`, Blickrichtung auf diese Zelle gerichtet, `c0 HP > 0`.
- **Save-Patch:** `Save 88..89` (BE16) = `0` (`0x0000`), `Save 1006..1007` (BE16) = `5` (`0x0005`).
- **Klickfolge:** 1× Vorwärtsschritt → Klick zum Schließen von Meldung `12` → Speichern (`N`) → Reload (`R`).
- **Erwartete Writes:** `Save 88..89: 0 -> 1`, `Save 1006..1007: 5 -> 5 + G_bank`; Reload `N -> R`: 0 Fachwrites.
- **Gegenprobe:** Erneuter Vorwärtsschritt auf dieselbe Zelle bei `Save 88..89 == 1` → `L_02d00` bricht mit `cret` ab (**0 Writes**).

---

## 2. `P20` (`id = 160`) und `P21` (`id = 152`) über der `AFFOBJ`-Grenze `110` (`known`)

### 2.1 Statischer Befund in `AFFOBJ.IO`, `SOURIS.IO` und `OBJET.IO` (`known`)

- **`AFFOBJ.IO` (`40b882fbadff`):** Alle vier Blickrichtungs-Schleifen (`0x000ec`, `0x0016e`, `0x001f5`, `0x0027c`) laufen strikt `0..110` (`odirw(0x32) oinfeg(oimmb(110))`). Einträge an Indizes `152` oder `160` in `Save 336/536/736+id` werden von `AFFOBJ.IO` **niemals gelesen**.
  - **Folge eines reinen Boden-Patches auf `id = 152` oder `id = 160`:** **Kein Absturz, kein Abschneiden, kein Fremdtabellen-Zugriff — reine Unsichtbarkeit (0 Sprites, 0 Hitbox).**
- **`SOURIS.IO` (`78df7c73f880`, `0x00471..0x00572`):** Die Pickup-Hitbox `ctstform(512, 0)` trifft ausschließlich aktive ALIS-Kollisionsformen mit gesetztem Bit `512` (`mat | 0x0200`). `cmatent & 511` liefert den Materialcode nach `odirw(0x1a)`:
  - Bei `152` (`L_004f0`): `csend 10` an die Form-Entität, setzt `0x1a = -15`, springt zu `L_00581 -> L_0062e` (`clive 0x0004` `OBJET.IO`, Cursor `-15`, keine weitere `OBJET`-Konvertierung).
  - Bei `160` (`L_00567`): `csend 10` an die Form-Entität, setzt `0x1a = 6`, springt zu `L_00581 -> L_0062e` (`clive 0x0004` `OBJET.IO`, Cursor `6`, keine weitere `OBJET`-Konvertierung).
- **Woher die Formen `152` und `160` stammen (`known`):** Aus den entpackten Formtabellen der `oscan == 10`-Skripte (Bitmuster `(mat | 512)` LE):
  - **`mat 152` (`0x0298`):** liegt in **`PP3MN.IO`** (`942c7e11c924`, geladen über `MAIN.IO L_03059/L_03084` bei `B ∈ {-55, -56}`).
  - **`mat 160` (`0x02a0`):** liegt in **`RELICMAN.IO`** (`95dc527a02ad`).
  - *(Gegenkontrolle: `mat 159` (`0x029f`) liegt in `ANIMALS.IO` — exakt wie in N137 nativ belegt.)*

### 2.2 Bewertung & Umbau-Vorschlag (`known`)

- **Bewertung:** Die bisherigen `map = 1`-Bodenpatch-Rezepte für `P20` und `P21` in Bündel 3b sind zwar absturzsicher, aber **wirkungslos** (kein Sprite, keine Hitbox).
- **Sicherer Umbau:**
  1. **Bündel 3b auf rein bodenbasierte Proben reduzieren:** nur `P19` (`id = 110`, obere `AFFOBJ`-Grenze) und `P26` (`depth != 0`).
  2. **`P20` und `P21` als eigene Szenen-Proben auslagern** (analog zu `ANIMALS.IO`/`mat 159` in N137):
     - **`P21` (`mat 152 -> -15`):** über aktive `PP3MN.IO`-Szene (`MAIN.IO` Eintritt `B ∈ {-55, -56}`), Klick auf `cforme`-Material `152` → erwartet `Save 488/688/888 -> 0` und Cursor `-15`.
     - **`P20` (`mat 160 -> 6`):** über aktive `RELICMAN.IO`-Szene, Klick auf `cforme`-Material `160` → erwartet `Save 496/696/896 -> 0` und Cursor `6`.

---

## 3. `M4` (`dirb(0x1d)`) & `M5` (`0x4fcc`): Initialisierung & deterministischer Startzustand

### 3.1 `M4`: Initialisierung und alle Schreibstellen von `dirb(0x1d)` (`known` für Bytecode / `suspected` bei In-Session-Reload)

- **Alle Schreibstellen im gesamten Spiel (`GERDEP.IO` `58d2c57ff3eb`):**
  1. `0x001ba`: `cadd oimmb(1), +>adirb(0x1d)` (nach jedem Translationsbefehl `1, 2, 5, 9`).
  2. `0x001cb`: `cstore oimmb(0), ->sdirb(0x1d)` (sobald `dirb(0x1d) == 5`; inkrementiert gleichzeitig `dirb(0x1e)`).
- **Speicherklasse & Initialisierung:** `dirb(0x1d)` und `dirb(0x1e)` sind **skriptlokale Variablen** der Instanz `GERDEP.IO` (`id = 0x0005`). `IO.IO` (`0df1f34cf251`) speichert sie **nicht** im Save. Beim Programmstart bzw. nach `cunload 0x0005` (`MAIN.IO 0x02a78`, `0x02ba2`) instanziiert `MAIN.IO 0x00d0f` (`clive 0x0005`) das Skript neu; der ALIS-Lokalbereich startet damit bei **`0`** (`known` für frischen Start nach Emulator-Neustart; bei In-Session-Reload ohne `cunload` bleibt der Zustand der laufenden Instanz `suspected`).
- **Deterministischer Startzustand `M4`:**
  - **Save-Patch:** `Save 1301 = 1` (`Save 1301+0`, Hunger-Teiler `1`), `Save 1326 = 4` (`Food(c0) = 4`), freie Strecke auf `map = 1`.
  - **Vorbereitungsaktion:** Emulator sauber **neu starten** und das gepatchte Save frisch laden (garantiert `dirb(0x1d) = 0, dirb(0x1e) = 0`).
  - **Messfolge:** Nach **4** Translationen Zwischensave (`Save 1326` noch `4`), nach der **5.** Translation Save (`Save 1326: 4 -> 3`).

### 3.2 `M5`: Herkunft von `0x4fcc` (`600` vs. `1000`) (`known` statisch; `suspected` exakter DOS-`omodel`-Wert)

- **Alle Schreibstellen im gesamten Spiel (`MAIN.IO` `bfab5e917593`, einmalig beim Start in `L_003e7`):**
  | Adresse | Bedingung (`omodel`) | Geschriebener Wert in `0x4fcc` |
  |---|---|---:|
  | `0x003ff..0x00417` | `omodel < 2000` | **`600`** |
  | `0x0044c..0x004a7` | `2000 <= omodel < 3000` | **`1000`** |
  | `0x00573..0x00585` | `3000 <= omodel < 4000` | **`600`** |
  | `0x005e0..0x005ec` | `4000 <= omodel < 6000` | **`1000`** |
  | `0x00634..0x00640` | `6000 <= omodel < 7000` | **`1000`** |
  *(Weitere Schreibstellen auf `0x4fcc` existieren in keinem Ishar-2-Skript; alle übrigen Skripte lesen `omainw(0x4fcc)` nur.)*
- **Deterministischer Startzustand `M5` (unabhängig von `600` vs. `1000`!):**
  - **Save-Patch:** `Save 44..45` (BE16) = `23` (`0x0017`), `Save 46..47` (BE16) = `10` (`0x000a`), **`Save 48..49` (BE16) = `995` (`0x03e3`)**, `Save 90` = `3`.
  - **Warum deterministisch unter beiden Schwellen (`known` aus `MAIN.IO 0x03fb0`):** `0x03fb0` prüft `olocw(0x4fca) >= olocw(0x4fcc)`. Bei `0x4fcc == 1000` löst der Überlauf nach genau 5 Ticks (`995 -> 1000`) aus; bei `0x4fcc == 600` sofort im 1. Tick (`996 >= 600`). In beiden Fällen springt `Save 44..45: 23 -> 0` und `Save 46..47: 10 -> 11` innerhalb von Sekunden ohne Wartezeit-Risiko.
  - **Optionale 1-Sekunden-Kalibrierung (`600` vs. `1000`):** Ein Kontrollsave mit `Save 48..49 = 610` (`0x0262`) entscheidet sofort nativ, ob DOSBox-X `600` (sofortiger Stundensprung) oder `1000` (kein sofortiger Sprung) setzt.

---

## 4. Abnahmegrenzen

- Alle Ergebnisse dieses Berichts sind **rein statisch** aus den unveränderten Ishar-2-Originaldateien und Disassemblierungen gewonnen; es erfolgte kein Emulator-Lauf und keine SAV-Manipulation.
- **Offen (`suspected`/`unknown`):** (a) exakte Spiel-Vorbedingungen zum Erreichen der `RELICMAN.IO`-Szene für `P20` (`mat 160`) wurden nicht vollständig kartiert (`unknown`); (b) der exakte Laufzeit-Rückgabewert von `omodel` in DOSBox-X ist ohne Emulator-Lauf `suspected` (`2000..2999 -> 1000`), durch den Patch `Save 48..49 = 995` für `M5` aber vollständig entschärft.
