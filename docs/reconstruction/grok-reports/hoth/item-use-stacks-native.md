# Ishar 2: Stapel-Benutzung (`−57`, `−50`, `−51`) & Fremdcode-Ablehnung auf dem Mund-/Benutzen-Icon (`FRISE.IO L_03ccf`) — Native Gegenprüfung

Stand: 2026-12-22 (UTC+1). Vergleichsbasis: Nachtrag 71 (`item-use-consume-contract.md`, Teil 1) und Kit-Commit `f2a77b9` (privater Kit-Export; kein gemeinsamer Checkout berührt).
Evidenzstufen: **known** = im Originallauf direkt gemessen/belegt; **suspected** = aus Messung und Vertrag abgeleitet; **unknown** = nicht geprüft bzw. ohne Debugger nicht direkt messbar. Kein Gesamt-Grün; jeder Prüfpunkt trägt ein eigenes Verdikt.

**Bezeichner & Datenschutz:** Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes ausschließlich als 12-Zeichen-Präfix. Alle genannten HP-, MaxHP-, Nahrungs-, Schadens-, Inventar-, Status- und Stapelzählerwerte stammen aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Keine Namen, keine Original-Spieltexte, keine Partypositionen, keine Box-Pfade. Alle 311 Originaldateien blieben vorher und nachher hash-identisch (`a7c5d2895314`, **known**).

## 1. Methode & Koordinatenkalibrierung (`known`)

Alle Läufe nutzten Charakterplatz `c = 0` (`class(0) != -1`, lebendig) im geöffneten Charakterblatt.
- **Stapelentnahme `q > 1`:** Ein einfacher Klick auf einen Stapel im Rucksack hebt nur `q = 1`. Für die Fälle mit `q = 3` wurde in `bp0` (UI-Klick `(148, 70)`) ein Hilfs-Item (Code `9`) gepatcht und mit dem Zielstapel in `bp1` (UI-Klick `(148, 42)`) getauscht; dadurch lag der gesamte Stapel `q = 3` am transienten Cursor (`T4bbc`), sodass `q * 5` bzw. `q * 10` eindeutig von `+5`/`+10` unterscheidbar war.
- **Mund-/Benutzen-Icon:** Logische Zone laut Vertrag `x ∈ [184..207]`, `y ∈ [99..115]` (im 320×200-Spielbild mit invertierter Y-Achse `y ∈ [84..100]`); Auslösung per UI-Klick `(195, 92)`.
- **Save/Reload-Protokoll:** Nach jeder Aktion wurde das Charakterblatt geschlossen, auf einen neuen Slot gespeichert (`Nativ nach Aktion`), dieser neu geladen und erneut auf einen neuen Slot gespeichert (`Nativ nach Reload`). In den Byte-Diffs auftretende Änderungen an den Spielzeit-/Tick-Offsets `45` sowie `48..49` sind reine Zeitfortschritte ohne Fachbezug.

## 2. Referenzen

| Referenz | Prüfpunkt / Fall (Startwerte **mit Patch**) | Eingangs-Hash | Nativ nach Aktion | Nativ nach Reload | Kit (`f2a77b9`) |
|---|---|---|---|---|---|
| `SW-U1` | (1a) `−57` Normalfall: `HP=20`, `MaxHP=50`, `q=3` → `HP=35` | `69320d1e3d6a` | `c7883dc9289c` | `1f1e6dc87615` | fehlt (kein Use-Adapter) |
| `SW-U2` | (1b) `−57` Clamp: `HP=40`, `MaxHP=50`, `q=3` → `HP=50` | `ff7aa2ba9368` | `3224cb0a10c6` | `5266f2ed872e` | fehlt (kein Use-Adapter) |
| `SW-U3` | (1c) `−57` Voll-Gegenprobe: `HP=50`, `MaxHP=50`, `q=3` → Verbrauch ohne Ablehnung | `269258251bfe` | `36616e70cfb7` | `7344125d22d3` | fehlt (kein Use-Adapter) |
| `SW-U4` | (2a) `−50` Normalfall: `Food=30`, `q=3` → `Food=60` | `8e703fd0b123` | `9fb869e96422` | `d7366ea47c0b` | fehlt (kein Use-Adapter) |
| `SW-U4B` | (2b) `−50` `signed8` negativ: `Food=−10` (`0xf6`), `q=3` → `Food=20` | `8f829484cb0b` | `3dafebb9eea4` | `827f4df97c49` | fehlt (kein Use-Adapter) |
| `SW-U5` | (2c) `−50` Clamp: `Food=85`, `q=3` → `Food=100` | `4fce73e503b2` | `1b947968b08f` | `f819942def34` | fehlt (kein Use-Adapter) |
| `SW-U6` | (2d) `−50` Voll-Gegenprobe: `Food=100`, `q=3` → Verbrauch ohne Ablehnung | `d94b3b4865b0` | `54fe2f2cd917` | `59b97f1fb7b7` | fehlt (kein Use-Adapter) |
| `SW-U7` | (3a) `−51` Gift/PendingDmg: `HP=45`, `Save 1266=7`, `q=3` → `Save 1266=30`, `Save 7579=99` | `8d5597bb8ca1` | `540365d36a67` | `4f466ccf5a39` | fehlt (kein Use-Adapter) |
| `SW-U7C` | (3b) Kontrolle zu `SW-U7`: Laden + sofort Speichern ohne `−51` → `HP=38`, `Save 1266=7` | `8d5597bb8ca1` | `39e0e499e641` | — | — |
| `SW-U7D` | (3c) Doppel-`−51` im selben Blatt (`q=1` dann `q=2`) → `Save 1266=20`, kein Duplikat `99` | `8d5597bb8ca1` | `49534a48f46b` | `98a2628e1d07` | fehlt (kein Use-Adapter) |
| `SW-U8` | (4) Fremdcode `9` auf Mund-Icon: 0 Fachwrites, Cursor behält `9` | `aab793b64460` | `baadc129ae16` | `a68311c97664` | fehlt (kein Use-Adapter) |

## 3. Ergebnisse je Prüfpunkt

### Prüfpunkt 1: `−57` (HP-Heilung & Voll-Gegenprobe) — Verdikt: `known` (Vertrag bestätigt)

- **Normalfall (`SW-U1`, mit Patch):** Start `HP = 20` (`Save 996..997`), `MaxHP = 50` (`Save 1016..1017`), `bp0 = 9`, `bp1 = −57`, Stapelzähler `Save 7631 = 3`. Nach Tausch (`q = 3` am Cursor) und Klick auf `(195, 92)`:
  - `HP`: `20 → 35` (`+15 = 3 * 5`, Byte-Diff an `997: 20 → 35`), direkt im Spielbild und im Save belegt.
  - Cursor geleert (Normalzeiger im Spielbild), `bp0: 9 → 0`, `bp1: −57 → 9`, `Save 7631: 3 → 0`.
  - Reload (`SW-U1`): 0 Fachabweichungen (nur Zeit-Tick `48..49`).
- **Clamp-Fall (`SW-U2`, mit Patch):** Start `HP = 40`, `MaxHP = 50`, `q = 3`. Nach Klick auf `(195, 92)`:
  - `HP`: `40 → 50` (sauber auf `MaxHP` geklemmt statt `55`, Byte-Diff an `997: 40 → 50`), `Save 7631: 3 → 0`, Cursor geleert.
  - Reload: 0 Fachabweichungen.
- **Voll-Gegenprobe (`SW-U3`, mit Patch):** Start `HP = 50 == MaxHP = 50`, `q = 3`. Nach Klick auf `(195, 92)`:
  - **Keine Ablehnung:** `HP` bleibt `50` (kein Byte-Diff an `996..997`), aber der Stapel wird trotzdem vollständig verbraucht (`Save 7631: 3 → 0`, `bp0: 9 → 0`, `bp1: −57 → 9`, Cursor geleert).
  - Reload: 0 Fachabweichungen.

### Prüfpunkt 2: `−50` (Nahrung / Food & Voll-Gegenprobe) — Verdikt: `known` (Vertrag bestätigt)

- **Normalfall (`SW-U4`, mit Patch):** Start `Food = 30` (`Save 1326`), `q = 3`, `Save 7638 = 3`. Nach Klick auf `(195, 92)`:
  - `Food`: `30 → 60` (`+30 = 3 * 10`, Byte-Diff an `1326: 30 → 60`), `Save 7638: 3 → 0`, Cursor geleert.
  - Reload: 0 Fachabweichungen.
- **`signed8`-Nachweis (`SW-U4B`, mit Patch):** Start `Food = −10` (Byte `0xf6 = 246` an `Save 1326`), `q = 3`. Nach Klick auf `(195, 92)`:
  - `Food`: `246 (−10) → 20` (`−10 + 30 = +20`, nicht `100` wie bei `unsigned8`), `Save 7638: 3 → 0`, Cursor geleert. Belegt `signed8(Food)` direkt nativ.
  - Reload: 0 Fachabweichungen.
- **Clamp-Fall (`SW-U5`, mit Patch):** Start `Food = 85`, `q = 3`. Nach Klick auf `(195, 92)`:
  - `Food`: `85 → 100` (geklemmt auf `100` statt `115`, Byte-Diff an `1326: 85 → 100`), `Save 7638: 3 → 0`, Cursor geleert.
  - Reload: 0 Fachabweichungen.
- **Voll-Gegenprobe (`SW-U6`, mit Patch):** Start `Food = 100`, `q = 3`. Nach Klick auf `(195, 92)`:
  - **Keine Ablehnung:** `Food` bleibt `100` (kein Byte-Diff an `1326`), aber der Stapel wird trotzdem vollständig verbraucht (`Save 7638: 3 → 0`, Cursor geleert).
  - Reload: 0 Fachabweichungen.

### Prüfpunkt 3: `−51` (Gift / PendingDmg + `L_01f41(c, 99)`) — Verdikt: `known` (Vertrag für `L_03ccf` bestätigt; Zusatzbefund zur Hauptschleife)

- **Hauptlauf (`SW-U7`, mit Patch):** Start `HP = 45`, `MaxHP = 50`, `PendingDmg (Save 1266..1267) = 7` (gezielt `!= 0`), Statusliste `Save 7579..7588 = [0..0]`, `bp0 = 9`, `bp1 = −51`, `Save 7637 = 3`.
  - Nach Tausch (`q = 3`) und Klick auf `(195, 92)`:
    - `Save 1266..1267`: `7 → 30` (`3 * 10 = 30`, **Überschreiben**, nicht `7 + 30 = 37`).
    - `Save 7579`: `0 → 99` (erster freier Status-Slot via `L_01f41(0, 99)`).
    - `Save 7637`: `3 → 0`, Cursor geleert (Normalzeiger im Spielbild).
    - `HP` war bereits beim Laden vor dem Klick auf `38` (`45 − 7`) gefallen und blieb im gespeicherten Zustand `38`.
- **Kontrolllauf ohne `−51` (`SW-U7C`):** Laden von `SW-U7` und sofortiges Speichern ohne Benutzung ergab `HP = 38` (`45 − 7`) bei **unverändertem `Save 1266..1267 = 7`**. Damit ist nativ bewiesen, dass `Save 1266` vor dem `−51`-Klick im RAM tatsächlich noch `7` (nicht `0`) war und `L_03ccf` diesen Wert mit `30` überschrieben hat.
- **Doppel-Konsum im selben Blatt (`SW-U7D`):** Auf Basis `SW-U7` wurde zuerst `q = 1` direkt aus `bp1` auf `(195, 92)` benutzt (`PendingDmg = 10`, `Save 7579 = 99`) und unmittelbar danach der Rest `q = 2` per Tausch mit `bp0` auf `(195, 92)` benutzt:
  - Ergebnis nach Aktion: `Save 1266..1267 = 20` (**Überschreiben** von `10` durch `2 * 10 = 20`, nicht `10 + 20 = 30`), Statusliste `Save 7579..7588 = [99, 0, …, 0]` (**keine Duplikate** durch `L_01f41`), `Save 7637 = 0`.
  - Nach dem Schließen des Blatts zog der Tick `20` von `HP = 38` auf `HP = 18` ab (`Save 1266` blieb `20`).
- **Wichtiger Zusatzbefund zur Hauptschleife (außerhalb `L_03ccf`, `known`):**
  - Beim Reload von `SW-U7` fiel `HP` weiter von `38` auf `8` (`38 − 30`), während `Save 1266..1267 = 30` und `Save 7579 = 99` **stehen blieben** (kein sofortiges Zurücksetzen von `Save 1266` auf `0` nach einmaligem Abzug).
  - Beim Reload von `SW-U7D` fiel `HP` von `18` auf `0` (Tod der Figur); erst dabei wurden `Save 1266..1267` (`20 → 0`) und `Save 7579` (`99 → 0`) sowie die zugehörigen Zustandsbytes (`7115: 1 → 0`, `8034: 255 → 0`) abgeräumt.
  - Der Nebenhinweis in Nachtrag 71, wonach `0x2e92` in der Hauptschleife nach Abzug sofort wieder auf `0` gesetzt werde, trifft im nativen Spielstandlauf für lebende Figuren so **nicht** zu; `L_03ccf` selbst entspricht dem Vertrag jedoch exakt.

### Prüfpunkt 4: Ablehnung Fremdcode (`9`) auf dem Mund-Icon — Verdikt: `known` (Vertrag bestätigt)

- **Lauf (`SW-U8`, mit Patch):** Start `HP = 40`, `MaxHP = 50`, `Food = 50`, `PendingDmg = 0`, `Status = [0..0]`, `bp0 = 9`, `bp1..8 = 0`.
- Ablauf: Code `9` aus `bp0` auf den Cursor gehoben, Klick auf Mund-Icon `(195, 92)` → im Spielbild bleibt Code `9` **unverändert am Cursor** sichtbar. Danach Code `9` zurück in `bp0` gelegt (für Speichern erforderlich), Charakterblatt geschlossen, gespeichert und neu geladen.
- **Byte-Diff Eingangs-SAV → nach Aktion:** **0 Fachwrites** (ausschließlich Zeit-Ticks `45`, `48..49`).
- **Byte-Diff nach Aktion → nach Reload:** **0 Fachwrites** (ausschließlich Zeit-Tick `48..49`).

## 4. Abgleich gegen Kit-Commit `f2a77b9` (`known`)

Prüfung im privaten Kit-Export von `f2a77b9`:
- `src/lib/ishar/ishar2-save-layout.ts` deckt alle betroffenen Save-Offsets (`996`, `1016`, `1266`, `1276`, `1326`, `7579`, `7629`) ab.
- `src/lib/ishar/original-stack-runtime.ts` deckt die Vorstufe (Stapel-Entnahme auf den transienten Cursor) ab.
- **Kein Item-Use-/Verbrauchs-Adapter vorhanden:** Weder `FRISE.IO L_03ccf` (`−57`, `−50`, `−51`, `16`) noch `L_01f41` (`Save 7579+10c+j`) noch ein Mund-/Benutzen-Trigger in `src/routes/playtest.tsx` existieren in `f2a77b9`. Damit besteht für alle vier Prüfpunkte eine vollständige Implementierungslücke im Kit-Stand `f2a77b9`.

## 5. Offene Punkte (`unknown`)

- **Teil 2 von Nachtrag 71:** Nicht-Stapelcode `16` (Alchemie-Flasche / Akkumulator-Rezepte auf `Save 10/12`, Verbleib von Code `16` am Cursor) war nicht Teil dieses Auftrags.
- **Einstiegs-Gate `HP(c) <= 0` / `class(c) == -1`** in `L_03ccf` sowie volle 10-Byte-Statusliste (`L_01f41` ohne freien Slot) wurden nicht nativ getestet.
- **Exakte Write-Reihenfolge** innerhalb eines einzelnen Frames von `L_03ccf` sowie die genaue Hauptschleifen-Abbruchbedingung für `Save 1266` (`0x2e92`) bleiben ohne Debugger `unknown`.
- **Andere nicht-benutzbare Stapelcodes** (z. B. `−49`, `−59..−52`) auf dem Mund-Icon wurden nicht separat geprüft (nur Fremdcode `9`).
