# Ishar 2: Türformen T1–T3 und Rüstungs-Wrap mod 256 — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Statusklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nicht belegt).  
**Referenzbasis:** Alle unmodifizierten Ausgangswerte des Basis-Saves liegen ausschließlich intern unter `SW-DFA-1` bis `SW-DFA-4`; sämtliche synthetischen Startbelegungen sind ausdrücklich als **mit Patch** gekennzeichnet. Pro-Item-Rüstungswerte werden nicht genannt (nur symbolisches Delta `±Δ`).

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `SOURIS.IO` | `78df7c73f880` | Cursor-Klicklogik auf Türformen `mat 66..68` (`0x00a1f..0x00b02`) |
| `DJCAT.IO` | `20b73dde9b62` | Dungeon-Renderer (`scene 30/51`), definiert `cforme 0` (`mat 66`) und `PCAVE`-Spawn |
| `DJ2.IO` | `ecf84d375c9d` | Dungeon-Renderer (`scene 45`), `PCAVE`-Spawn für Tür 30 |
| `PCAVE.IO` | `c6effa5f75d7` | Tür-Entität, definiert `cforme 4` (`mat 67`) und `cforme 5` (`mat 68`), Nachricht `19` |
| `MESSAGED.IO` | `94f80de429cc` | Meldungs-Entität, Modus `23` (T3-Ausgabe) und Modus `24` (setzt `0x50ab = 1`) |
| `MAIN.IO` | `bfab5e917593` | Szenen-Ladelogik (`scene 30/45/51` → `DJCAT.IO`/`DJ2.IO`/`PCAVE.IO`) |
| `FRISE.IO` | `27117c124caf` | Inventar-/Hand-Rüstungsarithmetik (`0x2f0e`, `L_03f22` und Umgebung) |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 80..81`, `Save 1336+c`, `Save 7381..7430`) |
| `CONT5.FIC` | `5bc64e4cc0c2` | Karte `map = 5` (Zelle `(61, 15)` `A = 78` für T1) |
| `CONT6.FIC` | `8cdc0f8f3676` | Karte `map = 6` (Zelle `(53, 26)` `A = 42, B = 90` für T3) |
| `CONT7.FIC` | `5bb2eb03f2f3` | Karte `map = 7` (Zelle `(5, 21)` `A = 40, B = 89` für T2) |

---

## 2. Türformen T1–T3 (`-17/66`, `-21/67`, `-22/68` mit `Save[80]`)

### 2.1 Statischer Vertrag (`known`)

- **Einstieg (`SOURIS.IO`, `0x00a1f..0x00a4f`):** Voraussetzung ist ein Gegenstand am Cursor (`main 0x2d16 < -9`) und `main 0x4aa0 == 0`. `ctstform` + `cmatent` liefern das Kollisionsmaterial (`66`, `67`, `68`).
- **T1 (`mat 66`, `SOURIS.IO 0x00a50..0x00a74`, `DJCAT.IO 0x010da..0x010f5`):**
  - Instanzierung: `DJCAT.IO` lädt für `scene = 30` (`map = 5`). Bei Zelle `A = 78`, Blickrichtung `facing = 2`, Tiefe `d = 0`, Lateralversatz `0` setzt `DJCAT.IO 0x010f2` `cforme 0` mit Material `66` (`0x42` in der Formtabelle von `DJCAT.IO`).
  - Bei `0x2d16 == -17` schreibt `SOURIS.IO` `0x4aa4[8] = 1` (`Save 7389`), startet Ton-Entität `0x0036` und springt über `L_00c3a` aus. **Kein** `ckill` auf dem Cursor-Item, **kein** Löschen von `0x2d16`, **kein** Write auf `Save 80..81`.
- **T2 (`mat 67`, `SOURIS.IO 0x00a78..0x00ab4`, `DJCAT.IO 0x0167e`, `PCAVE.IO 0x0012e`):**
  - Instanzierung: `DJCAT.IO` + `PCAVE.IO` (`map = 7`, `scene = 51`, Zelle `(5, 21)`, `A = 40, B = 89`). `PCAVE.IO 0x0012e` setzt `cforme 4` mit Material `67` (`0x43`).
  - Bei `0x2d16 == -21` sendet `SOURIS.IO` Nachricht `19` an `PCAVE.IO` (Türanimation), schreibt `0x4aa4[29] = 1` (`Save 7410`) und startet `0x0036`. Item `-21` verbleibt am Cursor; kein Write auf `Save 80..81`.
- **T3 (`mat 68`, `SOURIS.IO 0x00ab8..0x00b02`, `DJ2.IO 0x015da`, `PCAVE.IO 0x0016c`):**
  - Instanzierung: `DJ2.IO` + `PCAVE.IO` (`map = 6`, `scene = 45`, Zelle `(53, 26)`, `A = 42, B = 90`). `PCAVE.IO 0x0016c` setzt bei `d = 0` `cforme 5` mit Material `68` (`0x44`).
  - Vorbedingung: `0x2d16 == -22` **und** `main 0x50ab == 1` (`IO.IO` serialisiert `0x50ab` als 16-Bit-Big-Endian-Wert in `Save 80..81`, d. h. Wert `1` liegt als `[0x00, 0x01]` mit Low-Byte `Save 81 = 1`).
  - Bei erfüllter Vorbedingung startet `SOURIS.IO` `MESSAGED.IO` im Modus `23` (nur Textausgabe, keine Save-Writes, kein Cursor-Löschen), sendet Nachricht `19` an `PCAVE.IO` und schreibt `0x4aa4[30] = 1` (`Save 7411`). `0x50ab` (`Save 80..81`) wird **nur gelesen**, nicht zurückgesetzt; Item `-22` verbleibt am Cursor.

### 2.2 Native Nachweise in DOSBox-X (`known`, alle Start-Saves mit Patch)

Alle drei Türformen konnten stabil und reproduzierbar über synthetische Start-Saves (mit Patch, Basis `SW-DFA-1..3`) direkt vor der jeweiligen Tür erzeugt werden. Nach dem Klick auf die Türform wurde das Cursor-Item jeweils in einen freien Rucksackslot von `c0` abgelegt, um den Verbleib am Cursor direkt im Save nachzuweisen.

| Fall | Start → Ziel (mit Patch) | Eingesetztes Item / `Save 80..81` | Tür-Write | `Save 80..81` nachher | Cursor-Item nachher | Reload `N -> R` | Status |
|---|---|---|---|---|---|---|---|
| T1 Gegenprobe | `DFAB` → `DFABA` | falsches Item `-21` auf `mat 66` | `Save 7389`: `0` (0 Writes) | unverändert (`0`) | `-21` am Cursor (in `bp[2]`) | `DFABAR`: 0 Fachwrites | `known` |
| T1 Positiv | `DFABA` → `DFABB` | passendes Item `-17` auf `mat 66` | **`Save 7389`: `0 -> 1`** | unverändert (`0`) | **`-17` bleibt am Cursor** (in `bp[3]`) | `DFABBR`: 0 Fachwrites | `known` |
| T2 Gegenprobe | `DFAC` → `DFACA` | falsches Item `-17` auf `mat 67` | `Save 7410`: `0` (0 Writes) | unverändert (`0`) | `-17` am Cursor (in `bp[2]`) | `DFACAR`: 0 Fachwrites | `known` |
| T2 Positiv | `DFACA` → `DFACB` | passendes Item `-21` auf `mat 67` | **`Save 7410`: `0 -> 1`** | unverändert (`0`) | **`-21` bleibt am Cursor** (in `bp[3]`) | `DFACBR`: 0 Fachwrites | `known` |
| T3 Gegenprobe Flag 0 | `DFAD` → `DFADA` | passendes Item `-22` auf `mat 68`, `Save 80..81 = 0` | `Save 7411`: `0` (0 Writes) | unverändert (`0`) | `-22` am Cursor (in `bp[2]`) | `DFADAR`: 0 Fachwrites | `known` |
| T3 Gegenprobe falsches Item | `DFAE` → `DFAEA` | falsches Item `-17` auf `mat 68`, `Save 80..81 = 1` | `Save 7411`: `0` (0 Writes) | unverändert (`1`) | `-17` am Cursor (in `bp[2]`) | `DFAEAR`: 0 Fachwrites | `known` |
| T3 Positiv | `DFAEA` → `DFAEB` | passendes Item `-22` auf `mat 68`, `Save 80..81 = 1` | **`Save 7411`: `0 -> 1`** | **unverändert (`1`)** | **`-22` bleibt am Cursor** (in `bp[3]`) | `DFAEBR`: 0 Fachwrites | `known` |

**Ergebnis T1–T3 (`known`):** Alle drei Türformen schreiben bei passendem Item genau das zugehörige Türflag (`Save 7389`, `7410`, `7411`: `0 -> 1`), **verbrauchen keines der Items** (alle drei verbleiben am Cursor), lassen `Save 80..81` unverändert, und jede Gegenprobe (falsches Item bzw. `Save 80..81 = 0` bei T3) erzeugt exakt **0 Türwrites**. Damit ist der in Nachtrag 113 bislang als nativ `unknown` geführte Türform-Vertrag für T1–T3 nativ auf `known` geschlossen.

---

## 3. Rüstungs-Grenzverhalten mod 256 (`Save 1336+c`)

### 3.1 Statischer Beleg in `FRISE.IO` (`known`)

- Das Rüstungsfeld `main 0x2f0e` (`Save 1336+c`) ist in `MAIN.IO` als Byte-Array (`amaintc`) angelegt.
- In `FRISE.IO` (`27117c124caf`) erfolgen sämtliche Hand-Rüstungsupdates über direkte Byte-Arithmetik (`cadd` / `csub`) ohne Sättigung oder Bereichsprüfung (`L_03f22` liefert das Item-Delta `Δ` nach `odirb(0x51)`):
  - `0x02c9b`: `csub odirb(0x51), +>aeval(odirb(0x5e), amaintc(0x2f0e))` (Ablegen aus Hand 9/10)
  - `0x02f92`: `cadd odirb(0x51), +>aeval(odirb(0x5e), amaintc(0x2f0e))` (Anlegen in leere Hand 9/10)
  - `0x03302` / `0x0333d`: `cadd` / `csub` beim Hand-Tausch.
- Da ALIS `cadd`/`csub` auf einem 8-Bit-Speicherplatz (`amaintc`) direkt modulo 256 rechnet, folgt statisch **Wrap mod 256** (kein Clamp bei `0` oder `255`).

### 3.2 Native Nachweise in DOSBox-X (`known`, mit Patch, nur symbolisches `Δ`)

Start-Save `DFAA` (mit Patch, Basis `SW-DFA-3`): `c0` erhält `Save 1336 = 254` und Item `-29` in `bp[0]` (Hände leer); `c1` erhält `Save 1337 = 1` und Item `-29` bereits in Hand 9 (`Save 1084..1085 = -29`).

| Fall | Start → Ziel (mit Patch) | Aktion mit Item `-29` | Rüstungsbyte (`Save 1336+c`) | Beobachtung | Reload `N -> R` | Status |
|---|---|---|---|---|---|---|
| A1 Überlauf nahe 255 | `DFAA` → `DFAAA` | `c0`: Anlegen aus `bp[0]` in Hand 9 | `254 + Δ → (254 + Δ) mod 256` | **Wrap über 255**, kein Clamp auf `255` | `DFAAAR`: 0 Fachwrites | `known` |
| A2 Rück-Wrap | `DFAAA` → `DFAAB` | `c0`: Ablegen aus Hand 9 in `bp[1]` | `((254 + Δ) mod 256 − Δ) mod 256 = 254` | exakter Rück-Wrap auf `254` | `DFAABR`: 0 Fachwrites | `known` |
| A3 Unterlauf nahe 0 | `DFAAB` → `DFAAC` | `c1`: Ablegen aus Hand 9 in `bp[0]` | `1 − Δ → (1 − Δ) mod 256` | **Wrap unter 0**, kein Clamp auf `0` | `DFAACR`: 0 Fachwrites | `known` |
| A4 Rück-Wrap Hand 10 | `DFAAC` → `DFAAD` | `c1`: Anlegen aus `bp[0]` in Hand 10 | `((1 − Δ) mod 256 + Δ) mod 256 = 1` | exakter Rück-Wrap auf `1` | `DFAADR`: 0 Fachwrites | `known` |

**Ergebnis Rüstung mod 256 (`known`):** Das Original rechnet auf `Save 1336+c` **mit echtem 8-Bit-Wrap (`mod 256`)** in beide Richtungen (Überlauf über `255` und Unterlauf unter `0`), **ohne Clamp**.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Thema | Original nativ (DOSBox-X, `known`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| T1 `-17` auf `mat 66` | `Save 7389: 0 -> 1`, Item bleibt am Cursor, falsches Item = 0 Writes | `src/lib/ishar/door-mechanics.ts:92–103` (`useOnDoorForm`): `-17` + `form === 66` → `doors[8] = 1`, kein Item-Verbrauch | **Fachregel passt** (`known`); **Abnahmegrenze:** `useOnDoorForm` ist im Stand `d4fa01598c68` eine reine Hilfsfunktion ohne Aufrufer in `original-*-runtime.ts` oder der UI, und schreibt noch nicht in `Save 7389` |
| T2 `-21` auf `mat 67` | `Save 7410: 0 -> 1`, Item bleibt am Cursor, falsches Item = 0 Writes | `src/lib/ishar/door-mechanics.ts:96`: `-21` + `form === 67` → `doors[29] = 1`, kein Item-Verbrauch | **Fachregel passt** (`known`); gleiche Verdrahtungsgrenze wie T1 |
| T3 `-22` auf `mat 68` + `Save[80]` | `Save 7411: 0 -> 1` nur bei `Save 80..81 == 1`; `Save 80..81` bleibt `1`; Item bleibt am Cursor; bei `0` oder falschem Item = 0 Writes | `src/lib/ishar/door-mechanics.ts:97`: `-22` + `form === 68` + `s.flag50ab === 1` → `doors[30] = 1`, `flag50ab` unverändert, kein Item-Verbrauch | **Fachregel passt** (`known`); gleiche Verdrahtungsgrenze wie T1/T2 (inkl. `Save 80..81`-Kopplung in der Save-Runtime) |
| Rüstung `Save 1336+c` | Echter 8-Bit-Wrap `mod 256` beim Anlegen und Ablegen in Hand 9/10, kein Clamp | `src/lib/ishar/original-inventory-runtime.ts:31,60`: `(copy[1336+carrier] - Δ) & 255` bzw. `(copy[1336+carrier] + delta) & 255` | **Deckungsgleich** (`known`, statisch `& 255` entspricht nativem 8-Bit-Wrap ohne Clamp) |

---

## 5. Abnahmegrenzen, Integrität und Protokollchecks

- **Abnahmegrenzen:**
  - Die Türform-Zauberpfade (`GESORT.IO`, Zauber `18` auf `mat 66/67`) wurden in dieser Welle nicht nativ geprüft (`unknown`).
  - Die reguläre Freischaltung von `Save 80..81` über `MESSAGED.IO` Modus `24` (`L_01617`) wurde nur statisch geprüft (`known` statisch, nativ `unknown`); T3 nutzte für `Save 80..81 = 1` einen synthetischen Patch (`DFAE`, mit Patch).
  - Rüstungs-Wrap wurde nativ für Item `-29` in Hand 9 und Hand 10 geprüft; andere Rüstungsslots (Körper/Helm, Slots 11/12) wurden nicht erneut als Grenz-Wrap geprüft (`suspected` analoger `amaintc`-Byte-Wrap).
  - Im Kit erfolgte ausschließlich ein statischer Code-Abgleich gegen Commit `d4fa01598c68`.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** `11/11` Ergebnis-Saves (`DFAAA`..`DFAAD`, `DFABA`, `DFABB`, `DFACA`, `DFACB`, `DFADA`, `DFAEA`, `DFAEB`) nach Neustart erneut geladen und als `*R` gespeichert — jeweils **0 Fachwrites** (nur Uhr-/Tick-/Akteurs-Hintergrundbytes).
- **Ungültige Versuche:** `0` (alle 11 Läufe und 11 Reloads auf Anhieb gültig; keine Kämpfe ausgelöst).
- **Integrität:** Alle `311` Originaldateien per SHA256 vorher/nachher bitidentisch (`diff` leer); Kit-Arbeitsbaum unverändert.
