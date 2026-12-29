# Ishar 2: Bündel 6b (`W23`, `W24`, `D12`) & Bündel 6d (`K6`) — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Grundlage:** Patch-Rezepte `N151` (`ishar2-bundle6-recipes.md`).  
**Evidenzklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nativ nicht belegt).  
**Referenzbasis:** Unmodifizierte Ausgangswerte liegen ausschließlich intern unter `SW-WSY-1`; sämtliche synthetischen Testwerte sind als **mit Patch** gekennzeichnet. Gold, Preise und Gates werden ausschließlich symbolisch dargestellt (`G`, `P`, `S_min`, `±Δ`, `(T_0, E_0)`, `(1, P_E)`); keine Item-Namen, keine Originaltexte, keine Story- oder Szenenbeschreibungen.

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `SOURIS.IO` | `78df7c73f880` | Sockel `mat 69` (`0x0086c..0x008cb`, `MAIN 0x50ae`), Boden-Drop (`0x008cf..0x009f0`, `L_00a1b`) |
| `DRUIDE4.IO` | `6b66d1ed23c3` | Szene `59` (`0x0005e`: `MAIN 0x50b4 == 0`, `0x00087..0x00093`: `cforme 0` = `mat 69`, `0x0009b..0x000fb`: Voll-Prüfung `0x50ae` → `0x50b4 = 1`) |
| `TAVERNE.IO` | `ea315973f218` | Preisberechnung `0x0018d..0x001e4` (`odirb(0x12) == 3`, einmaliges `- 1000` an `0x001cd`), Zahlungs-Gate `0x00239` & Abzug `L_00b41` |
| `MAIN.IO` | `bfab5e917593` | Szenen-Loader `0x01c88` (`druide4.IO`, `scene == 59`), Taverneneingang `0x0315f..0x0324f` (`t = abs(B) - 1`, `shimb(TAVERNE, 0x000c)`) |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 82..83`, `106..110`, `336..935`, `1006/1026`, `1036`, `8039..8238`) |

---

## 2. Zusammenfassung (`Bündel 6b` & `Bündel 6d`, Start-Saves mit Patch)

| Fall | Start → Ziel (mit Patch) | Statisch | Nativ | Gegenprobe | Reload `N -> R` |
|---|---|---|---|---|---|
| **W23** (`mat 69` positiv) | `WSYA` (`4382024bbfad`) → `WSYAA` (`ef7b40cde288`) | `known` | **`known`**: **`Save 107: 0 -> 3`** (Slot `1` in `0x50ae`), 4-Feld-Drop **`Save 339 = r_0, Save 539 = c_0, Save 739 = 4, Save 8042 = dir_0`**, `Save 1037: 3 -> 0`, Cursor `0` | `Save 106` bleibt `2`, `Save 108..110` bleiben `0` | `WSYAAR` (`6f384bf11f18`): **0 Fachwrites** (nur 3 Uhrbytes) |
| **W24-A** (`mat 69` Ablehnung, Fremdcode `9`) | `WSYB` (`8b13fc3b9b80`) → `WSYBA` (`4e4bc680aea9`) | `known` | **`known`**: **0 Fachwrites** (nur 2 Uhrbytes; `Save 106..110` unverändert, kein Boden-Drop auf `World[9]`, Cursor bleibt `9`) | `SOURIS.IO 0x008cb -> L_00a1b` überspringt Boden-Drop | `WSYBAR` (`1a19c6c2f964`): **0 Fachwrites** (nur 3 Uhrbytes) |
| **W24-B** (`mat 69`, alle 5 Slots voll `[2..6]`) | `WSYC` (`aa7a6e9f92b8`) → `WSYCA` (`ccba6020843a`) | `known` | **`unknown`** (Abnahmegrenze: `DRUIDE4.IO 0x0009b..0x000fb` schließt beim Laden sofort ab (`Save 83: 0 -> 1`) und entfernt `mat 69`, bevor geklickt werden kann) | — | nicht anwendbar |
| **D12** (Boden-Drop-Sperre auf `mat 69`) | `WSYB` → `WSYBA` (`4e4bc680aea9`) | `known` | **`known`**: **0 Writes auf `Save 336..935` und `Save 8039..8238`** (inkl. Nachbar-Sentinels `World[10] = [1,1,1,1]`) sowie **0 Writes auf `Save 106..110`** | Sobald `mat 69` auf derselben Zelle `(r_0, c_0)` entfernt ist (`WSYCA`), droppt derselbe Klick regulär auf `Save 339/539/739/8042` | `WSYBAR` (`1a19c6c2f964`): **0 Fachwrites** |
| **K6** (`TAVERNE` `t = 14`, nur Weg A freigegeben) | kein Lauf | `known` | **`unknown`**: DOSBox-X-Binary auf der Box ist ohne Debugger (`C_DEBUG`) kompiliert; Weg B ausgeschlossen, nichts erzwungen | `unknown` | `unknown` |

---

## 3. Detailbefunde

### 3.1 Bündel 6b — `W23`, `W24` und `D12` am Sockel `mat 69` (Basis `SW-WSY-1`, mit Patch)
- **Statischer Vertrag (`SOURIS.IO 0x0086c..0x008cb`, `DRUIDE4.IO 0x0005e..0x000fb`):**
  - `SW-WSY-1` liegt unverbraucht vor (Sockel-Phase aktiv, alle `0x50ae`-Slots frei; konkrete Ausgangswerte nur intern unter `SW-WSY-1`). `DRUIDE4.IO 0x00087..0x00093` aktiviert auf Distanz `0` (`odirb(0x0e) == 0`) `cforme 0` (`mat 69`).
  - Bei Linksklick auf `mat 69` mit Item am Cursor prüft `SOURIS.IO 0x0086c..0x008cb`, ob der Code in `2..6` liegt und ein Slot `0` in `MAIN 0x50ae` (`Save 106..110`) frei ist; bei Erfolg schreibt es den Code in den ersten freien Slot und fällt anschließend in den 4-Feld-Boden-Drop. Bei Fremdcode oder vollen Slots springt `0x008cb` über `L_00a1b` am Boden-Drop vorbei (0 Writes).
- **W23 (`WSYA -> WSYAA`, `ef7b40cde288`, harter Reset vorab):**
  - Patch: `Save 106..110 = [2, 0, 0, 0, 0]`, `c0 bp[0] = 3`, `World[3] = 0`.
  - Klick auf `mat 69` schrieb exakt **`Save 107: 0 -> 3`** (Slot `1`), **`Save 339 = r_0, Save 539 = c_0, Save 739 = 4, Save 8042 = dir_0`**, `Save 1037: 3 -> 0` (Cursor `0`). Gegenprobe: `Save 106` blieb `2`, `Save 108..110` blieben `0`. Reload `WSYAAR` (`6f384bf11f18`): **0 Fachwrites**.
- **W24-A & D12 (`WSYB -> WSYBA`, `4e4bc680aea9`, harter Reset vorab):**
  - Patch: `Save 106..110 = [0, 0, 0, 0, 0]`, `c0 bp[0] = 9`, `World[9] = 0`, Nachbar-Sentinels `World[10] = [1, 1, 1, 1]`.
  - Klick auf `mat 69` erzeugte **0 Fachwrites** (nur 2 Uhrbytes im Diff; `Save 106..110`, `World[9]` und `World[10]` unverändert; Cursor `9` blieb erhalten und wurde in `c0 bp[0]` zurückgelegt). Reload `WSYBAR` (`1a19c6c2f964`): **0 Fachwrites**.
- **W24-B & D12-Gegenprobe (`WSYC -> WSYCA`, `ccba6020843a`, harter Reset vorab):**
  - Patch: `Save 106..110 = [2, 3, 4, 5, 6]`, `c0 bp[0] = 3`, `World[3] = 0`.
  - Beobachtung: `DRUIDE4.IO 0x0009b..0x000fb` prüft beim Laden bereits auf 5 belegte `0x50ae`-Slots + `class == 51` in der Party, setzt sofort **`Save 83: 0 -> 1` (`MAIN 0x50b4 = 1`)** und beendet die Sockel-Phase (`cstart24 L_00176`), wodurch `mat 69` verschwindet. Der Klick auf `(128, 92)` landete danach als regulärer Boden-Drop (`Save 339/539/739/8042`), was gleichzeitig als Gegenprobe zu `D12` belegt, dass auf Zelle `(r_0, c_0)` ausschließlich aktives `mat 69` den Boden-Drop sperrt. `W24-B` selbst bleibt damit nativ **`unknown`** (statisch `known` in `SOURIS.IO 0x0089e..0x008cb`).

### 3.2 Bündel 6d — `K6` (`TAVERNE.IO` Quirk `t = 14`, nur Weg A freigegeben)
- **Statischer Vertrag (`TAVERNE.IO ea315973f218`, `MAIN.IO bfab5e917593` — `known`):**
  - `MAIN.IO 0x0315f..0x0324f` übergibt `t = abs(B) - 1 ∈ {0..14}` via `shimb(TAVERNE, 0x000c)`. Bei `t = 14` und Schlafen (`odirb(0x12) == 3`) berechnet `TAVERNE.IO 0x00199` den Preis `P_rast_14` (`> 2 * 1000`, symbolisch `2 * 1000 + P_rest`). `0x001bf..0x001cd` zieht jedoch **nur einmal** `1000` ab (`smainw(0x4c9a) = 1`), wodurch ein **unnormalisiertes Paar `(1, P_E)` mit `P_E >= 1000`** entsteht. Das Zahlungs-Gate `0x00239` vergleicht Tausender zuerst (`1 < T_0` für `G_start = (2, E_0)` mit `G_start < P_rast_14`) und lässt die Zahlung samt Borgen in `L_00b41` durch.
- **Prüfung Weg A (Laufzeit-Eingriff per DOSBox-X-Debugger) — nativ `unknown`:**
  - Die installierte DOSBox-X-Version (`2025.02.01`) ist ein Non-Debug-Build ohne einkompilierten Debugger (`C_DEBUG` nicht aktiv; weder `DOSBox-X Debugger`/`Heavy Debugger`/`MEMDUMP`/`BPINT` im Binary noch externe Debugger vorhanden).
  - Da ausschließlich Weg A freigegeben und Weg B (Kopie-/Dateiänderung) ausgeschlossen ist, wurde sauber abgebrochen und `K6` als **statisch `known`, nativ `unknown`** dokumentiert.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Fall | Original (`known` / `unknown`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| **W23 / W24 / D12** (`mat 69`, `MAIN 0x50ae`) | `W23`, `W24-A`, `D12` nativ `known`; `W24-B` statisch `known` / nativ `unknown` | Kein `mat 69`-/`0x50ae`-Sockel-Handler in `src/lib/ishar/` oder `src/routes/playtest.tsx` (`original-ground-runtime.ts` modelliert nur reguläre Boden-Drops) | **Lücke (noch nicht portiert)** |
| **K6** (`TAVERNE` Schlafen `t = 14`, `0x001cd`, `0x00239`) | Statisch `known`, nativ `unknown` (kein Debugger-Build) | `src/lib/ishar/original-tavern.ts:19` validiert `0..14` nur für Mahlzeiten; `src/routes/playtest.tsx:1343` bietet nur Lauschen und Essen, keinen Schlafen-Handler (`odirb(0x12) == 3`) | **Lücke (Schlafen-Pfad noch nicht portiert)** |

---

## 5. Abnahmegrenzen, Integrität und Checks

- **Ungültige Versuche:** `3` fehlgeschlagene `WSYBG`-Speicherversuche bei aktiver `mat 69`-Distanz-`0`-Hitbox (Drop-Klick auf `(20, 118)`, `(15, 35)` sowie nach Linksdrehung auf `(128, 118)` blieben wegen `DRUIDE4.IO 0x00087` gesperrt; kein Save geschrieben). Keine Kämpfe ausgelöst.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** `W23` (`WSYAA -> WSYAAR`) und `W24-A / D12` (`WSYBA -> WSYBAR`) zeigten jeweils **0 Fachwrites**.
- **Originale:** Alle `311` Dateien vor und nach dem Lauf per SHA256 geprüft (`diff` leer); Kit-Arbeitsbaum unverändert.
