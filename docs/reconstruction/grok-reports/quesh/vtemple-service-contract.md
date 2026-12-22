# Ishar 2 – Statischer Vertrag: `VTEMPLE.IO` & Tempel-/Heildienste-Prüfung (gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `VTEMPLE.IO` (`dd2f1d2e7e10`), `MAIN.IO` (`bfab5e917593`) sowie Abgleich über alle 142 Ishar-2-`.IO`-Skripte (inkl. `PPECHAP.IO` `8d1c67dcccb1`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Originaltexte.

---

## 1. Kernbefund zu `VTEMPLE.IO` (`dd2f1d2e7e10`, `known`)

**`VTEMPLE.IO` enthält KEINE Tempel-Dienste, KEIN Menü, KEINE Heilung/Wiederbelebung/Entgiftung und KEINE Save-Writes.**

- **Tatsächliche Rolle (`known`):** `VTEMPLE.IO` (Modul-ID `0x0019`, Einstieg `0x00018`, Code `0x00018`–`0x00658`, 100 % dekodiert) ist ein reines **3D-Außenwelt-Fassaden-/Dekor-Skript** für die Stadt-Außenkarte (`ishar2-out3` / `VILLE`):
  - **Laden & Starten in `MAIN.IO`:** `0x01bcf cload 0x0019, 'vtemple.IO'`, `0x0241c clive 0x0019`, `0x02709 cunload 0x0019`.
  - **Ablauf in `VTEMPLE.IO`:** Bindet sich per `cfindtyp 0x0005` / `clinking` (`0x0001d`–`0x00024`) an den Außenwelt-Renderer, verzweigt über die 4 Kompass-Blickrichtungen `MAIN[0x2ab6] ∈ {1, 2, 3, 4}` (`0x0003c`), durchläuft ausgehend von Spielerposition `MAIN[0x2ab4]`/`MAIN[0x2ab5]` (90×90-Karte) die sichtbaren Sichtkegel-Zellen (`Tiefe 0..7`, `Spalte -2..+2`) und zeichnet in `L_00465` (`0x00465`–`0x0059a`) ausschließlich für Kartenzellen mit **`MAIN[0x0080][x][y] == 1`** perspektivische Fassaden-Sprites (`cputnat`/`cxputat` mit Perspektiv-Tabelle `L_0059b`–`0x00658`).
  - **Persistente Save-Writes:** **0.** Keine Zugriffe auf Gold (`0x2d68`/`0x2d80`), HP (`0x2d5c`), MaxHP (`0x2d74`), Status-Icons (`0x4b88`, `Save 7579`), Inventar (`0x2d8e`) oder Zeit (`0x4fc6`–`0x4fca`).
  - **Delegationen / Signale:** **Keine** (weder `clive` noch `csend`).

---

## 2. Prüfung auf alternative Tempel-/Heildienst-Skripte in Ishar 2 (`known`)

Ein vollständiger Scan aller 142 Ishar-2-`.IO`-Skripte nach Dateinamen sowie nach Code-Referenzen auf `0x4b88` (`Save 7579`, Status-Icons) und `0x2d74` (`Save 1016`, MaxHP) ergibt:
- **Kein `TEMPLE.IO` vorhanden:** Es existiert im gesamten Spiel kein Tempel-Dienstleistungs-Skript (weder kostenpflichtig noch kostenlos) für Wiederbelebung oder Tempel-Entgiftung.
- **Heilung / Entgiftung / Regeneration im Spiel verteilen sich stattdessen auf:**
  1. **`GESORT.IO` (`71f842f2a804`):** Zaubersystem (`0x4b88` = 8 Treffer, `0x2d74` = 2, `0x2d5c` = 13) – Heil-/Entgiftungszauber durch Party-Zauberer.
  2. **`FRISE.IO` (`27117c124caf`):** Inventar-Benutzung (`L_03ccf`: `-57` Heilung, `-50` Food, `16` Tränke) – bereits separat vertraglich gebunden.
  3. **`TAVERNE.IO` (`ea315973f218`):** Übernachten (`L_006a1`: `+15` Food, `+50` `0x2eee`, `+trunc((MaxHP-HP)/5)` HP) – bereits separat vertraglich gebunden.
  4. **`PPECHAP.IO` (`8d1c67dcccb1`, Modul-ID `0x0072`, 41 Zeilen):** Kostenloses Regenerations-/Rast-Skript (`MAIN.IO 0x00c8c` / `0x0313b`).
  5. **`DJFONT.IO` (`e6c4cbd38e0c`, 56 Zeilen):** Dungeon-Heilbrunnen (`HP += 1` geklemmt gegen `MaxHP`, ohne Gold, ohne Status-Räumung).

---

## 3. Enger statischer Vertrag für das Regenerations-Skript `PPECHAP.IO` (`8d1c67dcccb1`, `known`)

Da `VTEMPLE.IO` ein reiner 0-Write-Renderer ist, wird der einzige gefundene allgemeine kostenlose Regenerations-Innenraum (`PPECHAP.IO`, 100 % dekodiert, `0x00018`–`0x000db`) direkt mitvertraglich spezifiziert:

- **Einstieg & Guards (`0x00018`–`0x000db`):**
  - Geladen über `MAIN.IO` (`0x00c8c` / `0x0313b`, Modul-ID `0x0072`). Keine Kosten, kein Menü, kein Zeitfortschritt auf `Save 44/46/48`.
  - Steuert eine Tick-Schleife `L_00026`–`0x000c7` über den persistenten Countdown-Zähler **`Save 1236` (`MAIN[0x2e6e][0]`, BE16)**:
    - Pro Frame-Tick (`cstop` bei `0x000b9`): `Save 1236 -= 1`, lokaler Zähler `odirb(0x0f) += 1`.
    - Immer wenn `odirb(0x0f) >= 10` (`0x00035`): Regenerations-Durchlauf über alle Slots `c = 0..4` (`L_00046`–`0x000b3`), danach `odirb(0x0f) = 0`.
    - Schleife endet, sobald `Save 1236 <= 0` (`0x000ba`); wartet auf geschlossenes Inventar (`MAIN[0x2ab7] == 0`, `0x000c9`), setzt `MAIN[0x007b] = 1`, `cexit`.
  - **Slot-Gate (`0x00046`):** Nur Slots `c ∈ 0..4` mit **`HP(c) > 0`** (`Save 996+2c`, kein `class != -1`-Check; tote Figuren mit `HP <= 0` werden **nicht** wiederbelebt oder geheilt).
- **Exakte Save-Write-Reihenfolge (`known`):**
  1. Pro Tick: `Save 1236` (`0x2e6e[0]`) `-= 1`.
  2. Alle 10 Ticks, für `c = 0..4` mit `HP(c) > 0`:
     - Falls `Save 996+2c < Save 1016+2c`: `Save 996+2c += 1` (HP).
     - Falls `Save 1321+c < 100`: `Save 1321+c += 1` (`0x2eee`).
     - Falls `Save 1326+c < 100`: `Save 1326+c += 1` (Food).
  - Status-Icons (`Save 7579+10c+j`) und Pending-Schaden (`Save 1266+2c`) werden **nicht** verändert.
- **No-Op / Abbruchverhalten (`known`):**
  - Bei `VTEMPLE.IO`: immer **0 Save-Writes** unabhängig von Blickrichtung, Position oder Kartenzelle.
  - Bei `PPECHAP.IO`: startet `Save 1236` bereits bei `<= 0` (z. B. `1` → nach 1 Tick `0`, `odirb(0x0f) = 1 < 10`), erfolgt 0 Regenerations-Write (nur `Save 1236 -= 1`); sind alle lebenden Slots bereits auf `HP == MaxHP`, `0x2eee == 100`, `Food == 100`, erfolgen 0 Party-Writes.

---

## 4. Synthetische Testfälle (5 eindeutige Start-/Endzustände)

Alle Werte rein synthetisch.

| # | Skript / Szenario | Startzustand | Eingabe / Ablauf | Erwarteter Endzustand |
|---|---|---|---|---|
| **T1** | `VTEMPLE.IO` auf Tempel-Zelle (`MAIN[0x0080] == 1`) | Beliebige Party (`c0: HP=10/40, Icon0=99, Gold=1.000`, `c1: HP=0/30`), Blickrichtung `1..4` | Betreten / Rendern von `VTEMPLE.IO` | **0 Save-Writes** (alle 8359 Save-Bytes bit-identisch) |
| **T2** | `PPECHAP.IO` Standard-Regeneration (20 Ticks) | `Save 1236 = 20`; `c0(HP=10/40, 2eee=50, Food=60)` | Ablauf bis `Save 1236 == 0` (2× 10 Ticks) | `Save 1236 = 0`; `c0(HP=12, 2eee=52, Food=62)` |
| **T3** | `PPECHAP.IO` Cap-Prüfung & toter Slot (`HP == 0`) | `Save 1236 = 20`; `c0(HP=39/40, 2eee=99, Food=100)`, `c1(HP=0/30, 2eee=10, Food=10)` | Ablauf bis `Save 1236 == 0` | `Save 1236 = 0`; `c0(HP=40, 2eee=100, Food=100)`, **`c1` unverändert (`HP=0, 2eee=10, Food=10`)** |
| **T4** | `PPECHAP.IO` weniger als 10 Ticks (`Save 1236 = 9`) | `Save 1236 = 9`; `c0(HP=10/40, 2eee=50, Food=60)` | Ablauf bis `Save 1236 == 0` | `Save 1236 = 0`; **`c0` unverändert** (Schwellwert `odirb(0x0f) >= 10` nie erreicht) |
| **T5** | `PPECHAP.IO` Status-Icons bleiben unberührt | `Save 1236 = 10`; `c0(HP=10/40, Icon0=99, PendingDmg=5)` | Ablauf bis `Save 1236 == 0` | `Save 1236 = 0`; `c0(HP=11)`, **`Save 7579 = 99` und `Save 1266 = 5` unverändert** |

---

## 5. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden:**
  - `src/lib/ishar/ishar-auto-import.ts:1112` ordnet `VTEMPLE` bereits korrekt als reines Außenwelt-Dekor-Skript der Szene `ishar2-out3` zu (`["FVILLE", ..., "VTEMPLE"]`).
  - `src/lib/ishar/ishar2-save-layout.ts` deckt alle betroffenen Offsets (`996, 1016, 1236, 1321, 1326, 7579`) ab.
- **Konkrete Feststellungen / Lücken gegen `f2a77b9`:**
  1. **Kein Tempel-Service-Adapter für `VTEMPLE.IO` nötig (und darf nicht erfunden werden):** `VTEMPLE.IO` hat im Original exakt `0` Dienstleistungs- und `0` Save-Write-Logik.
  2. **Kein `PPECHAP.IO`- / `DJFONT.IO`-Adapter vorhanden:** Falls die kostenlose `PPECHAP`-Regeneration (`Save 1236`) oder der Dungeon-Brunnen (`DJFONT.IO`) im Kit nachgebildet werden sollen, existiert dafür in `f2a77b9` noch keine Runtime-Funktion.
  3. **Offener Punkt (`suspected`):** Für echte Heilung/Entgiftung/Wiederbelebung im Spiel bleibt als nächster statischer Baustein das Zaubersystem **`GESORT.IO` (`71f842f2a804`)** zu untersuchen (einziges nicht-`FRISE`-Skript mit 8 Zugriffen auf `Save 7579` / `0x4b88`).
