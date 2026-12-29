# Ishar 2: Welttrigger T6 (`B == 89`, `-20`) und T5 (`B == 71`, `-19`) — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Statusklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nicht belegt).  
**Referenzbasis:** Alle unmodifizierten Ausgangswerte des Basis-Saves liegen ausschließlich intern unter `SW-WTF-1` bis `SW-WTF-4`; sämtliche synthetischen Startbelegungen sind ausdrücklich als **mit Patch** gekennzeichnet. Es werden ausschließlich Codes, Offsets und Flags genannt.

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `SOURIS.IO` | `78df7c73f880` | Auslöser `L_00b83` (T5), `L_00bc5` (T6) sowie Entnahme-Handler `L_004a6..L_00558` (`mat 159`) |
| `ANIMALS.IO` | `61be39a4651d` | Zielskript `0x008a`: Modus `1` (`0x0001b..0x000a9`, T5) und Modus `2` (`0x000ad..0x001fb`, T6) |
| `PCAVE.IO` | `c6effa5f75d7` | Empfänger `0x0043` für `csend 19` aus `ANIMALS.IO 0x00088` (T5) |
| `MAIN.IO` | `bfab5e917593` | Szenen-Ladelogik `0x01e08`: lädt `ANIMALS.IO` (`0x008a`) nur in `scene = 35` (`L_01f45`) und `scene = 51` (`L_02127`) |
| `DJCAT.IO` | `20b73dde9b62` | Dungeon-Renderer für `scene = 30` / `scene = 51` |
| `DJ2.IO` | `ecf84d375c9d` | Dungeon-Renderer für `scene = 35` |
| `DJCOL.IO` | `968f00b47b2a` | Zusatz-Entität `0x006c` in `scene = 35` (`MAIN.IO 0x01f53 / 0x02635`) |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 495/695/895`, `Save 7392`, `Save 7442`, `Save 8102`) |
| `CONT5.FIC` | `5bc64e4cc0c2` | Karte `map = 5` (Zelle `(57, 43)`, `A = 45, B = 71` für T5) |
| `CONT7.FIC` | `5bb2eb03f2f3` | Karte `map = 7` (Zelle `(5, 21)`, `A = 40, B = 89` für T6) |

---

## 2. T6: Zell-Trigger `B == 89` mit Item `-20`

### 2.1 Vollständiger statischer Pfad (`known`)

1. **Auslöser (`SOURIS.IO L_00bc5`, `0x00bc5..0x00c03`):**
   - Bedingung (im Zweig `0x2d16 < -9` und `0x4aa0 == 0`): `omaintc(0x159c)` auf Partyzelle `(0x2ab4, 0x2ab5)` ist `89`, Blickrichtung `0x2ab6 == 2`, Cursor-Item `0x2d16 == -20`.
   - Aktion:
     - `0x00beb`: `clive 0x008a` (`ANIMALS.IO`)
     - `0x00bf0`: `cstore oimmb(2), ->shimb(0x0026, 0x000d)` (setzt Modus `dirb(0x0d) = 2`)
     - `0x00bf8`: `ckill omainw(0x2fc0)` + `0x00bfc`: `cstore 0, ->smainw(0x2d16)` (verbraucht `-20`).
2. **Szenen-Ladebedingung (`MAIN.IO 0x01e08`):**
   - `ANIMALS.IO` (`0x008a`) ist ausschließlich bei `scene == 35` (`L_01f45`) und `scene == 51` (`L_02127`) geladen (`cunload 0x008a` bei Szenenwechsel in `0x027d2`).
   - Auf `CONT7.FIC` (`map = 7`, `scene = 51`) liegt Zelle `(5, 21)` mit `A = 40, B = 89`.
3. **Empfänger-Handler (`ANIMALS.IO L_000ad`, `0x000ad..0x001fb`):**
   - `0x000b9`: setzt Sperrflag `main 0x4fba = 1`; spielt Eingangs-Framefolge (`45..58`) ab.
   - `0x00121`: prüft `omaintc(0x2c4e)[159] == 0` (`WorldMap[159]`, entspricht `Save 895`, da `IO.IO 0x00b91` `main 0x2c4e` ab `Save 736` über 200 Bytes schreibt).
     - Ist `0x2c4e[159] == 0`, setzt `0x00131` `0x4fba = 0` und beendet sich (`cexit`, keine weiteren Writes).
     - Ist `0x2c4e[159] != 0`, wartet `ANIMALS.IO` `0x4fcc / 15` Ticks (`0x00138..0x00144`), zeichnet `59..63` und `65`, setzt `0x0017c: cforme 0` (Formtabelle `0x23c2`: Material `0x9f` = `159`) und `0x0017f: cscanon`, und wartet in `L_00180` (`0x00180..0x00197`) auf `oscan == 10`.
4. **Rücksignal & Übergabe (`SOURIS.IO 0x004a6..0x00563` → `ANIMALS.IO 0x00181..0x001fb`):**
   - Beim Klick mit leerem Cursor auf `cforme 0` (`mat 159`):
     - `SOURIS.IO 0x004a6..0x004ba` löscht `0x2c4e[159] = 0` (`Save 895`), `0x2aba[159] = 0` (`Save 495`), `0x2b84[159] = 0` (`Save 695`).
     - `SOURIS.IO L_00558` (Switch-Fall `159` aus `0x004c4`) sendet `0x00558: csend n=0, odirw(0x26), oimmb(10)` an `ANIMALS.IO` und setzt `0x0055e: cstore oimmb(-21), ->sdirw(0x1a)`, wodurch **Item `-21`** auf den Cursor gelegt wird.
     - `ANIMALS.IO 0x00181..0x001fb` empfängt `oscan == 10`, spielt die Ausgangs-Framefolge ab, setzt `0x4fba = 0` und beendet sich (`cexit`).
   - **Kein Szenenwechsel**, keine Tür- oder Schalter-Writes (`0x4aa4`/`0x4ad8` unverändert).

### 2.2 Native Nachweise in DOSBox-X (`known`, mit Patch)

Start-Saves `WTFA` und `WTFB` (mit Patch, Basis `SW-WTF-1..3`): `map = 7`, `scene = 51`, Zelle `(5, 21)` (`B = 89`), `Save 895` (`WorldMap[159]`) im Ausgangszustand `M_159` (`!= 0`, `SW-WTF-2`).

| Fall | Start → Ziel (mit Patch) | Setup (`facing` / Item) | Fachwrites (`In -> N`, ohne Uhr/Actor-Pool) | Szenenwechsel | Reload `N -> R` | Status |
|---|---|---|---|---|---|---|
| T6 Gegenprobe falsches Item | `WTFA` → `WTFAA` | `facing = 2`, Item `-17` | **0 Fachwrites** (`Save 895` bleibt `M_159`); `-17` bleibt am Cursor (in `bp[2]`) | nein (`Save 19 = 51`) | `WTFAAR`: 0 Fachwrites | `known` |
| T6 Positiv (Auslösung + `mat 159`-Klick) | `WTFAA` → `WTFAB` | `facing = 2`, Item `-20`, dann Klick auf `ANIMALS.IO cforme 0` (`mat 159`) | **`c0 bp[0]: -20 -> 0`** (verbraucht), **`Save 895 (WorldMap[159]): M_159 -> 0`**, **`c0 bp[3]: 0 -> -21`** (über `SOURIS.IO L_00558` am Cursor erhalten und abgelegt); `0x4aa4`/`0x4ad8` unverändert | nein (`Save 19 = 51`) | `WTFABR`: 0 Fachwrites | `known` |
| T6 Gegenprobe falsche Blickrichtung | `WTFB` → `WTFBA` | `facing = 4`, Item `-20` | **0 Fachwrites** (`Save 895` bleibt `M_159`); **`-20` bleibt am Cursor** (in `bp[2]`) | nein (`Save 19 = 51`) | `WTFBAR`: 0 Fachwrites | `known` |

**Ergebnis T6 (`known`):** Die in Nachtrag 113 noch als nativ `unknown` geführte Folgeaktion ist vollständig belegt: `-20` wird verbraucht, `ANIMALS.IO` Modus `2` spawnt bei `Save 895 != 0` die Klickform `cforme 0` (`mat 159`), deren Klick per `SOURIS.IO L_00558` `csend 10` sendet, `Save 895` (`WorldMap[159]`) auf `0` löscht und Item `-21` an den Cursor übergibt; kein Szenenwechsel. Beide Gegenproben (falsches Item und falsche Blickrichtung) liefern exakt 0 Fachwrites bei Erhalt des Cursor-Items.

---

## 3. T5: Zell-Trigger `B == 71`, `facing == 4`, Item `-19` — ohne vs. mit Szene `35`

### 3.1 Statischer Befund (`known`)

- `SOURIS.IO L_00b83` (`0x00b83..0x00bc1`) prüft **nur** `B == 71 && facing == 4 && 0x2d16 == -19` — **ohne** Prüfung auf `scene == 35`.
- Der Zweig ruft `0x00ba9: clive 0x008a` (`ANIMALS.IO`, `dirb(0x0d) = 1`) auf und führt danach **unbedingt** `0x00bb6: ckill 0x2fc0` und `0x00bba: 0x2d16 = 0` aus.
- **Ohne Szene `35` (und nicht Szene `51`):** `ANIMALS.IO` (`0x008a`) ist nicht geladen; `clive 0x008a` bewirkt keine Folgeaktion (`0x4ad8[11]` und `0x4aa4[11]` bleiben `0`), **Item `-19` wird dennoch verbraucht**.
- **Mit Szene `35`:** `ANIMALS.IO` Modus `1` (`0x0001b..0x000a9`) setzt `0x0006d: 0x4ad8[11] = 1` (`Save 7442`) und sendet `0x00088: csend 19` an `PCAVE.IO` (`0x0043`), das daraufhin `0x4aa4[11] = 1` (`Save 7392`, Tür `11`) setzt.

### 3.2 Native Nachweise in DOSBox-X (`known`, mit Patch)

Start-Saves `WTFC` (`scene = 30`) und `WTFD` (`scene = 35`), jeweils `map = 5`, Zelle `(57, 43)` (`A = 45, B = 71`), `facing = 4`, Item `-19` in `c0 bp[0]` (mit Patch, Basis `SW-WTF-1..3`).

| Fall | Start → Ziel (mit Patch) | `Save 19` (`scene`) | Item `-19` | `Save 7442` (`0x4ad8[11]`) | `Save 7392` (`0x4aa4[11]`) | Weitere beobachtete Bytes | Reload `N -> R` | Status |
|---|---|---|---|---|---|---|---|---|
| T5 ohne Szene `35` | `WTFC` → `WTFCA` | `30` | **verbraucht** (`c0 bp[0]: -19 -> 0`, `bp[2] = 0`) | bleibt `0` | bleibt `0` | `Save 8102` (`0x50c8[63]`): `0 -> 4` (Szene-Render-Seiteneffekt aus `AFFOBJ.IO 0x00574/0x005ce`, nicht aus `SOURIS.IO L_00b83`) | `WTFCAR`: 0 Fachwrites | `known` |
| T5 mit Szene `35` (Vergleich) | `WTFD` → `WTFDA` | `35` | **verbraucht** (`c0 bp[0]: -19 -> 0`, `bp[2] = 0`) | **`0 -> 1`** | **`0 -> 1`** | `Save 1492/1500: 0 -> 1`, `Save 8102: 0 -> 4` | `WTFDAR`: 0 Fachwrites | `known` |

**Ergebnis T5 ohne Szene `35` (`known`):** Item `-19` wird durch `SOURIS.IO L_00b83` **trotz fehlender Szene `35` verbraucht**, während weder `Save 7442` (`0x4ad8[11]`) noch `Save 7392` (`0x4aa4[11]`) geschrieben werden. Im direkten Vergleich mit aktiver Szene `35` schaltet `ANIMALS.IO` beide Flags (`Save 7442` und über `PCAVE.IO` `Save 7392`) auf `1`.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Thema | Original nativ (DOSBox-X, `known`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| T6 `B == 89`, `facing == 2`, `-20` → `ANIMALS.IO` (`0x008a`) Modus `2` → `mat 159` → `SOURIS.IO L_00558` (`csend 10`, `Save 895: M_159 -> 0`, Item `-21`) | Vollständig nativ belegt inkl. Gegenproben (falsches Item / falsche Blickrichtung = 0 Writes) | Nicht vorhanden (`src/lib/ishar/door-mechanics.ts:1–178` enthält nur Nischen, Türformen `66..68`, Waage, Druckplatten, Uhrzeittür; `src/lib/ishar/original-ground-runtime.ts` deckt nur `map === 1` und Codes `9, 10` ab; keine `ANIMALS.IO`- oder `mat 159`-Logik in `src/lib/ishar/`) | **Lücke (noch nicht portiert)** |
| T5 `B == 71`, `facing == 4`, `-19` → `ANIMALS.IO` Modus `1` (`Save 7442`, `Save 7392`) sowie Verbrauch ohne Szene `35` | Vollständig nativ belegt (Verbrauch unabhängig von `scene == 35`; Schalter/Tür `11` nur bei aktivem `ANIMALS.IO`) | Nicht vorhanden in `src/lib/ishar/` (insbesondere kein `B == 71`-Zelltrigger und keine `0x4ad8[11]`/`0x4aa4[11]`-Kette in `door-mechanics.ts` oder `original-*-runtime.ts`) | **Lücke (noch nicht portiert)** |

---

## 5. Abnahmegrenzen, Integrität und Protokollchecks

- **Abnahmegrenzen:**
  - T6 wurde nativ mit `Save 895 == M_159` (`WorldMap[159] != 0`) geprüft; der vorzeitige Abbruchzweig `ANIMALS.IO 0x00121..0x00137` bei `Save 895 == 0` ist statisch `known`, nativ nicht separat erneut gefahren (`unknown`).
  - Bei T5 ohne Szene `35` wurde `scene = 30` getestet; der analoge Fall `scene = 51` (in dem `ANIMALS.IO` ebenfalls geladen ist, aber keine `PCAVE`-Tür `11` steht) wurde nicht isoliert nativ geprüft (`unknown`).
  - Im Kit erfolgte ausschließlich ein statischer Code-Abgleich gegen Commit `d4fa01598c68`.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** `5/5` Ergebnis-Saves (`WTFAA`, `WTFAB`, `WTFBA`, `WTFCA`, `WTFDA`) nach Neustart erneut geladen und als `*R` gespeichert — jeweils **0 Fachwrites** (nur 2–3 Uhr-/Tick-Bytes).
- **Ungültige Versuche:** `0` (alle 5 Läufe und 5 Reloads auf Anhieb gültig; keine Kämpfe ausgelöst).
- **Integrität:** Alle `311` Originaldateien per SHA256 vorher/nachher bitidentisch (`diff` leer); Kit-Arbeitsbaum unverändert.
