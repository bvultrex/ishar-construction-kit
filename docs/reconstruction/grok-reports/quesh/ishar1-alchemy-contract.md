# Ishar 1 — Alchemie-Vertrag: Behälter Code `31` & `Save 10/12` (`0x3e54`/`0x3e56`, statisch)

- **Geltungsbereich:** Vollscan aller `99` entpackten Ishar-1-`.IO`-Listings des lokalen DOS-Profils. Keine Aussage über andere Editionen oder Plattformen.
- **Evidenzskala:** `known` (direkt aus entpacktem ALIS-Bytecode und Save-I/O belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Regeln & Abnahmegrenze:** Rein statische Analyse; strikte **Ishar-1-SAV-Schreibsperre**; keine Item-Namen, keine Texte, keine Stammdaten, keine Originalwerte — alle Rezept-Tupel und Effekte ausschließlich als Konstanten und Save-Writes.

---

## 0. Quellen & Vollscan (`known`)

Über alle `99` Ishar-1-`.IO`-Listings greifen **exakt 5 Skripte** auf `MAIN 0x3e54` (`Save 10..11`, `BE16`, `unsigned`) oder `MAIN 0x3e56` (`Save 12..13`, `BE16`, `unsigned`) zu. Es gibt **0 Einzelbyte-Zugriffe** auf `0x3e55` oder `0x3e57`.

| Skript | SHA-256 (≤12 Z.) | PC-Bereiche (`0x3e54`/`0x3e56`) | Rolle |
|---|---|---|---|
| `FRISE.IO` | `3bd158963fda` | `0x044d0..0x04569`, `0x04e1e..0x04e43`, `0x05112..0x05261` | Befüllen (`L_0448c`), zweistufiges Wegwerfen/Leeren (`L_04dee`), Trinken/Rezeptauswertung (`L_050a7`) |
| `SOURIS.IO` | `2bbc1362e2f8` | `0x007bc..0x007e1` | Weltrezept `(1011, 1000)` + Signal `26` + Nullung; Boden-Drop (`0x00841..0x008e5`) ohne Änderung an `Save 10/12` |
| `OBJET.IO` | `03bd357d89c0` | `0x0043c..0x0048c` | Nur Lesen: Sprite-Umschaltung für Code `31` (`243` gefüllt bei `a != 0 \|\| b != 0`, sonst `142` leer) |
| `MAIN.IO` | `27c5834de005` | `0x0482a`/`0x0482e`, `0x04a57`/`0x04a5b` | Save-/Load-Serialisierung (`BE16`) für `Save 10..11` und `Save 12..13` |
| `PARAM.IO` | `f42ea12ceffa` | `0x00821`/`0x00827` | Spielstart-Initialisierung `0x3e54 = 0`, `0x3e56 = 0`; legt Code `31` in `0x1568[2, 9]` (`0x003a3`) an |

Weitere belegte Referenzskripte: `MORGU.IO` (`aca38f9816d7`, Signal `26`), `GERDEP.IO` (`8b3f93c1acf8`, Lesen `0x3eee`/`0x3ef6`/`0x3f06`/`0x164c`), `INTMAIS.IO` (`0bf4b5872c98`, Lesen `0x3efe`), `GEREN.IO` (`60405e4537ab`, Lesen `0x1628`), `MARCHAND.IO` (`77db63b52c23`, kein Verkaufspfad).

---

## 1. Befüllen (`FRISE.IO` `3bd158963fda`, `L_04220` → `L_0448c..0x04591`) — `known`

- **Erlaubte Codes:** Exakt die `8` Stapelcodes **`-66..-59`** (`0x04499`: `0x1506 >= -66 && 0x1506 <= -59`). Codes `-58` und `-57` sind explizit ausgeschlossen.
- **Gates:**
  1. Inventarpanel im Normalmodus (`dirb(0x20) == 0`, `0x04220`).
  2. Direktklick auf einen Inventarslot mit Inhalt **`31`** (`locw(0x0102) == 31`, `0x0448c`). Funktioniert auf allen per `L_04220` klickbaren Inventarslots (Rucksack `0..8` und Hände `9..10`), **nicht** über Porträt-Drop (`L_04fc7`).
  3. **Kein** `HP > 0`-, Klassen-, Rassen-, Level- oder Attribut-Gate.
  4. `L_049e0` (`0x049f6`) kehrt für Zielslot `31` sofort ohne Stapel-Merge zurück.
- **Formel & Write-Reihenfolge (`0x044af..0x04591`):**
  Mit transienter Cursor-Stapelmenge `q = MAIN 0x403a[Code + 66]` (`s8` sign-extended):

| Gehaltener Code | `cswitch2`-Index | PC | Akkumulator-Write (`cadd`, mod `2^16`) | Save-Offset |
|---:|---:|---|---|---:|
| `-66` | `0` | `0x044d0` | `Save 12 (0x3e56) += q * 1000` | `12..13` |
| `-65` | `1` | `0x044e7` | `Save 12 (0x3e56) += q * 100` | `12..13` |
| `-64` | `2` | `0x044fd` | `Save 12 (0x3e56) += q * 10` | `12..13` |
| `-63` | `3` | `0x04513` | `Save 12 (0x3e56) += q * 1` | `12..13` |
| `-62` | `4` | `0x04526` | `Save 10 (0x3e54) += q * 1000` | `10..11` |
| `-61` | `5` | `0x0453d` | `Save 10 (0x3e54) += q * 100` | `10..11` |
| `-60` | `6` | `0x04553` | `Save 10 (0x3e54) += q * 10` | `10..11` |
| `-59` | `7` | `0x04569` | `Save 10 (0x3e54) += q * 1` | `10..11` |

  - **Kein Überlauf-Cap:** `cadd` addiert ungekappt auf dem 16-Bit-Wort; Ziffern können bei `q >= 10` ineinander überlaufen.
  - **Exakte Reihenfolge:**
    1. `Save 12` **oder** `Save 10` `+= q * Faktor` (einziger Save-Write),
    2. transient `0x403a[Code + 66] = 0` (`0x04578`),
    3. `ckill 0x1742` (`0x04586`),
    4. transient `0x1506 = 0` (`0x0458a`), `cmouson` (`0x04590`).
- **Verbrauch:** Der gesamte gehaltene Cursor-Stapel wird verbraucht. Der Inventarslot mit Code `31` (`0x1568`) und der persistente Stapelzähler `0x3e22` bleiben unverändert.
- **Andere Codes auf Slot `31` (`L_04595..0x045bb`):**
  - `-58` oder `-57` (mit aktivem `0x403a != 0`): Abbruch nach `L_04772`, **0 Save-Writes**, kein Tausch, Cursor bleibt unverändert.
  - Nicht-Stapel-Codes (`0x403a[0..9] == 0`): regulärer Slot-Tausch (`0x1568[c, slot] = held`, Cursor wird `31`), **`Save 10/12` bleiben unverändert**.
- **Global statt pro Behälter (`known`):** `Save 10` (`0x3e54`) und `Save 12` (`0x3e56`) sind **zwei globale Einzel-Skalare** — der Inhalt ist global und weder pro Behälter noch pro Figur getrennt.

---

## 2. Rezeptauswertung (`known`)

### 2.1 Trinken / Anwenden im Inventarpanel (`FRISE.IO L_050a7` → `L_05112..L_05267`)

- **Auslöser:** Linksklick auf das Benutzen-Icon (`x ∈ 184..207`, `y ∈ 99..115`, `dirb(0x20) == 0`, `0x03e23 → L_050a7`) mit `MAIN 0x1506 == 31`.
- **Gate (`0x050a7`):** `HP(c) > 0` (`0x1542[c]`) **und** `class(c) != -1` (`0x1664[c]`) für die angezeigte Figur `c = dirb(0x12)`. Bei Fehlschlag `cret` bei `L_05267`, **0 Writes**, Cursor bleibt `31`. Kein Klassen-, Rassen- oder Level-Gate.
- **Strikte `if / else if`-Kette auf `(a, b) = (Save 10, Save 12)`:**

| # | Tupel `(a, b)` | PC | Effekt-Write(s) auf Figur `c` | Save-Offset(s) | Nachgelagerte Wirkung (`known`) |
|---:|---|---|---|---|---|
| 1 | `(1010, 1)` | `0x05112` | `0x16b4[c] = 100` (`u8`) | `768 + c` | Mentale Energie auf `100` |
| 2 | `(1010, 20)` | `0x05137` | `0x16bc[c] = 100` (`u8`) | `773 + c` | Sättigung auf `100` |
| 3 | `(1010, 11)` | `0x0515c` | `0x1628[c] = 1100` (`BE16`), dann `L_02d18(c, 27)` | `678 + 2c`; `4921 + 10c + j` | Timer `1100` + Statusbyte `27` (`GEREN.IO 0x009d2`/`0x01198`, Tick-Abbau `FRISE 0x07f9c`) |
| 4 | `(2110, 1)` | `0x0518f` | `0x3eee[c] = 1` (`u8`), dann `0x164c[c] = 1` (`BE16`) | **`5026 + c`**, `708 + 2c` | Permanentes Schutzflag A (`GERDEP.IO 0x002ee`) + 1-Tick-Status `0x164c` (`GERDEP.IO 0x00385`, `FRISE 0x07f06`) |
| 5 | `(1020, 1010)` | `0x051be` | `0x3ef6[c] = 1` (`u8`) | **`5031 + c`** | Permanentes Schutzflag B (verhindert `-5`-HP-Schaden in `GERDEP.IO 0x0046f`) |
| 6 | `(1020, 101)` | `0x051e4` | `0x3f06[c] = 1` (`u8`) | **`5041 + c`** | Permanentes Schutzflag D (Umgebungs-/Bewegungsschutz in `GERDEP.IO 0x00ed6`) |
| 7 | `(0, 1012)` | `0x05209` | `0x3efe[c] = 1` (`u8`) | **`5036 + c`** | Permanentes Schutzflag C (Schutzprüfung in `INTMAIS.IO 0x00321`) |
| 8 | **Fehlrezept:** `a != 0 \|\| b != 0` | `0x0522e` | `0x1658[c] = 1` (`BE16`), dann `L_02d18(c, 99)` | `718 + 2c`; `4921 + 10c + j` | Gift `= 1` (fester Wert, unabhängig von `a`/`b`) + Statusbyte `99` |
| 9 | **Leer:** `a == 0 && b == 0` | `0x0525b` | kein Effekt-Write | — | No-Op |

- **Abschluss (`L_0525b`, alle 9 Fälle):** schreibt stets **`Save 10 = 0`** (`0x0525b`) → **`Save 12 = 0`** (`0x05261`). **Kein Write auf `0x1506`** — Code `31` bleibt am Cursor.

### 2.2 Weltrezept `(1011, 1000)` (`SOURIS.IO` `2bbc1362e2f8`, `0x00780..0x007e7` → `MORGU.IO` `aca38f9816d7`, `L_000a8`)

- **Einordnung (`known`):** Einziges Weltrezept in Ishar 1 (Vollscan aller `99` Listings bestätigt kein zweites Weltrezept).
- **Vorbedingungen (alle erforderlich):** `0x1506 == 31`, `0x399e == 0`, `ctstform(1, 0) -> ent != -1`, `cmatent == 1`, `ohimb(ent, 0x0d) == 29`, **`Save 10 == 1011`**, **`Save 12 == 1000`**.
- **Ablauf & Writes:**
  1. `SOURIS.IO` sendet **Signal `26`** an `ent` (`0x007d4`).
  2. `MORGU.IO L_000a8` prüft `0x3a48[29] == 1` (`Save 4391..4392`, `BE16`); bei Treffer schreibt es **`Save 4391..4392 = 0`** und **`Save 3717 = 100`** (`0x22f2[29]`, `s8`).
  3. Nach `cstop` schreibt `SOURIS.IO` **`Save 10 = 0`** (`0x007db`) → **`Save 12 = 0`** (`0x007e1`) und springt nach `L_008e5` (kein Boden-Drop, **Cursor bleibt `31`**).
- **Verfehlte Bedingung:** Sprung nach `L_007eb` → **Fallthrough** durch Maske `128` / Maske `32` bis zum regulären **Boden-Drop** (`0x00841..0x008e5`), wobei `Save 10/12` unverändert bleiben!

---

## 3. Leeren und Persistenz (`known`)

| Vorgang | Skript / PC | Wirkung auf `Save 10/12` | Sonstige Writes / Cursor |
|---|---|---|---|
| **Wegwerfen Stufe 1** (`a != 0 \|\| b != 0`) | `FRISE.IO L_04dee` (`0x04e1e..0x04e49`, Icon `x ∈ 232..255, y ∈ 99..115`, `dirb(0x20) == 0`, kein `HP > 0`-Gate) | **`Save 10 = 0` → `Save 12 = 0`** | Inhalt ausgegossen; **Cursor bleibt `31`** |
| **Wegwerfen Stufe 2** (`a == 0 && b == 0`) | `FRISE.IO 0x04e4d..0x04e57` | unverändert (`0, 0`) | **0 Save-Writes**, transient `0x1506 = 0`, `ckill 0x1742` (Behälter endgültig weg) |
| **Boden-Drop** | `SOURIS.IO 0x00841..0x008e5` | **unverändert** (Inhalt bleibt erhalten) | `Save 321 = zone` (`0x1486[31]`), `Save 65 = X` (`0x1382[31]`), `Save 193 = Y` (`0x1404[31]`), Cursor `0` |
| **Slot-Tausch / Porträt-Drop** | `FRISE.IO L_04595` / `L_04fc7` | **unverändert** | Globaler Akkumulator wandert nicht mit der Figur |
| **Verkauf** | `MARCHAND.IO` (`77db63b52c23`) | **nicht anwendbar** | Ishar 1 hat **keinen Verkaufspfad** (`MARCHAND.IO` verlangt `0x1506 == 0`) |
| **Tod des Trägers** | `FRISE.IO L_06c57`/`L_06dbe`/`L_06e19` | **unverändert** (Inhalt & Inventarslot `0x1568` bleiben erhalten) | **Achtung:** `L_06e19` (`0x06e50..0x06e6e`, `0x06ea0`) nullt die 4 permanenten Alchemie-Flags **`Save 5026..5045`** (`0x3eee..0x3f06`) und `0x164c` (`Save 708 + 2c`) für Figur `c` |

---

## 4. Unterschiede zu Ishar 2 (Code `16`) — `known`

| Punkt | Ishar 1 (Code `31`) | Ishar 2 (Code `16`) |
|---|---|---|
| Erlaubte Zutaten | `-66..-59` (`8` Codes, rein additiv) | `-59..-51` (`9` Codes; `-51` überschreibt `Save 10 = -1`) |
| Trink-Rezepte | `7` Rezepte (davon `4` permanente Flags `Save 5026..5045`) | `5` Rezepte (davon `1` permanentes Flag `Save 7734+c`) |
| Fehlrezept-Gift | Fest `0x1658[c] = 1` + Status `99` | Gestuft `(a > 0 ? 1 : 5)` in `0x2e92[c]` + Status `99` |
| Weltrezepte | `1` Rezept `(1011, 1000)` → Signal `26` (`MORGU.IO`) | `2` Rezepte `(2100, 1000)` / `(11, 10)` → Signal `34` |
| Verfehltes Weltrezept | **Fallthrough zum Boden-Drop (`L_007eb`)** | Abbruch ohne Boden-Drop (`L_00a1b`) |
| Sprites (`OBJET.IO`) | `243` (gefüllt) / `142` (leer) | `254` (gefüllt) / `241` (leer) |
| Wegwerfen | Zweistufig (`FRISE 0x04e1e`: erst leeren, dann verwerfen) | Zweistufig (`FRISE 0x03a31`: erst leeren, dann verwerfen) |

---

## 5. Statischer Kit-Abgleich (`d4fa015`, `HEAD` bleibt `bb42748`) — `known`

Geprüft nach Fetch über `refs/heads/workbench/playable-slice:refs/remotes/origin/workbench/playable-slice` ausschließlich per `git show` / `git grep` gegen Commit **`d4fa015`**:
- `src/lib/ishar/ishar1-save-layout.ts` dekodiert `Save 10` (`0x3e54`, `BE16`), `Save 12` (`0x3e56`, `BE16`) und alle Ziel-Blöcke (`0x1382`, `0x1404`, `0x1486`, `0x1628`, `0x164c`, `0x1658`, `0x16b4`, `0x16bc`, `0x22f2`, `0x3a48`, `0x3dec`, `0x3eee`, `0x3ef6`, `0x3efe`, `0x3f06`) als generisches `5216`-Byte-Layout (**passt**).
- Im gesamten `src/`-Baum existiert **keine** Ishar-1-Alchemie-Laufzeitlogik (keine Befüll-, Trink-, Weltrezept- oder Zweistufen-Wegwerf-Funktion für Code `31`).

---

## 6. Synthetische Testfälle (`TF-01..TF-12`)

Alle Werte rein synthetisch; sofern nicht anders genannt: `dirb(0x20) == 0`, Figur `c` lebend (`HP > 0`, `class != -1`).

| Fall | Ausgangszustand | Aktion | Erwartetes Ergebnis |
|---|---|---|---|
| `TF-01` | Slot mit `31`, `Save 10/12 = (0, 0)`, Cursor `-66`, `0x403a[0] = 2` | Klick auf Slot `31` | `Save 12 = 2000`, `Save 10 = 0`, `0x403a[0] = 0`, Cursor `0`, Slot bleibt `31` |
| `TF-02` | Slot mit `31`, `Save 10/12 = (1000, 1000)`, Cursor `-60` (`q=1`) dann `-59` (`q=1`) | 2× Klick auf Slot `31` | `Save 10 = 1011`, `Save 12 = 1000` (Weltrezept-Paar), Cursor jeweils `0` |
| `TF-03` | Slot mit `31`, `Save 10/12 = (0, 0)`, Cursor `-57`, `0x403a[9] = 1` | Klick auf Slot `31` | **0 Save-Writes**, kein Tausch, Cursor bleibt `-57` |
| `TF-04` | Slot mit `31`, `Save 10/12 = (1010, 1)`, Cursor `9` (Nicht-Stapel) | Klick auf Slot `31` | Slot wird `9`, Cursor wird `31`, **`Save 10/12` bleibt `(1010, 1)`** |
| `TF-05` | Cursor `31`, `Save 10/12 = (1010, 11)` | Klick Benutzen-Icon | `Save 678+2c = 1100`, Status `27` in `Save 4921+10c+j`, `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `31` |
| `TF-06` | Cursor `31`, `Save 10/12 = (2110, 1)` | Klick Benutzen-Icon | **`Save 5026+c = 1`**, `Save 708+2c = 1`, `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `31` |
| `TF-07` | Cursor `31`, `Save 10/12 = (0, 1012)` | Klick Benutzen-Icon | **`Save 5036+c = 1`**, `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `31` |
| `TF-08` | Cursor `31`, `Save 10/12 = (7, 0)` (ungültiges Paar) | Klick Benutzen-Icon | Gift `Save 718+2c = 1`, Status `99` in `Save 4921+10c+j`, `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `31` |
| `TF-09` | Cursor `31`, `Save 10/12 = (1010, 1)`, `HP(c) <= 0` | Klick Benutzen-Icon | **0 Save-Writes**, `Save 10/12` bleibt `(1010, 1)`, Cursor bleibt `31` |
| `TF-10` | Cursor `31`, `Save 10/12 = (1011, 1000)`, `0x399e = 0`, `Save 4391..4392 = 1` | Weltklick auf `ent` (`cmatent=1`, `0x0d=29`) | Signal `26` → `Save 4391..4392 = 0`, `Save 3717 = 100`, dann `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `31`, kein Boden-Drop |
| `TF-11` | Cursor `31`, `Save 10/12 = (1010, 1)` | 2× Klick Wegwerfen-Icon (`x ∈ 232..255`) | Klick 1: `Save 10 = 0`, `Save 12 = 0`, Cursor bleibt `31`; Klick 2: **0 Save-Writes**, Cursor `0` |
| `TF-12` | Cursor `31`, `Save 10/12 = (1020, 101)`, `0x399e = 0`, freie Zelle | Boden-Drop im Viewport | `Save 321/65/193` gesetzt, Cursor `0`, **`Save 10/12` bleibt `(1020, 101)`** |
