# Ishar 2: Use-/Alchemie- und Gold-Proben C13-B, A13-B, A8-neg, T8, T3-UI — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Grundlage:** Testverträge `N136` (`use-alchemy-test-contract.md`), `N138` (`gold-tavern-test-contract.md`) und `N140` (`ishar2-native-probe-queue.md`).  
**Statusklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nicht belegt).  
**Referenzbasis:** Unmodifizierte Ausgangswerte des Basis-Saves liegen ausschließlich intern unter `SW-UGP-1` bis `SW-UGP-3`; sämtliche synthetischen Testwerte sind als **mit Patch** gekennzeichnet. Goldbeträge, Preise und Wert-Gates werden ausschließlich symbolisch dargestellt (`(T, E)`, `Δ_G`, `G − P`, `S_min`, `±Δ`).

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `FRISE.IO` | `27117c124caf` | Benutzen-Handler `L_03ccf..L_03f21`, Status-Icon-Routine `L_01f41`, Gold-Transfer `L_0401c..0x04550`, Borgen `L_0689c`, Gold-Anzeige `L_06c22` |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 10..17`, `Save 996+2c`, `Save 1006+2c`, `Save 1026+2c`, `Save 1266+2c`, `Save 7579+10c+j`, `Save 7629+20c+k`) |

---

## 2. Zusammenfassung der fünf Proben (`known`, alle Start-Saves mit Patch)

| Fall | Start → Ziel (mit Patch) | Geprüfte Bedingung | Native Beobachtung (`In -> N`) | Reload `N -> R` | Status |
|---|---|---|---|---|---|
| **C13-B** | `UGPA` → `UGPAA` | Code `-51` (`q = 1` am Cursor aus Stapel `Save 7637`) auf `c0` mit allen 10 Status-Slots `Save 7579..7588 != 0` (`[1..10]`) | `Save 1266..1267: 0 -> 10` (`q * 10`); **`Save 7579..7588` unverändert** (0 Status-Slot-Writes, kein Überlauf auf `Save 7589`); Cursor `0` | `UGPAAR`: 0 Fachwrites (Live-Tick auf `HP` bei aktivem `Save 1266 > 0`) | `known` |
| **A13-B** | `UGPB` → `UGPBA` | Code `16` mit Rezept `(1101, 0)` auf Benutzen-Icon bei `c1` mit **`HP = 0`** (`Save 998..999 = 0`) | **0 Effekt-Writes**: `Save 10..13` bleiben `(1101, 0)`, `c1 HP` bleibt `0`; **Cursor bleibt `16`** (in `c1 bp[1]` abgelegt) | `UGPBAR`: 0 Fachwrites | `known` |
| **A8-neg** | `UGPC` → `UGPCA` | Code `16` mit negativem `a`: `Save 10..13 = (-1, 2)` (`a < 0, b != 0`) auf `c0` (`HP > 0`) | Fallback `L_03ec9 -> L_03efa`: **`Save 1266..1267: 0 -> 5`**, **`Save 7579: 0 -> 99`**, **`Save 10..13: (-1, 2) -> (0, 0)`**; **Cursor bleibt `16`** (in `c0 bp[1]`) | `UGPCAR`: 0 Fachwrites (Live-Tick auf `HP` bei aktivem `Save 1266 > 0`) | `known` |
| **T8** | `UGPD` → `UGPDB` (Vorstufe `UGPDA`) | Party-Gold-Teiltransfer `c0 (T_0, E_0) -> c1 (T_1, E_1)` mit gehaltener `+`-Schaltfläche (`0x04524`) und `Δ_G > E_0` (`Δ_G < 1000`) | **Borgen über die `1000`-Grenze (`L_0689c`) und Schrittbeschleunigung (`0x04524`) nativ belegt**: `c0 -> (T_0 − 1, E_0 + 1000 − Δ_G)`, `c1 -> (T_1, E_1 + Δ_G)`; Cursor `0`, `Save 14..17` bleibt `0` | `UGPDBR`: 0 Fachwrites | `known` |
| **T3-UI** | `UGPE` → `UGPEA` | `c1` mit `signed16`-Überlauf-Tausenderwort `Save 1008..1009 = 0x8000` (`< 0`) und Rest `Save 1028..1029 = E_1` | Charakterblatt-UI zeigt **ausschließlich `E_1` ohne Tausenderstelle und ohne Minuszeichen** (weil `L_06c22` bei `0x06c33` auf `T > 0` prüft); Save-Bytes `0x8000` und `E_1` bleiben unverändert | `UGPEAR`: 0 Fachwrites, UI nach Reload identisch | `known` |

---

## 3. Detailbefunde (statisch + nativ, `known`)

### 3.1 C13-B — Benutzen von `-51` bei vollen 10 Status-Slots (`Save 7579..7588`)
- **Statisch (`FRISE.IO L_03ccf..L_03f21`, `L_01f41` `0x01f41..0x01fa0`, `27117c124caf`):** Für `-51` schreibt `L_03ccf` `q * 10` in `0x2e92+2c` (`Save 1266+2c`), ruft `L_01f41(c, 99)` auf und verbraucht die Cursor-Menge (`0x2d16 = 0`). `L_01f41` prüft in Pass 1 auf Duplikat in den 10 Slots `j = 0..9` (`Save 7579+10c+j`) und sucht in Pass 2 den ersten Slot `== 0`; sind alle 10 Slots `!= 0`, bricht die Schleife nach `j = 9` ohne Write ab.
- **Nativ (`UGPA -> UGPAA`, mit Patch, Basis `SW-UGP-1..2`):** Bei `Save 7579..7588 = [1..10]` und `Save 7589 = 0` bewirkte der Einzelklick-Verbrauch von `-51` (`q = 1`, `Save 7637` um `1` vermindert) genau `Save 1267: 0 -> 10` und **0 Writes auf `Save 7579..7589`** (kein Überlauf in den Nachbarslot `7589`). Cursor danach `0` (`c0 bp[1]` bleibt `0`). Reload `UGPAAR`: 0 Fachwrites auf Status-Slots, Inventar und `Save 1266..1267` (erwarteter Live-Tick auf `HP` durch aktives `Save 1266 > 0`).

### 3.2 A13-B — Code `16` auf Benutzen-Icon bei `HP = 0` (Ablehnung)
- **Statisch (`FRISE.IO L_03ccf`, `27117c124caf`):** Der Einstieg von `L_03ccf` verlangt `HP(c) > 0` (`main 0x2d5c`, `Save 996+2c`) und `class(c) != -1` vor der Code-Verzweigung. Ist `HP <= 0`, erfolgt ein sofortiger Rücksprung ohne Veränderung von `Save 10..13` oder Cursor.
- **Nativ (`UGPB -> UGPBA`, mit Patch, Basis `SW-UGP-1..2`):** Bei `c1` mit `HP = 0` und gültigem Rezept `(1101, 0)` in `Save 10..13` erzeugte der Klick von Code `16` auf das Benutzen-Icon `(195, 93)` **0 Effekt-Writes** (`Save 10..13` blieben `(1101, 0)`, `c1 HP` blieb `0`), und Code `16` verblieb am Cursor (persistent nachgewiesen durch Ablage in `c1 bp[1]`). Reload `UGPBAR`: 0 Fachwrites.

### 3.3 A8-neg — Code `16` Fallback mit negativem `a < 0, b != 0`
- **Statisch (`FRISE.IO L_03ec9..L_03f10`, `27117c124caf`):** Wenn `(a, b)` keines der fünf Rezepte trifft und nicht `(0, 0)` ist, prüft `L_03ec9` auf `a > 0` (`osup(0)`, signed 16-Bit). Für `a <= 0` — ausdrücklich auch für negatives `a < 0` — verzweigt `L_03ec9` in `L_03efa`, schreibt `5` in `Save 1266+2c`, setzt Status-Icon `99` über `L_01f41`, nullt `Save 10..13` auf `(0, 0)` und belässt Code `16` am Cursor.
- **Nativ (`UGPC -> UGPCA`, mit Patch, Basis `SW-UGP-1..2`):** Mit `Save 10..11 = -1` (`0xffff`) und `Save 12..13 = 2` schrieb der Klick auf `(195, 93)` exakt `Save 1267: 0 -> 5`, `Save 7579: 0 -> 99` und `Save 10..13 -> (0, 0)`; Code `16` blieb am Cursor (in `c0 bp[1]` abgelegt). Reload `UGPCAR`: 0 Fachwrites auf `Save 10..13`, `Save 1266..1267`, `Save 7579` und Inventar (erwarteter Live-Tick auf `HP` durch aktives `Save 1266 > 0`).

### 3.4 T8 — Party-Gold-Teiltransfer mit Borgen über `1000` und Schrittbeschleunigung
- **Statisch (`FRISE.IO L_0401c..0x04550`, `L_0689c`, `27117c124caf`):** Beim Halten der `+`-Schaltfläche erhöht `0x04524..0x04550` die Schrittweite `loc 0x010a` nach jeweils `25` Wiederholungen um Faktor `10` (solange `< 100`). Bei der Übernahme (`0x04382`, Cursor `-7`) und Ablage auf Zielporträt `d` zieht `L_0689c` (`0x0689c..0x0693d`) den Betrag `(0, Δ_G)` von der Quelle `c` ab und borgt bei `E_0 − Δ_G < 0` genau `1` aus dem Tausenderwort (`T_0 -> T_0 − 1`, `E_0 -> E_0 + 1000 − Δ_G`).
- **Nativ (`UGPD -> UGPDB`, mit Patch, Basis `SW-UGP-2`):** Ausgehend von synthetischem `c0 = (T_0, E_0)` und `c1 = (T_1, E_1)` mit `T_0 > 0` und `E_0 < Δ_G < 1000` erreichte das Halten von `+` `(189, 108)` über die Beschleunigung (`0x04524`) einen Betrag `Δ_G > E_0` (Vorstufe `UGPDA` belegte bereits die Beschleunigung über Einzelklick hinaus). Der Transfer auf Porträt `c1` borgte exakt `1` aus `Save 1006..1007` (`T_0 -> T_0 − 1`, `E_0 -> E_0 + 1000 − Δ_G`) und schrieb `c1` auf `(T_1, E_1 + Δ_G)` fort; `Save 14..17` blieb `0`, Cursor `0`. Reload `UGPDBR`: 0 Fachwrites.

### 3.5 T3-UI — Charakterblatt-Darstellung eines negativen `signed16`-Tausenderworts (`0x8000`)
- **Statisch (`FRISE.IO L_06c22`, `0x06c22..0x06d71`, `27117c124caf`):** Die Gold-Anzeigeroutine `L_06c22` lädt das Tausenderwort `0x2d68` (`Save 1006+2c`) nach `olocw(0x0120)` und prüft an **`0x06c33`** vorzeichenbehaftet `olocw(0x0120) osup(oimmb(0))` (`T > 0`). Bei `T <= 0` — einschließlich des `signed16`-Überlaufs `0x8000` (`< 0`) — springt `0x06c3c` direkt nach `L_06d71` und gibt **nur das Einerwort `olocw(0x0122)` (`E`)** aus.
- **Nativ (`UGPE -> UGPEA` & Reload `UGPEAR`, mit Patch, Basis `SW-UGP-2`):** Im geöffneten Charakterblatt von `c1` mit `Save 1008..1009 = 0x8000` und `Save 1028..1029 = E_1` zeigt das Goldfeld sowohl vor als auch nach dem DOSBox-X-Neustart-Reload **ausschließlich `E_1`** — weder Tausenderziffer noch Minuszeichen erscheinen. Die zugrunde liegenden Save-Bytes `0x8000` und `E_1` bleiben unverändert (`UGPEA -> UGPEAR`: 0 Fachwrites).

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Fall | Original nativ (DOSBox-X, `known`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| **C13-B** (`-51`, 10 Status-Slots voll) | `Save 1266+2c = q*10`, 0 Status-Slot-Writes, kein Überlauf | Kein `L_03ccf`-/`L_01f41`-Modul in `src/lib/ishar/`, kein Benutzen-Trigger in `src/routes/playtest.tsx:1318–1339` | **Lücke (noch nicht portiert)** |
| **A13-B** (`16`, `HP = 0`) | 0 Effekt-Writes, `Save 10..13` unverändert, Cursor bleibt `16` | Kein Code-`16`-Konsum-Handler in `src/lib/ishar/` (`original-hand-runtime.ts:26–37` deckt nur Befüllung ab) | **Lücke (noch nicht portiert)** |
| **A8-neg** (`16`, `a < 0, b != 0`) | Fallback `L_03efa`: `Save 1266+2c = 5`, `Save 7579 = 99`, `Save 10..13 -> (0,0)`, Cursor bleibt `16` | Kein Code-`16`-Konsum-Handler in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **T8** (Party-Gold-Borgen & Schrittweite) | Borgen über `1000` (`L_0689c`) und Beschleunigung (`0x04524`) auf Party-Gold `Save 1006/1026` | `src/lib/ishar/original-npc-gold.ts:1–35` & `src/lib/ishar/original-gold-selection.ts:10–42` bieten Rechen-/Auswahl-Helfer, aber `originalNpcGoldTransfer` (Z. `20–35`) schreibt Akteur-Gold (`0x378a`/`0x3868`), keinen Party-zu-Party-Transfer auf `Save 1006/1026` | **Lücke (Party-Transfer-Pfad fehlt noch)** |
| **T3-UI** (`0x8000` in Gold-Anzeige) | Signed-`T > 0`-Prüfung (`FRISE.IO 0x06c33`): zeigt nur `E_1`, kein Vorzeichen, kein Tausender | `src/lib/ishar/original-commerce.ts:13` (`view.getUint16`) und `src/lib/ishar/save-codec.ts:48–49` (`readU16`) lesen `Save 1006+2c` unsigned statt `signed16` → weicht nach `0x8000`-Überlauf vom Original ab | **Abweichung (unsigned statt `signed16`-Lesen)** |

---

## 5. Abnahmegrenzen, Integrität und Protokollchecks

- **Abnahmegrenzen:**
  - `C13-B` prüfte volle Status-Slots `Save 7579..7588 != 0` (`C13-A` `class == -1` ist statisch `known`, hier nicht gesondert gefahren).
  - Bei `C13-B` und `A8-neg` blieb `Save 1266..1267 > 0` im Reload erhalten; die dabei im Reload-Zeitfenster beobachtete `HP`-Abnahme auf `c0` ist der erwartete Live-Tick der Spieluhr, kein Fachwrite an den geprüften Feldern.
  - `T8` nutzte für den Borg-Nachweis den regulären Transferlauf `UGPDB` (`UGPDA` war eine gültige Vorstufe mit `Δ_G < E_0`, die bereits die `+`-Beschleunigung belegte).
  - Im Kit erfolgte ausschließlich ein statischer Code-Abgleich gegen Commit `d4fa01598c68`.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** `5/5` maßgebliche Ergebnis-Saves (`UGPAA`, `UGPBA`, `UGPCA`, `UGPDB`, `UGPEA`) nach Neustart erneut geladen und als `*R` gespeichert — jeweils **0 Fachwrites**.
- **Ungültige Versuche:** `0` (`UGPDA` war eine saubere Zwischenstufe ohne Fehler; keine Kämpfe ausgelöst).
- **Integrität:** Alle `311` Originaldateien per SHA256 vorher/nachher bitidentisch (`diff` leer); Kit-Arbeitsbaum unverändert.
