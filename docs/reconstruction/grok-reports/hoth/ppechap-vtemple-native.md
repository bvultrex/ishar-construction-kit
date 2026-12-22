# Ishar 2 – Native DOSBox-Gegenprüfung: `PPECHAP.IO` & `VTEMPLE.IO` (Welle 13)

- **Gegenstand:** Native Verifikation von `PPECHAP.IO` (`8d1c67dcccb1`) und `VTEMPLE.IO` (`dd2f1d2e7e10`) im originalen Ishar 2 (DOSBox) gegen Nachtrag 83 (`vtemple-service-contract.md`) und Kit-Commit `f2a77b9`.
- **Methodik:** Alle relevanten Startwerte explizit **mit Patch** auf einer sauberen Spielstand-Basis gesetzt (keine unbereinigten Original-Stammdaten oder Base-Save-Werte im Bericht); je Fall nativer Durchlauf, Neuspeicherung (`N`) und Save/Reload-Gegenprobe (`R`/`Q`) mit Byte-Diff über alle 8359 Save-Bytes.
- **Originale (311 Dateien):** Vorher- und Nachher-Prüfsumme identisch (`a7c5d2895314`); Einzel-Hashes `PPECHAP.IO` = `8d1c67dcccb1`, `VTEMPLE.IO` = `dd2f1d2e7e10`.

---

## 1. Verdikt-Übersicht je Prüfpunkt

| # | Prüfpunkt | Spielstände | Verdikt | Kurzbefund |
|---|---|---|---|---|
| **1a** | `PPECHAP.IO` Auslöser & `Save 1236`-Countdown | `SW-CAP1`, `SW-CAP2` | `known` | Ausgelöst durch `GESORT.IO` (Zauber-ID `16` → `Save 1236 = (MAIN[0x4fcc] / 5) * local[0x1a]`, Signal `0x0011` mit `-61` an `MAIN.IO` → `clive 0x0072`). Zählt pro Tick um `-1` bis `0` (bei `power=1`: `200 → 0`; bei `power=2`: `400 → 0`). |
| **1b** | `PPECHAP.IO` Regeneration alle 10 Ticks + Caps | `SW-CAP1`, `SW-CAP2` | `known` | Lebende Slots (`HP > 0`) erhalten pro 10 Ticks exakt `+1` auf `Save 996+2c` (`< MaxHP`), `Save 1321+c` (`< 100`) und `Save 1326+c` (`< 100`). `power=1` (`200` Ticks) liefert exakt `+20`, `power=2` (`400` Ticks) exakt `+40`; Caps (`MaxHP`, `100`, `100`) greifen hart. |
| **1c** | `PPECHAP.IO` Gate für tote/leere Slots (`HP == 0`) | `SW-CAP1`, `SW-CAP2`, `SW-CAP4` | `known` | Slots mit `HP == 0` (`c3`, `c4`) bleiben auf `HP`, `Save 1321+c` und `Save 1326+c` bit-identisch unverändert. |
| **1d** | `PPECHAP.IO` Unveränderte Felder (`7579`, `1266`, Uhr `44/46/48`) | `SW-CAP1`, `SW-CAP2`, `SW-CAP3B` | `known` | `Save 7579+10c+j` (Status-Icons) und `Save 1266+2c` (PendingDmg) bleiben in `PPECHAP.IO` unverändert. `Save 44/46/48` schreitet während `PPECHAP.IO` nicht fort (Abgrenzung über `SW-CAP1` vs. `SW-CAP2` und `SW-CAP3`). |
| **1e** | `PPECHAP.IO` Gegenprobe `< 10` Ticks (`Save 1236 <= 0`) | `SW-CAP3`, `SW-CAP3B` | `known` | Mit Patch `power = 0` setzt `GESORT.IO` `Save 1236 = 0`. `PPECHAP.IO` führt exakt 1 Tick aus (`Save 1236: 0 → -1`, `0xffff`), erreicht `odirb(0x0f) = 1 < 10` und beendet mit exakt **0 Party-Regenerations-Writes**. |
| **1f** | `PPECHAP.IO` Gegenprobe volle Balken bei `>= 10` Ticks | `SW-CAP4` | `known` | Trotz `power = 1` (`Save 1236: 200 → 0`) erzeugen volle Balken (`HP == MaxHP`, `1321 == 100`, `1326 == 100`) exakt **0 Party-Writes** (nur 3 Außenwelt-Bytes: Blickrichtung + Uhr-Tick `Save 48/49`). |
| **2** | `VTEMPLE.IO` auf `ishar2-out3` (`VILLE`, Zone `20`) | `SW-VTM2`, `SW-VTM3` | `known` | Rendert rein dekorativ die Außenfassade ohne Tempel-Menü oder Heil-/Kauf-Dialog; exakt **0 Fachwrites** auf Party, Gold, HP, Status-Icons, Inventar und `Save 1236`. |

---

## 2. Detailergebnisse `PPECHAP.IO` (`8d1c67dcccb1`)

### 2.1 Native Auslösung & `Save 1236`-Mechanik (`known`)
- Die native Analyse zeigt als präzise Ergänzung zu Nachtrag 83: `PPECHAP.IO` (`0x0072`) ist kein begehbares Stadtgebäude, sondern wird im Original über `GESORT.IO` (Zauber-ID `16` im Zauberbuch `Save 1341+27c`, Stärkewert in `Save 7899+27c`) gestartet:
  1. `GESORT.IO` setzt `Save 1236 = (MAIN[0x4fcc] / 5) * local[0x1a]` (bei nativem `MAIN[0x4fcc] = 1000` also `200 * power`).
  2. `GESORT.IO` sendet Signal `0x0011` mit Argument `-61` (`0xc3`) an `MAIN.IO`, das über `MAIN[0x51bc]` per `clive 0x0072` `PPECHAP.IO` ausführt.
  3. `PPECHAP.IO` läuft bis `Save 1236 <= 0` (post-test: `Save 1236 -= 1` erfolgt vor der Abbruchprüfung) und beendet sich automatisch.
- **Hinweis zu Zwischenwerten `1..9`:** Da `local[0x1a]` ganzzahlig aus `Save 7899+27c` gelesen wird und `MAIN[0x4fcc] / 5 = 200` (bzw. `120` im langsameren Takt) gilt, ist der kleinste nicht-triviale `GESORT.IO`-Startwert `0` (`power = 0`), gefolgt von `200` (`power = 1`) und `400` (`power = 2`). Der Fall `< 10` Ticks wurde nativ exakt über `Save 1236 = 0 → -1` (`1` Tick, `odirb(0x0f) = 1 < 10`) verifiziert.

### 2.2 Durchgeführte Läufe (alle Startwerte **mit Patch**)

- **`SW-CAP1` (`power = 1`, `Save 1236 = 200` Ticks = 20 Zyklen; Reload `SW-CAP1N → SW-CAP1R`):**
  - Startwerte (mit Patch): `Save 44 = 10`, `Save 46 = 5`, `Save 48 = 0`; `c0` (`HP=20/50`, `1321=40`, `1326=50`, `Save 7579+0=99`, `Save 1266+0=0`), `c1` (`HP=45/50`, `1321=95`, `1326=96`, Zauber-Slot 0 = ID `16`, `power=1`), `c2` (`HP=40/40`, `1321=100`, `1326=100`, `Save 1266+4=5`, `Save 7579+20=77`), `c3` (`HP=0/40`, `1321=10`, `1326=15`), `c4` (`HP=0/30`, `1321=20`, `1326=25`).
  - Ergebnis (`SW-CAP1N`, 9 geänderte Bytes gesamt):
    - `c0`: `HP 20 → 40/50` (`+20`), `1321: 40 → 60` (`+20`), `1326: 50 → 70` (`+20`); `Save 7579+0 = 99` unverändert.
    - `c1`: `HP 45 → 50/50` (Cap `50`), `1321: 95 → 100` (Cap `100`), `1326: 96 → 100` (Cap `100`).
    - `c2`: `HP 40 → 40`, `1321 = 100`, `1326 = 100`, `Save 1266+4 = 5` und `Save 7579+20 = 77` unverändert.
    - `c3`, `c4` (`HP == 0`): komplett unverändert (`0/10/15` bzw. `0/20/25`).
    - `Save 1236 = 0`. Übrige 3 Bytes: Blickrichtung (`off 7`) + Außenwelt-Tick vor/nach `PPECHAP.IO` (`Save 48 = 914`).
  - Reload `SW-CAP1N → SW-CAP1R`: alle regenerierten Werte, `Save 1236 = 0` und `Save 7579/1266` bleiben stabil (4 Außenwelt-Tick-Bytes inkl. `c2` PendingDmg-Tick `40 → 35` nach Rückkehr in die Außenwelt).

- **`SW-CAP2` (`power = 2`, `Save 1236 = 400` Ticks = 40 Zyklen; Reload `SW-CAP2N → SW-CAP2R`):**
  - Startwerte (mit Patch): wie `SW-CAP1`, jedoch `c0` mit `HP=10/60`, `1321=20`, `1326=30` und `power = 2`.
  - Ergebnis (`SW-CAP2N`, 9 geänderte Bytes gesamt):
    - `c0`: `HP 10 → 50/60` (`+40`), `1321: 20 → 60` (`+40`), `1326: 30 → 70` (`+40`); `Save 7579+0 = 99` unverändert.
    - `c1`: Caps (`50`, `100`, `100`); `c2`: `40/100/100`, `Save 1266+4 = 5` und `Save 7579+20 = 77` unverändert; `c3`/`c4`: unverändert.
    - `Save 1236 = 0`.
  - **Uhr-Abgrenzung (`known`):** Trotz 200 zusätzlicher `PPECHAP.IO`-Ticks und 8 Sekunden längerer Wartezeit schreitet die Spieluhr (`Save 44/46/48`) zwischen `SW-CAP1` (`h=10, t=914`) und `SW-CAP2` (`h=11, t=105`) nur um die reine Außenwelt-Restzeit (`+191` Ticks) fort; während der laufenden `PPECHAP.IO`-Schleife steht die Uhr still (visuell wie im Save bestätigt).
  - Reload `SW-CAP2N → SW-CAP2R`: alle Fachwerte stabil (nur Außenwelt-Uhr-Tick + Außenwelt-PendingDmg auf `c2`).

- **`SW-CAP3` & `SW-CAP3B` (Gegenprobe `< 10` Ticks, `power = 0` → `Save 1236 = 0`; Reload `N → R`):**
  - Startwerte (mit Patch): wie `SW-CAP1` (`SW-CAP3B` zusätzlich mit `c2 Save 1266+4 = 0` zur Ausblendung des Außenwelt-PendingDmg), `power = 0`.
  - Ergebnis (`SW-CAP3N` / `SW-CAP3BN`):
    - `Save 1236`: `0 → -1` (`0xffff`) — belegt den post-test-Dekrement aus Nachtrag 83.
    - **0 Party-Regenerations-Writes:** `c0` (`20/40/50`), `c1` (`45/95/96`), `c3` (`0/10/15`) und `c4` (`0/20/25`) bleiben bit-identisch unverändert; in `SW-CAP3B` bleibt auch `c2` (`40/100/100`) unverändert (übrige Bytes betreffen ausschließlich Außenwelt-Uhr `Save 48/49` und Stadt-NPC-Bewegungstabellen nach Rückkehr).
  - Reload `SW-CAP3BN → SW-CAP3BR`: `Save 1236 = -1` und alle Party-Felder bleiben stabil (nur 3 Uhr-Bytes `45, 48, 49`).

- **`SW-CAP4` (Gegenprobe volle Balken bei `>= 10` Ticks, `power = 1` → `Save 1236 = 200`; Reload `N → R`):**
  - Startwerte (mit Patch): alle lebenden Slots voll (`c0: 50/50, 100, 100`; `c1: 50/50, 100, 100`; `c2: 40/40, 100, 100, pdmg=5`), `c3`/`c4` tot (`HP=0`, `1321=10/20`, `1326=15/25`), `power = 1`.
  - Ergebnis (`SW-CAP4N`): **exakt 3 geänderte Bytes** über alle 8359 Bytes (`off 7` Blickrichtung + `off 48/49` Außenwelt-Tick `914`). **Exakt 0 Party-Writes** auf HP, `1321`, `1326`, `7579`, `1266`; `Save 1236 = 0`.
  - Reload `SW-CAP4N → SW-CAP4R`: stabil (nur 4 Außenwelt-Bytes).

---

## 3. Detailergebnisse `VTEMPLE.IO` (`dd2f1d2e7e10`) auf `ishar2-out3` (`VILLE`)

- **`SW-VTM3` (mit Vorlauf `SW-VTM2`; Reload `SW-VTM3N → SW-VTM3Q`):**
  - Startwerte (mit Patch): `ishar2-out3` (`VILLE`, Zone `20`), direkt an der einzigen `MAIN[0x0080] == 1`-Fassadenzelle der Karte; `c0` verletzt (`HP=10/40`, `1321=50`, `1326=50`, `Save 7579+0=99`, Gold `(1, 0)`, `pdmg=0`), `c1`/`c3`/`c4` tot/leer (`HP=0`), `c2` (`HP=30/40`, Gold `(0, 100)`), `Save 44=10`, `Save 46=5`, `Save 48=0`, `Save 1236=0`.
  - Ablauf: Laden, Sichtprüfung der gerenderten `VTEMPLE.IO`-Fassade, Links- und Rechtsklick auf das Sichtfeld (`(128, 75)`).
  - Ergebnis (`SW-VTM3N`): **kein Tempel-Menü, kein Heil- oder Kauf-Dialog, exakt 0 Fachwrites** auf Party-HP, MaxHP, `1321`, `1326`, Gold, Status-Icons (`Save 7579`), PendingDmg (`Save 1266`), Inventar und `Save 1236`. Die 26 geänderten Bytes entfallen ausschließlich auf Blickrichtung/Uhr (`off 7, 45, 48, 49`) und Zonen-NPC-Tabellen (`2782..6875`).
  - Reload `SW-VTM3N → SW-VTM3Q`: stabil (nur 2 Uhr-Bytes `off 45, 49`).
  - **Abgrenzung zur Nachbarzelle (`known`):** Ein Schritt weiter in das angrenzende Gebäudeeingangs-Feld (`Layer A == -5`, `Layer B == -51`) betritt das separate Innenraum-Skript `PP3TB.IO` (eigener Dialog mit Verlassen-Schaltfläche), nicht `VTEMPLE.IO` (`0x0019`).

---

## 4. Abgleich mit Kit `f2a77b9` (`known`)

Geprüft über einen privaten Kit-Export von Commit `f2a77b9`:
- **`VTEMPLE.IO`:** `src/lib/ishar/ishar-auto-import.ts:1112` und `outdoor-tables.json` (Overlay-Tabelle Zone `20`: `["VHOUSE1", "VTEMPLE"]`) ordnen `VTEMPLE` bereits korrekt als reines Außenwelt-Dekor-Skript auf `ishar2-out3` ein. Kein Service-Adapter erforderlich.
- **Save-Layout:** `src/lib/ishar/ishar2-save-layout.ts` bildet alle geprüften Offsets (`996`, `1016`, `1236`, `1266`, `1321`, `1326`, `1341`, `7579`, `7899`) vollständig ab.
- **Lücke:** In `f2a77b9` existiert noch kein Runtime-Adapter für `PPECHAP.IO` (`Save 1236`-Regenerationsschleife) und dessen Auslösung über `GESORT.IO` (Zauber-ID `16`).
