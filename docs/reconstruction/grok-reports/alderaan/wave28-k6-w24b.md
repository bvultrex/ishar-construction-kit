# Ishar 2 – Welle 28: `K6` (Debug-Build & Laufzeit-Eingriff) und `W24-B` nativ

**Datum:** 2026-12-29 (Europe/Berlin, UTC+1)  
**Umfang:** Lokaler DOSBox-X-Debug-Build (`2025.02.01`, `--enable-debug=heavy`), native Prüfung von **`K6`** (Taverne Quirk `t = 14`, **mit Laufzeit-Eingriff** per Weg A) inkl. zweier Gegenproben (`t = 14` Ablehnung und `t = 13` normalisiert) sowie **`W24-B`** (Sockel `mat 69`, Übergang 4-von-5 → 5-von-5 inkl. Abschluss-Phase `Save 83`) mit Gegenprobe (`3-von-5 -> 4-von-5`) und Reload-Checks (`N -> R`).  
**Abgrenzung (`known`):** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`); keine native Kit-Abnahme, keine Codeänderungen, keine Commits. Alle Gold- und Preisangaben ausschließlich symbolisch (`G_start`, `P_rast_14`, `P_rast_13`, `P_E`, `P_rest`, `E_0`, `E_max`, `Δ_rest`). Ungepatchte Basiswerte stehen ausschließlich als Verweise (`SW-WSZ-1`, `SW-WSZ-2`).

---

## 1. Lokaler DOSBox-X-Debug-Build (`known`)

- **Quelle & Version:** Tarball `dosbox-x-v2025.02.01` passend zum installierten DOSBox-X (`2025.02.01 SDL2`).
- **Build-Konfiguration:** Lokal in einer eigenen Arbeitsumgebung mit `configure --enable-sdl2 --enable-debug=heavy --disable-opengl --disable-avcodec --disable-mt32 --disable-fluidsynth --disable-slirp --disable-alsa-midi --disable-fpu-x86` und `make -j8`.
- **Abhängigkeiten:** Reguläre apt-Pakete (`build-essential`, `autoconf`, `automake`, `pkg-config`, `libsdl2-dev`, `libncurses-dev`, `zlib1g-dev`, `libpng-dev`, `libx11-dev`, `libxkbfile-dev`).
- **Ergebnis & Aufwand (`known`):** Erfolgreich im ersten Anlauf (`exit_code = 0`), Gesamtdauer **~4,8 Minuten** (`288,6 s`), lokales Debug-Binary mit aktiver Heavy-Debugger-Konsole (`MEMDUMPBIN`, `SM`, `BPINT`, `HEAVYLOG`).
- **Systemintegrität (`known`):** Kein `make install`; das installierte System-DOSBox-X blieb vollständig unangetastet. Die Debug-Instanz lief isoliert mit eigener Conf-Kopie und wurde nach Abschluss beendet.

---

## 2. `K6` per Weg A — Taverne Quirk `t = 14` (**Laufzeit-Eingriff**) (`known`)

### 2.1 Statische und dynamische Herleitung der Speicheradresse (`known`)

1. **Statische Herleitung (ALIS-DOS-Kontextlayout):**
   - Jeder aktive ALIS-Skriptkontext besitzt im konventionellen DOS-RAM eine Basisadresse `context` (`vram`-Segment), relativ zu der kurze Direkt-Operanden (`odirb`, Tag `18`) über `(context + off) & 0xffff` adressiert werden (`TAVERNE.odirb(0x0c)` liegt somit exakt bei `context + 0x0c`).
   - Im Kontext-Header direkt vor `context` stehen die Skript-ID `w(0)` bei `context - 0x10` (`0x002f` für `TAVERNE.IO`, `0x0000` für `MAIN.IO`), das doppelte Modulsegment bei `context - 0x06` und `context - 0x12` sowie die Aktiv-Bytes `0x01, 0x01` bei `context - 0x02..-0x01`.
   - `MAIN.IO 0x0324f` übergibt den Karten-Parameter `t = abs(B) - 1` über `MAIN 0x51bd` per `shimb(TAVERNE, 0x000c)` in `TAVERNE.odirb(0x0c)`.
2. **Verifikation im DOSBox-X-Debugger (`MEMDUMPBIN 0000:0000 100000`, `known`):**
   - Basis-Save **`SW-WSZ-2`** (Karte 3, regulärer Taverneneinstieg mit Ausgangswert `t = t_0`, nur intern unter `SW-WSZ-2`). Keine Spiel- oder Kopie-Dateien wurden für den Zustand `t = 14` verändert; ausschließlich die normalen Gold-Startpatches nach N151 wurden auf den Saves `WSZC`, `WSZD` und `WSZE` angewendet und geloggt.
   - Nach regulärem Betreten der Taverne und Debugger-Halt (`Alt+Pause`) fand die Kontext-Prüfung über alle drei Läufe deterministisch genau **einen** `TAVERNE.IO`-Kontext und genau **einen** `MAIN.IO`-Kontext:
     - **`TAVERNE.IO`-Kontextbasis:** `0x1effa` → **`TAVERNE.odirb(0x0c)`** = physikalisch **`0x1f006`** (DOS-Segment:Offset **`1F00:0006`**), Ausgangswert vor Eingriff: nur intern unter `SW-WSZ-2`.
     - **`MAIN.IO`-Kontextbasis:** `0x193b0` (bestätigt über `MAIN 0x51bd` (Wert nur intern unter `SW-WSZ-2`) sowie die gepatchten `c0`-Goldworte bei `MAIN 0x2d68` / `0x2d80`).
   - **Laufzeit-Eingriff:** Unmittelbar vor dem Klick auf **Schlafen** (`odirb(0x12) == 3`) wurde im Debugger `SM 1F00:0006 0E` (`t = 14`, bzw. `0D` für `t = 13` in Gegenprobe B) ausgeführt und per erneutem `MEMDUMPBIN` verifiziert (`0x1f006: t_0 -> 14` bzw. `t_0 -> 13`).

### 2.2 Messungen & Gegenproben (`known`, alle mit **Laufzeit-Eingriff**)

| Probe | Saves (`In -> N -> R`) | Laufzeit-Eingriff (`1F00:0006`) | Start-Gold `c0` (symbolisch, `c1..c4 = 0`) | Live-RAM nach Klick auf Schlafen (`MAIN 0x4c9a`, `MAIN 0x4c98`) | Gate `0x00239` & Zahlung (`L_00b41`/`L_00b6f`) | Reload `N -> R` |
|---|---|---|---|---|---|---|
| **K6 Hauptprobe** | `WSZC` (`bd5968ce213d`) → `WSZCB` (`464774614f89`) → `WSZCBR` (`0685731b44ac`) | `t_0 -> 14` (`0E`) | `(2, E_0)` mit `0 < E_0 < P_rest`, also **`G_start < P_rast_14`** | **`T_preis = 1`, `E_preis = P_E >= 1000`** *(unnormalisiertes Paar `(1, >=1000)` direkt im RAM bestätigt)* | **Gate lässt durch** (`T_preis = 1 < T_party = 2` trotz `G_start < P_rast_14`); `Save 1007: 2 -> 0`, `Save 1027: E_0 -> 0` (`c0` komplett geleert, unbezahlter Fehlbetrag `P_rast_14 - G_start > 0`); Rast komplett ausgeführt (`Save 45/47`, `Save 1324..1330`) | **0 Fachwrites** (nur Uhr `Save 45/49` & Umgebungs-NPCs) |
| **K6 Gegenprobe A (Grenze `T_party == 1`)** | `WSZD` (`dee0e6231bac`) → `WSZDA` (`3747f052108c`) → `WSZDAR` (`e63c371e8210`) | `t_0 -> 14` (`0E`) | `(1, E_max)` mit `T_party == 1`, `E_max < 1000 < P_E` | **`T_preis = 1`, `E_preis = P_E >= 1000`** *(identisch unnormalisiert)* | **Gate lehnt ab (`-21`)**, da `T_preis == T_party == 1` und `P_E > E_max`; **0 Gold-Writes** (`Save 1006..1015` / `1026..1035` unverändert), keine Rast | **0 Fachwrites** (nur Uhr & Umgebungs-NPCs) |
| **K6 Gegenprobe B (`t = 13` normalisiert)** | `WSZE` (`bd5968ce213d`) → `WSZEA` (`05bd5d54e23c`) → `WSZEAR` (`ba9cb87f519c`) | `t_0 -> 13` (`0D`) | `(2, E_0)` *(identisch zu `WSZC`)*, hier `G_start >= P_rast_13` | **`T_preis = 1`, `E_preis = P_E_13 < 1000`** *(regulär normalisiert)* | **Gate lässt regulär durch**; `Save 1007: 2 -> 0`, `Save 1027: E_0 -> Δ_rest` mit exaktem positivem Restgold `Δ_rest = G_start - P_rast_13 > 0` (reguläres Borgen in `L_00b6f`); Rast komplett ausgeführt | **0 Fachwrites** (nur Uhr & Umgebungs-NPCs) |

- **Zusatzbeobachtung UI-Darstellung (`known`):** Im Bestätigungsdialog von `WSZCB` (`t = 14`) verkettet die Original-Ausgabe `T_preis = 1` direkt vor das vierstellige `P_E >= 1000`, sodass eine fünfstellige Preisdarstellung entsteht — ein direktes visuelles Folge-Symptom des fehlenden zweiten `-1000`-Abzugs an `TAVERNE.IO 0x001cd`.
- **Bewertung `K6` (`known`):** **Nativ bestätigt (mit Laufzeit-Eingriff per Weg A).** Unnormalisiertes Zweiwort `(1, >=1000)`, fehlerhafte Gate-Freigabe an `0x00239` bei `T_party = 2` und `G_start < P_rast_14`, vollständige Leerung von `c0` mit unbezahltem Fehlbetrag sowie saubere Abgrenzung gegen `T_party = 1` (Ablehnung) und `t = 13` (normalisiert, positives Restgold) sind nativ gemessen und im Reload stabil.

---

## 3. `W24-B` nativ — Sockel `mat 69` Abschluss-Phase (`4-von-5 -> 5-von-5`) (`known`)

- **Basis-Save:** **`SW-WSZ-1`** (entspricht `SW-WSY-1`, Karte 4, aktive Sockel-Szene `mat 69`).
- **Hauptprobe `W24-B` (`WSZA` `1baa1a080fdb` → `WSZAA` `be415278a7ad` → Reload `WSZAAR` `802477749580`):**
  - **Patch (`WSZA`):** `Save 106..110 = [2, 3, 4, 5, 0]` (4 Slots in `MAIN 0x50ae` belegt), `Save 1036..1037 = 6` (5. Code in `c0 bp[0]`), `World[6]` geleert.
  - **Aktion:** Code `6` aus `c0 bp[0]` aufnehmen → 1× Linksklick auf Sockel `mat 69` `(128, 92)`.
  - **Beobachtete Writes (`WSZA -> WSZAA`, 8 Diffs, davon 6 Fachwrites + 2 Uhrbytes `Save 45/49`):**
    - **`Save 110: 0 -> 6`** (5. Slot von `MAIN 0x50ae` belegt → `[2, 3, 4, 5, 6]`), **`Save 1037: 6 -> 0`** (Cursor frei).
    - **`Save 83: 0 -> 1`** (`MAIN 0x50b4 = 1`, Abschluss-Flag der Sockel-Phase in `DRUIDE4.IO 0x000f5` gesetzt).
    - **4-Feld-Drop & Bereinigung:** `Save 342: 0 -> r_0`, `Save 542: 0 -> c_0`, `Save 8045: 0 -> dir_0`; `Save 742` (`WorldMap[6]`) bleibt im End-Save `0`, weil `DRUIDE4.IO L_001d9` (`0x001d4..0x001f0`) unmittelbar beim Phasenabschluss `MAIN 0x2c4e[2..6]` (`WorldMap[2..6]`, `Save 738..742`) wieder auf `0` löscht.
    - **Laufzeit-Zustand:** Der Sockel `mat 69` verschwindet unmittelbar im Viewport; stattdessen erscheint die Folge-Silhouette der abgeschlossenen `DRUIDE4.IO`-Phase.
  - **Reload (`WSZAA -> WSZAAR`):** **0 Fachwrites** (nur Uhr `Save 45/48/49`); `Save 83 == 1` und `Save 106..110 == [2, 3, 4, 5, 6]` bleiben persistent.
- **Gegenprobe `W24-B` (`3-von-5 -> 4-von-5`, `WSZB` `8c2f1bae3407` → `WSZBA` `c6c8fc78ab3a` → Reload `WSZBAR` `d3d936543699`):**
  - **Patch (`WSZB`):** `Save 106..110 = [2, 3, 4, 0, 0]`, `Save 1036..1037 = 5`, `World[5]` geleert.
  - **Beobachtete Writes (`WSZB -> WSZBA`, 8 Diffs, davon 6 Fachwrites + 2 Uhrbytes):** `Save 109: 0 -> 5`, `Save 1037: 5 -> 0`, vollständiger 4-Feld-Drop inkl. **`Save 741: 0 -> 4`** (`WorldMap[5] = 4`, da `DRUIDE4.IO L_001d9` noch nicht auslöst), **`Save 83` bleibt `0`**, Sockel `mat 69` bleibt aktiv.
  - **Reload (`WSZBA -> WSZBAR`):** **0 Fachwrites** (nur Uhr `Save 45/48/49`).
- **Bewertung `W24-B` (`known`):** **Nativ bestätigt.** Der exakte Übergang bei Belegung des 5. Slots (`Save 110`) setzt `Save 83: 0 -> 1`, löscht `WorldMap[2..6]` und entfernt `mat 69` zur Laufzeit; bei 4 von 5 Slots bleibt `Save 83 == 0` und `WorldMap` erhalten.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`) (`known`)

*Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (nur Datei und Zeile, keine native Kit-Abnahme):*

| Fall | Original nativ (DOSBox-X) | Statischer Code-Abgleich im Kit (`d4fa01598c68`) | Abweichung / Lücke |
|---|---|---|---|
| **`K6`** (Taverne Schlafen, `t = 14`) | `TAVERNE.IO 0x00199..0x001e4` implementiert Schlafen (`odirb(0x12) == 3`) mit genau einmaligem `-1000` an `0x001cd` → unnormalisiertes `(1, >=1000)` bei `t = 14`, Gate-Bypass an `0x00239` bei `T_party = 2` und Leerung mit Fehlbetrag. | `src/lib/ishar/original-tavern.ts:18-54` (`originalTavernMealPrice`, `payOriginalTavernMeal`, `beginOriginalTavernMeal`, `finishOriginalTavernMeal` Zeilen `62-86`) deckt ausschließlich den **Mahlzeit**-Pfad (`odirb(0x12) == 2`) ab und normalisiert strikt ganzzahlig (`Math.trunc(value/1000)` / `value % 1000`, Zeile `35` wirft bei nicht normalisiertem Restwort). Ein eigener **Schlafen**-Pfad (`odirb(0x12) == 3`) samt `K6`-Quirk fehlt. | **Lücke:** Tavernen-Schlafen (`odirb(0x12) == 3`) und der `t = 14`-Quirk (`(1, >=1000)` / Gate-Bypass `0x00239`) sind im Kit statisch nicht abgebildet. |
| **`W24-B`** (Sockel `mat 69`, `Save 106..110` → `Save 83`) | 5. Code in `mat 69` schreibt `Save 110`, setzt `Save 83: 0 -> 1` (`MAIN 0x50b4`), löscht `WorldMap[2..6]` (`DRUIDE4.IO L_001d9`) und entfernt `mat 69`. | `src/lib/ishar/original-ground-runtime.ts:39-49` (`dropOriginalGround`) beschränkt Boden-Drops statisch auf `id ∈ {9, 10}` und `view.map === 1`; weder `mat 69` noch `Save 106..110` (`MAIN 0x50ae`), `Save 83` (`MAIN 0x50b4`) oder `DRUIDE4.IO L_001d9` sind vorhanden. | **Lücke:** Sockel-Interaktion `mat 69` und Abschluss-Phase (`Save 83`, `WorldMap[2..6]`-Bereinigung) fehlen im Kit statisch vollständig. |

---

## 5. Checks (`known`)

- **Originale (311 Dateien):** SHA256-Prüfsumme vorher/nachher identisch (`0` Abweichungen).
- **Installiertes DOSBox-X:** Installiertes System-DOSBox-X (`2025.02.01 SDL2`) unverändert; Debug-Build lokal und isoliert (nicht committet).
- **Instanzen & Aufräumen:** Eigene DOSBox-X-Instanzen (regulär & Debug) beendet; temporäre Dateien und RAM-Dumps entfernt.
- **Protokolle & Saves:** Nur Buchstabennamen (`WSZA..WSZE`, keine Überschreibungen), Patches, Basiswerte (`SW-WSZ-1`/`SW-WSZ-2`) und Laufprotokoll ausschließlich intern dokumentiert.
- **Kit & Core:** Unverändert (`git status -s` leer), keine Commits.
- **Sanitizer:** Geprüft (`0` Treffer).
