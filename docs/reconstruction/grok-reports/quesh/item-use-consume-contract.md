# Ishar 2 – Statischer Vertrag: Gegenstände benutzen & verbrauchen im Inventar (`FRISE.IO` / `OBJET.IO` gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `FRISE.IO` (`27117c124caf`) und `OBJET.IO` (`51ec1fdf24be`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Originaltexte.

---

## 1. Einstieg & Trigger (`known`)

- **`OBJET.IO` (`51ec1fdf24be`):** Enthält `0` Zugriffe auf Food (`0x2ef6`), HP (`0x2d5c`), Stapelzähler (`0x4bd4`/`0x4bbc`) oder Code-16-Akkumulatoren (`0x4c38`/`0x4c3a`). Es führt keine Verbrauchs- oder Benutzungslogik aus.
- **`FRISE.IO` (`27117c124caf`):** Der gesamte Inventar-Benutzungs- und Verzehrpfad läuft über genau **einen einzigen Handler** `L_03ccf..L_03f21`, der ausschließlich genau einmal aufgerufen wird (`0x02ab5 cjsr24 L_03ccf`):
  1. **Geöffnetes Inventarpanel (`0x009af`–`0x009dd`):** `MAIN[0x2ab7] == 1` UND logische Mauskoordinaten `x ∈ [137..255]` (`MAIN 0x0076 > 136 && < 256`) UND `y > 82` (`MAIN 0x0078 > 82`) → `cjsr24 L_02610`.
  2. **Ausschluss Gitter & Ausrüstungsslots:**
     - `L_02610` (`0x02610`–`0x0263a`): Rucksack-/Handgitter (`y > 115 && (x < 208 || (y < 144 && x > 207))`) zweigt bei Nicht-Treffer zu `L_026cf`.
     - `L_026cf` (`0x026cf`–`0x026e6`): Ausrüstungsslots 11/13/14 (`y >= 144 && x > 207`) zweigen bei Nicht-Treffer zu `L_02a6b`.
  3. **Exakte Mund-/Benutzen-Icon-Zone (`L_02a6b` → `L_02a9d` → `0x02ab5`):**
     - **`y ∈ [99..115]`** (`y > 98` bei `0x02a6b`, und `y <= 115` aus `0x02610`),
     - **`x ∈ [184..207]`** (`x > 183 && x < 208` bei `0x02a9d`),
     - Aufruf **`0x02ab5 cjsr24 L_03ccf`**.
  4. **Nachbar-Icons derselben Zeile (`y ∈ [99..115]`):** `x ∈ [136..183]` (Charakterwechsel `-1`), `x ∈ [208..231]` (`L_06db4` Prüfen/Info), `x ∈ [232..255]` (`L_03a01` Wegwerfen).
- **Kein Porträt-Drop-Konsum & kein Rechtsklick-Konsum (`known`):** Weder Porträt-Drops (`L_0032b`/`L_007e3`/`L_03bef`) noch Rechtsklicks rufen `L_03ccf` auf; ein Gegenstand wird immer zuerst per Aufnahme auf den transienten Cursor (`MAIN 0x2d16` bzw. `T4bbc`) gehoben und dann durch Klick auf das Mund-/Benutzen-Icon konsumiert.

---

## 2. Benutzbare / verzehrbare Item-Codes (`L_03ccf..L_03f21`, `known`)

**Einstiegs-Gate (`0x03ccf`):** Für den aktuell im Inventar geöffneten Charakter `c = odirb(0x14)` muss gelten:
`HP(c) > 0` (`MAIN 0x2d5c + 2c`) **UND** `class(c) != -1` (`MAIN 0x2e9e + c`). Andernfalls sofort `cret` (`L_03f21`).

**Dispatch (`0x03ce9`):** `cswitch1 MAIN[0x2d16]` akzeptiert exakt **4 Item-Codes** (alle anderen Codes springen zu `L_03f1d` ohne Save-Writes):

### 2.1 Stapelcodes (`-57`, `-51`, `-50`)
Alle drei Codes konsumieren **die gesamte aktuell am Cursor gehaltene Stapelmenge** `q = MAIN[0x4bbc + (code + 59)]` (transienter Cursor-Stapelzähler `T4bbc`, **nicht** das Inventar-Array `0x4bd4`) und leeren danach den Cursor (`T4bbc[code+59] = 0`, `MAIN[0x2d16] = 0`, `ckill 0x2fc0`, `cmouson`):

| Code | Label | Effektformel | Cap / Clamping | Status-Nebenwirkung | Cursor danach |
|---:|---|---|---|---|---|
| **`-57`** | `L_03d42` | `HP(c) += q * 5` (`0x2d5c`, signed16) | Falls `HP(c) > MaxHP(c)` (`0x2d74`): `HP(c) = MaxHP(c)` | keine | geleert (`0`) |
| **`-50`** | `L_03d98` | `tmp16 = signed8(Food(c)) + q * 10` (`olocw(0x015a)`) | Falls `tmp16 > 100`: `tmp16 = 100`; danach `Food(c) = tmp16` + redundante Prüfung `> 100 → 100` | keine | geleert (`0`) |
| **`-51`** | `L_03d02` | `PendingDmg(c) = q * 10` (`0x2e92`, **Überschreiben**, kein Addieren!) | keines | `L_01f41(c, 99)` trägt Byte `99` in `0x4b88 + 10c + j` ein (falls nicht vorhanden) | geleert (`0`) |

Hinweis zu `0x2e92` (`known`): In der Hauptschleife (`FRISE 0x00a23`–`0x00a5d`) wird `0x2e92` bei vorhandenem Wert von `HP(c)` abgezogen (bei `< 0` auf `0` geklemmt) und wieder auf `0` zurückgesetzt.

### 2.2 Nicht-Stapelcode `16` (Alchemie-Flasche / Trank, `L_03e06`–`0x03f1c`)
Wertet das persistente Akkumulator-Paar `(a, b) = (MAIN[0x4c38], MAIN[0x4c3a])` (Save `10`, `12`, BE16) in strikter `if / else if`-Kette aus:

| # | Bedingung `(a, b)` | PC | Effekt (Save-Write) | Status-Icon `L_01f41` |
|---:|---|---|---|---|
| 1 | `a == 1101 && b == 0` | `0x03e06` | `MAIN[0x2eee + c] = 100` (Save `1321 + c`, 1 B) | nein |
| 2 | `a == 101 && b == 2` | `0x03e2b` | `MAIN[0x2ef6 + c] = 100` (Save `1326 + c`, 1 B – Food) | nein |
| 3 | `a == 1101 && b == 1` | `0x03e4f` | `MAIN[0x2e62 + 2c] = 15` (Save `1226 + 2c`, BE16) | `L_01f41(c, 98)` |
| 4 | `a == 1 && b == 1` | `0x03e81` | `MAIN[0x2e26 + 2c] = 1` (Save `1186 + 2c`, BE16) | nein |
| 5 | `a == 0 && b == 101` | `0x03ea5` | `MAIN[0x4c7e + c] = 1` (Save `7734 + c`, 1 B) | nein |
| 6 | Sonst, falls `a != 0 \|\| b != 0` | `0x03ec9` | `MAIN[0x2e92 + 2c] = (a > 0 ? 1 : 5)` (Save `1266 + 2c`, BE16) | `L_01f41(c, 99)` |
| 7 | `a == 0 && b == 0` (leere Flasche) | `0x03f11` | kein Effekt | nein |

- **Abschluss (`L_03f11`):** Schreibt immer `MAIN[0x4c38] = 0` (Save `10`) und `MAIN[0x4c3a] = 0` (Save `12`).
- **Kritischer Unterschied zu `-57/-51/-50` (`known`):** `L_03e06` **löscht `MAIN[0x2d16]` nicht** (kein `cstore 0, ->smainw(0x2d16)`, kein `ckill 0x2fc0`, kein `cmouson`). Die geleerte Flasche (`id = 16`) **bleibt am Cursor**.

### 2.3 Hilfsroutine `L_01f41` (`0x01f41`–`0x01fa0`, `known`)
- Eingabe: Charakter `c = odirb(0x15)`, Statusbyte `s = odirb(0x3b)` (`98` oder `99`).
- **Pass 1 (`0x01f46`–`0x01f66`):** Durchsucht `j = 0..9` in `MAIN[0x4b88 + 10c + j]` (Save `7579 + 10c + j`). Ist `s` bereits vorhanden → sofort `cret` (keine Duplikate, 0 Writes).
- **Pass 2 (`0x01f6d`–`0x01fa0`):** Sucht den ersten freien Slot `j ∈ 0..9` mit Wert `0`. Falls gefunden → schreibt `s` in `Save 7579 + 10c + j`, ruft `L_066ce` (UI-Update) und `cret`. Sind alle 10 Slots belegt → 0 Writes, `cret`.

---

## 3. Persistente Save-Offsets & exakte Write-Reihenfolge (`known`)

Inventar-Slots (`1036+30c+2s`) und Inventar-Stapelzähler (`7629+20c+j`) werden von `L_03ccf` selbst **nicht** verändert, da der Gegenstand bereits vor dem Klick auf den Cursor entnommen wurde.

| Main-RAM | Save-Offset | Breite / Typ | Rolle in `L_03ccf` |
|---|---:|---|---|
| `0x4c38` | `10` | 2 B, BE16 (signed16) | Code-16-Akkumulator A (gelesen, bei Code `16` auf `0` gesetzt) |
| `0x4c3a` | `12` | 2 B, BE16 (signed16) | Code-16-Akkumulator B (gelesen, bei Code `16` auf `0` gesetzt) |
| `0x2d5c + 2c` | `996 + 2c` | 2 B, BE16 (signed16) | HP von Slot `c` (Gate `> 0`; bei `-57` erhöht & gegen `1016+2c` geklemmt) |
| `0x2d74 + 2c` | `1016 + 2c` | 2 B, BE16 (signed16) | Max-HP von Slot `c` (nur gelesen) |
| `0x2e26 + 2c` | `1186 + 2c` | 2 B, BE16 (signed16) | Effekt-Timer (bei Code `16` mit `(1, 1)` auf `1` gesetzt) |
| `0x2e62 + 2c` | `1226 + 2c` | 2 B, BE16 (signed16) | Effekt-Timer (bei Code `16` mit `(1101, 1)` auf `15` gesetzt) |
| `0x2e92 + 2c` | `1266 + 2c` | 2 B, BE16 (signed16) | Verzögerter Schaden (bei `-51` = `q*10`; bei Code `16` Fallback = `1` oder `5`) |
| `0x2e9e + c` | `1276 + c` | 1 B (`-1`/`0xff` = leer) | Klasse von Slot `c` (nur Gate `!= -1`) |
| `0x2eee + c` | `1321 + c` | 1 B | Balkenfeld (bei Code `16` mit `(1101, 0)` auf `100` gesetzt) |
| `0x2ef6 + c` | `1326 + c` | 1 B (signed8 gelesen) | Food (bei `-50` `+ q*10` geklemmt auf `100`; bei Code `16` mit `(101, 2)` = `100`) |
| `0x4b88 + 10c + j` | `7579 + 10c + j` | 50 B (5 × 10 B) | Status-Icon-Slots (bei `-51` & Code-16-Fallback `99`, bei `(1101, 1)` `98`) |
| `0x4c7e + c` | `7734 + c` | 1 B | Statusflag (bei Code `16` mit `(0, 101)` auf `1` gesetzt) |

**Exakte Ausführungs- & Write-Reihenfolge (`known`):**
- **`-57`:** `Save 996+2c += q*5` → ggf. Cap `Save 996+2c = Save 1016+2c` → transient `T4bbc[2] = 0`, `0x2d16 = 0` → `L_069b0`.
- **`-50`:** `tmp16 = min(signed8(Save 1326+c) + q*10, 100)` → `Save 1326+c = tmp16` → transient `T4bbc[9] = 0` → redundanter Cap `Save 1326+c <= 100` → transient `0x2d16 = 0` → `L_069b0`.
- **`-51`:** `Save 1266+2c = q*10` → transient `T4bbc[8] = 0` → `L_01f41` (`Save 7579+10c+j = 99` falls neu & freier Slot) → transient `0x2d16 = 0` → `L_069b0`.
- **`16`:** Effekt-Write (`1321+c` ODER `1326+c` ODER `1226+2c` → `L_01f41(98)` ODER `1186+2c` ODER `7734+c` ODER `1266+2c` → `L_01f41(99)`) → **`Save 10 = 0` → `Save 12 = 0`** → `L_069b0` (Cursor bleibt `16`).

---

## 4. Ablehnungsfälle & 0-Write-Verhalten (`known`)

- **`HP(c) <= 0` ODER `class(c) == -1` (`0x03ccf`):** Sofort `cret` (`L_03f21`). **0 Save-Writes**, Cursor & `T4bbc` unverändert, kein `L_069b0`.
- **Leerer Cursor (`MAIN[0x2d16] == 0`) oder nicht-benutzbarer Code** (alle Codes außerhalb `{-57, -51, -50, 16}`, inkl. `-59..-52`, `-49`, Waffen, Rüstungen, Schlüssel): `cswitch1` fällt zu `L_03f1d` (`L_069b0`). **0 Save-Writes**, Cursor unverändert.
- **Code `16` mit leerem Akkumulator `(0, 0)`:** Fällt zu `L_03f11` und schreibt `Save 10 = 0`, `Save 12 = 0` (effektiv 0 Byte-Änderungen), Cursor bleibt `16`.
- **Kein Schutz bei vollem Balken (`HP == MaxHP` bei `-57` oder `Food == 100` bei `-50`):** Wird **nicht** abgelehnt! Der gehaltene Stapel wird dennoch vollständig verbraucht und der Cursor geleert (`known`).

---

## 5. Synthetische Testfälle (7 eindeutige Start-/Endzustände)

Alle Werte rein synthetisch (Charakter `c = 0`, `class(0) != -1`).

| # | Szenario | Startzustand | Cursor | Erwarteter Endzustand |
|---|---|---|---|---|
| **T1** | `-57` Heilung mit MaxHP-Cap | `HP=40` (`996`), `MaxHP=50` (`1016`) | `{id: -57, q: 3}` | `HP=50` (`40+15` geklemmt), Cursor `null`, `T4bbc[2]=0` |
| **T2** | `-50` Food mit Cap 100 | `Food=85` (`1326`) | `{id: -50, q: 2}` | `Food=100` (`85+20` geklemmt), Cursor `null`, `T4bbc[9]=0` |
| **T3** | `-51` Gift/Schaden + Status `99` | `HP=30`, `Save 1266=0`, `Save 7579..7588=[0..0]` | `{id: -51, q: 2}` | `Save 1266=20`, `Save 7579=99`, Cursor `null`, `T4bbc[8]=0` |
| **T4** | `16` Rezept `(1101, 1)` + Status `98` | `HP=30`, `Save 10=1101`, `Save 12=1`, `Save 1226=0`, `Save 7579..7580=[99, 0]` | `{id: 16}` | `Save 1226=15`, `Save 7580=98`, `Save 10=0`, `Save 12=0`, **Cursor bleibt `{id: 16}`** |
| **T5** | `16` Fehlgebräu `(0, 5)` (Fallback `a <= 0`) | `HP=30`, `Save 10=0`, `Save 12=5`, `Save 1266=0`, `Save 7579=0` | `{id: 16}` | `Save 1266=5`, `Save 7579=99`, `Save 10=0`, `Save 12=0`, **Cursor bleibt `{id: 16}`** |
| **T6** | Ablehnung `HP <= 0` | `HP=0`, `MaxHP=50` | `{id: -57, q: 1}` | **0 Save-Writes**, `HP=0`, Cursor bleibt `{id: -57, q: 1}` |
| **T7** | Ablehnung unbenutzbarer Stapelcode `-49` | `HP=30`, `Food=50` | `{id: -49, q: 5}` | **0 Save-Writes**, Cursor bleibt `{id: -49, q: 5}` |

---

## 6. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden:**
  - `src/lib/ishar/ishar2-save-layout.ts`: deckt alle relevanten Save-Offsets (`10, 12, 996, 1016, 1186, 1226, 1266, 1276, 1321, 1326, 7579, 7629, 7734`) exakt ab.
  - `src/lib/ishar/original-stack-runtime.ts`: `takeOriginalStackItem(..., single)` bildet die Entnahme ganzer Stapel oder einzelner Einheiten auf den transienten Cursor ab (Vorstufe vor dem Klick auf das Mund-Icon).
  - `src/lib/ishar/original-hand-runtime.ts`: bildet die Code-16-Befüllung (`0x03046`–`0x03150`) auf `Save 10/12` ab, aber nicht den Verbrauch (`L_03e06`).
  - `src/lib/ishar/original-inventory-runtime.ts`: `originalPortraitItemDestination` bildet korrekt ab, dass Porträt-Drops nicht konsumieren.
- **Konkrete Lücken / Abweichungen gegen `f2a77b9`:**
  1. **Kein Item-Use-/Verbrauchs-Adapter vorhanden:** `FRISE L_03ccf..L_03f21` (Codes `-57`, `-51`, `-50`, `16`) sowie `L_01f41` (`Save 7579+10c+j`) fehlen in `f2a77b9` vollständig.
  2. **Keine Mund-/Benutzen-Aktion in `src/routes/playtest.tsx`:** Im Original-Save-Modus gibt es bislang keinen UI-Trigger für `L_03ccf` auf dem gehaltenen Cursor-Item.
  3. **Wichtig bei Umsetzung für Code `16`:** Der Adapter darf den Cursor bei `id === 16` **nicht** auf `null` setzen (im Gegensatz zu `-57`, `-51`, `-50`), und bei `-57`/`-50` darf kein künstlicher „bereits voll“-Ablehnungs-Guard erfunden werden.
  4. **Offener Punkt (`suspected`):** Die nachgelagerte Tick-Auswertung von `0x2e92` (`FRISE 0x00a23`), `0x2e62` (`0x0722b`), `0x2e26` (`0x071c7`) und `0x4c7e` liegt außerhalb von `L_03ccf` in der Haupt-/Zeitgeberschleife und ist nicht Teil dieses engen Benutzen-Vertrags.
