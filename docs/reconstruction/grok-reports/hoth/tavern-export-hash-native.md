# Ishar 2 — Native Hash-Abnahme des Kit-Tavernenexports (Build `0b05b0c`)

- **Datum:** 2026-12-29
- **Gegenstand:** Hashgleicher Tavernen-Save-Export aus `prepare:original-tavern-browser` (Build `0b05b0c`) in einer eigenen privaten Originalkopie unter DOSBox-X.
- **Originalintegrität:** 311/311 Originaldateien vorher == nachher (`a7c5d2895314`), unverändert.
- **Kit-Checkout:** Unverändert; alle Erzeugungs- und Abgleichsschritte erfolgten ausschließlich in einem temporären privaten Kit-Export (anschließend entfernt).

---

## 1. Quellprofil-Hashabgleich (`known`)

Vor jedem nativen Lauf wurde das von Build `0b05b0c` erwartete Quellprofil gegen die lokalen Originale abgeglichen:

| Artefakt | Erwartung / Rolle in Build `0b05b0c` | Lokaler SHA-256 (12) | Status | Evidenz |
|---|---|---|---|---|
| `S.SAV` | Eingangs-Save für `prepare:original-tavern-browser` (8359 Bytes, unverändert) | `49c2bb82ca24` | hashgleich | `known` |
| `CONT3.FIC` | Karten-Eingang für `prepare:original-tavern-browser` | `0340856a122e` | hashgleich | `known` |
| `TAVERNE.IO` | Lokale Modulbindung (`check-original-tavern-food-local`) | `ea315973f218` | hashgleich | `known` |
| `MAIN.IO` | Lokale Modulbindung (`check-original-tavern-time-local`) | `bfab5e917593` | hashgleich | `known` |
| `EXPECTED.SAV` | Ziel-Export aus `prepare:original-tavern-browser` (Referenzpräfix `87e2f554` laut Build-Doku) | `87e2f554c1d0` | hashgleich & reproduzierbar | `known` |
| `fixture.json` | Metadaten-Ausgabe des Skripts | `3fbc96b0cf09` | reproduzierbar | `known` |

- **Reproduzierbarkeit (`known`):** Zwei getrennte Durchläufe von `prepare:original-tavern-browser` lieferten bitgenau identische `INPUT.SAV` (`49c2bb82ca24`), `EXPECTED.SAV` (`87e2f554c1d0`) und `fixture.json` (`3fbc96b0cf09`). Lediglich die begleitende Projekt-JSON enthält ein Erstellungszeitstempel-Feld.
- **Bereits vorhandene Exporte (`known`):** Außer den Original-Modulen lag im Arbeitsbereich kein vorgefertigter Tavernen-Browser-Export (`EXPECTED.SAV` / `fixture.json`) vor; der geprüfte Export wurde frisch aus Build `0b05b0c` erzeugt.
- **Byte-Differenz `INPUT.SAV` → `EXPECTED.SAV` (`known`):** Exakt 11 geänderte Bytes: Zeitfelder (Stunde `+2` auf Offset `45`, Tick auf `0` an Offsets `48..49`), Gold-Abzug eines einzelnen Zahlers auf Offsets `1007`, `1026..1027` (Beutel `14..17` unverändert) sowie Nahrung auf Cap `100` für alle fünf Figuren (Offsets `1326..1330`).

---

## 2. Native DOSBox-X-Läufe

Alle Saves wurden ausschließlich auf neuen Slots angelegt (kein Überschreiben). Jeder Lauf enthält einen Save/Reload-Check (`N -> R`).

### Übersicht der Läufe

| Lauf | Modus | Eingang (12) | Stand `N` (12) | Stand `R` (12) | Gold / Beutel | Nahrung | Zeit | `N -> R` Fachwrites | Evidenz |
|---|---|---|---|---|---|---|---|---|---|
| `SW-TEX1` | **ohne Patch** (unveränderter Export `EXPECTED.SAV`) | `87e2f554c1d0` | `79387633ae63` | `876e4d4f8278` | unverändert (Beutel unverändert) | unverändert (alle `100`) | Echtzeit-Tick läuft regulär weiter | **0** (3 Zeit-Bytes `45, 48..49`) | `known` |
| `SW-TEX2` | **mit Patch** (synthetischer Mehrzahler-Test auf Basis `EXPECTED.SAV`) | `536650c10d70` | `7e7b64f75629` | `8e83c796ec69` | Zwei-Pass-Abzug exakt wie `0b05b0c` (Beutel `0`) | `+40` / Cap `100` exakt wie `0b05b0c` | Stunde `10 -> 12`, Tag `5` unverändert, Tick regulär weitergelaufen | **0** (3 Zeit-Bytes `45, 48..49`) | `known` |
| `SW-TEX3` | **mit Patch** (synthetische Negativkontrolle: Gesamtgold unter Preis) | `c11d4aa79601` | `e99b52158214` | `5963515fd26b` | unverändert (0 Writes, Beutel `0`) | unverändert (0 Writes) | kein Mahlzeit-Zeitsprung, nur Echtzeit-Tick | **0** (2 Zeit-Bytes `48..49`) | `known` |

### Detailbefunde je Lauf

1. **`SW-TEX1` — Direkter Load + Save/Reload des hashgleichen Exports `87e2f554c1d0` (ohne Patch, `known`):**
   - Der unveränderte Export `EXPECTED.SAV` lädt in der Original-EXE fehlerfrei; alle fünf Party-Slots sind intakt und spielbar.
   - Beim ersten Speichern (`TEX1 -> TEX1N`) bleiben alle Gold-Offsets (`1006+2c`, `1026+2c`), Beutel-Offsets (`14..17`), Nahrungs-Offsets (`1326+c`) und Positionsfelder vollständig unverändert; lediglich der reguläre Echtzeit-Tick (`48..49`) sowie die erstmalige Außenkarten-Actor-Laufzeitaktualisierung (36 Bytes im Bereich `2784..7338`) ändern sich.
   - Im anschließenden Save/Reload-Check (`TEX1N -> TEX1R`) ändern sich exakt 3 Bytes: Stunde (`45`) und Tick (`48..49`) durch den regulären Echtzeit-Fortschritt während Laden/Speichern; **0 Fachwrites**.

2. **`SW-TEX2` — Synthetische Mehrzahler-Mahlzeit auf Basis von `EXPECTED.SAV` (mit Patch, `known`):**
   - **Synthetische Startwerte (Patch `TEX2`):** Stunde `10`, Tag `5`, Tick `200`, Beutel `[0, 0]`, Gold `[150, 1200, 3000, 0, 0]` (Summe `4350`), Nahrung `[35, 75, 50, 90, 20]`.
   - **Unabhängige Berechnung durch Build `0b05b0c`** (`beginOriginalTavernMeal` + `finishOriginalTavernMeal`, Hash `af056a4cb7e7`):
     - Gold nach Zwei-Pass-Verteilung: Slot `0` auf `0` erschöpft (`-150`), Restpreis per Durchgang 1 + 2 über Slots `1` und `2` abgebucht (Gesamtabzug `= Preis P` der Export-Taverne; Beutel `[0, 0]`, konkreter Original-Tavernenpreis nicht aufgeführt).
     - Nahrung: `[75, 100, 90, 100, 60]` (Werte `<= 60` erhalten `+40`, Werte `>= 61` landen bei Cap `100`).
     - Zeit: Stunde `12`, Tag `5`, Tick `0`.
   - **Nativer Ausgang (`TEX2N`, `7e7b64f75629`):**
     - Exakt **15 geänderte Bytes** gegenüber `TEX2` (`45`, `48..49`, `1009`, `1011`, `1027..1031`, `1326..1330`).
     - **Direkter Byte-Vergleich gegen die Kit-`0b05b0c`-Erwartung (`af056a4cb7e7`):** Über alle 8359 Bytes weichen **ausschließlich 2 Bytes** ab — Offset `48..49` (Tick `0` vs. `657` durch die reguläre Echtzeit-Laufzeit zwischen Verlassen der Taverne und dem Speicherklick). Alle 8357 übrigen Bytes (inklusive Gold-Tausender, Gold-Einer, Beutel, Nahrung, Stunde, Tag und aller Fremdbytes) stimmen **bitgenau** überein.
   - **Save/Reload-Check (`TEX2N -> TEX2R`):** Exakt 3 Bytes geändert (`45`, `48..49`, regulärer Echtzeit-Fortschritt); **0 Fachwrites**.

3. **`SW-TEX3` — Synthetische Negativkontrolle bei unzureichendem Gesamtgold (mit Patch, `known`):**
   - **Synthetische Startwerte (Patch `TEX3`):** Stunde `10`, Tag `5`, Tick `200`, Beutel `[0, 0]`, Gold `[50, 100, 0, 0, 0]` (Summe `150`), Nahrung `[40, 40, 40, 40, 40]`.
   - **Unabhängige Berechnung durch Build `0b05b0c`:** Abbruch (`insufficient-gold`), 0 geänderte Bytes.
   - **Nativer Ausgang (`TEX3N`, `e99b52158214`):** Mahlzeit wird nativ abgelehnt; Gold, Beutel und Nahrung bleiben bitgenau unverändert. Gegenüber `TEX3` ändern sich exakt 3 Bytes (`45`, `48..49`) durch die reguläre Echtzeit-Laufzeit beim Betreten, Ablehnen, Verlassen und Speichern (kein Mahlzeit-Zeitsprung).
   - **Save/Reload-Check (`TEX3N -> TEX3R`):** Exakt 2 Bytes geändert (`48..49`); **0 Fachwrites**.

---

## 3. Abnahmegrenzen

- **Nachgewiesen (`known`):**
  - Vollständige Hash-Übereinstimmung des Quellprofils (`S.SAV` `49c2bb82ca24`, `CONT3.FIC` `0340856a122e`, `TAVERNE.IO` `ea315973f218`, `MAIN.IO` `bfab5e917593`) mit Build `0b05b0c` sowie reproduzierbare Erzeugung von `EXPECTED.SAV` (`87e2f554c1d0`).
  - Fehlerfreies natives Laden und Save/Reload (`N -> R` = 0 Fachwrites) des unveränderten Exports `EXPECTED.SAV` (`SW-TEX1`).
  - Bitgenaue Übereinstimmung der nativen Tavernen-Mahlzeit für Zwei-Pass-Mehrzahler-Goldabzug (inkl. Beutel-Erhalt), Nahrungs-Update (`+40` / Cap `100`) und Stunden-Fortschreibung (`+2` h inkl. Rollover) gegen Build `0b05b0c` bis auf den unvermeidbaren Echtzeit-Tick nach dem Verlassen der Taverne (`SW-TEX2`).
  - Native Ablehnung ohne Fachwrites bei unzureichendem Gesamtgold (`SW-TEX3`).
- **Nicht abgedeckt / offen (`unknown`):**
  - Ein eigener nativer Browser-Durchlauf im laufenden Kit-Frontend wurde hier nicht durchgeführt (geprüft wurde der deterministische Export aus `prepare:original-tavern-browser` von Build `0b05b0c` in der Original-EXE).
  - Randfälle wie Tages-Rollover über Mitternacht (`Stunde 22/23 -> Tag +1`), tote Party-Mitglieder (HP `<= 0`), synthetische negative Rohbytes bei Nahrung (`128..255`) sowie weitere Tavernen-IDs neben der Export-Taverne wurden in diesem Durchgang nicht gesondert getestet.
