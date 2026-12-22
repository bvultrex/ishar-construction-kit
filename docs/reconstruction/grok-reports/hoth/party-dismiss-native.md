# Ishar 2 – Native Gegenprüfung: Party-Entlassen / Rausschmiss & Slot-Räumung (`FRISE.IO`)

- **Datum:** 2026-12-22 (MEZ)
- **Prüfbasis:** Original Ishar 2 (DOSBox, ausschließlich gepatchte Start-Spielstände `SW-DIS1` bis `SW-DIS5`, jeweils mit Neuspeicherung `N` und Reload-Prüfung `R`, vollständiger Byte-Diff über alle 8359 Bytes).
- **Vertragsbasis:** Nachtrag 80 (`quesh/party-dismiss-slot-clear-contract.md`) sowie Abgleich gegen Kit-Commit `f2a77b9` (privater Kit-Export).
- **Integrität:** Alle 311 Originaldateien vor und nach der Prüfung hash-identisch (Manifest-SHA-256: `a7c5d2895314`). Kein Gesamt-Grün; Verdikt pro Prüfpunkt mit Evidenzlabel (`known` / `suspected` / `unknown`). Keine Original-SAV-Werte, keine unbereinigten Original-Stammdaten, keine Original-Spieltexte, keine Namen.

---

## 1. Übersicht der Prüffälle & Verdikte

| Fall | Spielstand-Kette | Geprüfter Pfad | Ergebnis (0→N / N→R) | Verdikt |
|---|---|---|---|---|
| **1a** | `SW-DIS1` → `SW-DIS1BN` → `SW-DIS1BR` | Regulärer Rausschmiss `d = 2` mit Unentschieden (`yes = 2 == no = 2`), `L_0194b`-Malus inkl. Klemmung `>= 0`, komplette `L_00c12`/`L_05f26`-Räumung inkl. Timer/Status/Icons, unverändertes Inventar/Stapel/Pool | Exakt die 33 erwarteten Fachbytes (plus 2 Zeit-Bytes `45, 49` und 2 Laufzeit-Bytes `8036..8037`); Reload `N → R`: 0 Fachdiffs (nur Tick `48..49`) | **Bestätigt (`known`)** |
| **1b** | `SW-DIS5` → `SW-DIS5N` → `SW-DIS5R` | Kontrolllauf regulärer Rausschmiss `d = 2` ohne gesetzte Timer-/Status-Felder (gleiche Abstimmung `2 == 2`, gleicher `L_0194b`-Malus) | Exakt die 17 erwarteten Fachbytes (plus 2 Zeit-Bytes `45, 49` und 2 Laufzeit-Bytes `8036..8037`); Reload `N → R`: 0 Fachdiffs (nur Tick `48..49`) | **Bestätigt (`known`)** |
| **2a** | `SW-DIS2` → `SW-DIS2N` → `SW-DIS2R` | Ablehnung: Abstimmung gescheitert (`yes = 1 < no = 2`, 1 Enthaltung, Meldung `-8`) | **0 Fachwrites** (kein `L_0194b`-Malus; nur Zeit `45, 48, 49` und Laufzeit-Byte `8037`); Reload `N → R`: 0 Fachdiffs | **Bestätigt (`known`)** |
| **2b** | `SW-DIS3` → `SW-DIS3N` → `SW-DIS3R` | Ablehnung: Bestandene Abstimmung (`2 == 2`), Abbruch im Bestätigungsdialog `-9` | **0 Fachwrites** (kein `L_0194b`-Malus, Ziel-Slot unberührt; nur Zeit `45, 49` und Laufzeit-Byte `8037`); Reload `N → R`: 0 Fachdiffs | **Bestätigt (`known`)** |
| **2c** | `SW-DIS4` → `SW-DIS4N` → `SW-DIS4R` | Guard aktiver Slot (`d == odirb(0x13) = 0`) | **0 Fachwrites** (kein Dialog, keine Abstimmung; nur Zeit `48, 49` und Laufzeit-Byte `8037`); Reload `N → R`: 0 Fachdiffs | **Bestätigt (`known`)** |

**UI-Klickpfad (`known`):** Aktionsmenü von Slot 0 `(8, 132)` → Entlassen-Icon `(48, 150)` (wechselt Cursor in Zielwahl `L_01fa1`) → Ziel-Porträt Slot 2 `(160, 165)` bzw. aktiver Slot 0 `(32, 165)` → im Bestätigungs-/Abstimmungsdialog Bestätigen `(128, 136)` bzw. Abbruch `(198, 136)`.

---

## 2. Detailbefunde je Prüfpunkt

### 2.1 Prüfpunkt 1: Regulärer Rausschmiss mit Abstimmung & Slot-Räumung (`SW-DIS1` / `SW-DIS5`) — Verdikt: **Bestätigt (`known`)**

- **Gepatchte Startwerte (`SW-DIS1`, alle „mit Patch“):**
  - Zeit: Tag `4` (`Save 46`), Stunde `10` (`Save 44`), Tick `0` (`Save 48`).
  - Alle 5 Slots `c0..c4` lebend mit gepatchten Testwerten: Klassen `[1, 6, 5, 4, 2]`, IDs `[33, 34, 38, 39, 50]`, HP `[40, 36, 35, 30, 28]`, MaxHP `[50, 45, 50, 40, 40]`, Gold `[(1,200), (0,350), (3,450), (0,100), (0,50)]`, XP `[100, 200, 600, 300, 400]`, Food `80`, Energie `70`.
  - Formations-Gitter `Save 7111..7135` (mit Patch): `+4 = 1`, `+9 = 2`, `+14 = 3` (Ziel `d + 1 = 3`), `+3 = 4`, `+8 = 5`, alle übrigen 20 Zellen `0`.
  - Affinitätsmatrix `Save 7356..7380` (mit Patch, Basis `20`):
    - Zu Ziel `d = 2`: `aff(0,2) = 2` (`score = +8` → Ja), `aff(1,2) = 18` (`score = -8` → Nein), `aff(3,2) = 5` (`score = +5` → Ja), `aff(4,2) = 15` (`score = -5` → Nein).
    - Zwischen Nein- und Ja-Stimmern: `aff(0,1) = aff(1,0) = 25`, `aff(0,4) = aff(4,0) = 6`, `aff(3,1) = aff(1,3) = 12`, `aff(3,4) = aff(4,3) = 10`.
    - Unter Gleichstimmern: `aff(0,3) = aff(3,0) = 22` (beide Ja), `aff(1,4) = aff(4,1) = 19` (beide Nein).
  - Status-/Timer-Felder für `d = 2` (in `SW-DIS1` mit Patch auf Nicht-Null gesetzt; in Kontrolllauf `SW-DIS5` auf `0`):
    - `Save 7734+2 = 7`, `Save 1206+4 = 11`, `Save 1266+4 = 13`, `Save 1186+4 = 17`, `Save 1256+4 = 19`, `Save 1491+4 = 23`, Status-Icons `Save 7579+20+j = j + 1` (`j = 0..9`).
  - Gezielt gepatchte Felder für Unveränderlichkeits-Nachweis an `d = 2`:
    - Inventar `Save 1036+60+2i` (`1096+2i`): `i = 0 → 9`, `i = 1 → -30`, `i = 2 → -56`, `i = 9 → 12`, `i = 10 → 15`, Rest `0`.
    - Stapelzähler `Save 7629+40+j` (`7669+j`): `j = 0..4 → [5, 4, 3, 2, 1]`, Rest `0`.

- **Native Beobachtung & Byte-Diff (`SW-DIS1` → `SW-DIS1BN` → `SW-DIS1BR`, `known`):**
  1. **Abstimmung `yes >= no` inkl. Unentschieden (`known`):** Slot `0` und `3` stimmen für den Rausschmiss, Slot `1` und `4` dagegen, Ziel-Slot `2` stimmt nicht mit. Das Unentschieden `2 == 2` wird als Zustimmung gewertet und führt in den Bestätigungsdialog `-9`.
  2. **`L_0194b`-Malus `-10` geklemmt `>= 0` auf `Save 7356` (`known`):** Exakt die 8 Einträge zwischen Nein- und Ja-Stimmern ändern sich symmetrisch:
     - `aff(0,1) / aff(1,0)` (`Save 7357 / 7361`): `25 → 15`
     - `aff(0,4) / aff(4,0)` (`Save 7360 / 7376`): `6 → 0` (Klemmung auf `0` bestätigt)
     - `aff(1,3) / aff(3,1)` (`Save 7364 / 7372`): `12 → 2`
     - `aff(3,4) / aff(4,3)` (`Save 7375 / 7379`): `10 → 0` (Klemmung auf `0` bestätigt)
     - Gleichstimmer `(0,3)/(3,0) = 22` und `(1,4)/(4,1) = 19` sowie alle Einträge mit Ziel `d = 2` bleiben bytegleich unverändert.
  3. **Komplette Slot-Räumung `L_00c12(2)` + `L_05f26(2)` (`known`):** Alle laut Nachtrag 80 erwarteten Felder werden exakt genullt bzw. auf `-1` gesetzt:
     - `Save 996+4` (HP): `35 → 0`
     - `Save 1476+2` (ID): `38 → -1` (`0xff`)
     - `Save 1276+2` (Klasse): `5 → -1` (`0xff`)
     - `Save 1006+4` (Gold-Tausender): `3 → 0`
     - `Save 1026+4` (Gold-Einer): `450 → 0`
     - `Save 7734+2` (Statusflag): `7 → 0`
     - `Save 1206+4` (Status/Timer): `11 → 0`
     - `Save 1266+4` (Pending-Schaden): `13 → 0`
     - `Save 986+4` (XP): `600 → 0`
     - `Save 1186+4` (Timer): `17 → 0`
     - `Save 1256+4` (Status/Timer): `19 → 0`
     - `Save 1491+4` (Status/Timer): `23 → 0`
     - `Save 7111+14` (Formations-Gitter): `3 → 0` (übrige 24 Zellen unverändert)
     - `Save 7579+20+j` (`j = 0..9`, 10 Status-Icon-Bytes): `[1..10] → [0..0]`
  4. **Explizit unveränderte Bereiche (`known`):**
     - **Inventar `Save 1096..1125`:** 100 % bytegleich unverändert (alle Testcodes `9, -30, -56, 12, 15` verbleiben im Slot).
     - **Stapelzähler `Save 7669..7688`:** 100 % bytegleich unverändert (`[5, 4, 3, 2, 1]` verbleiben im Slot).
     - **Tavernen-Pool `Save 8239..8358`:** 100 % bytegleich unverändert (keine Rückführung von ID `38` in den Pool).
     - **Weitere Felder von `d = 2`:** `MaxHP` (`1016+4`), `Food` (`1326+2`), `Energie` (`1321+2`), Attribute und Name bleiben bytegleich unverändert.
  5. **Kontrolllauf `SW-DIS5` & Laufzeit-Bytes (`known` / `suspected`):**
     - Im Kontrolllauf `SW-DIS5` (ohne gepatchte Timer/Status) ändern sich über alle 8359 Bytes exakt die 17 erwarteten Fachbytes, 2 Zeit-Bytes (`45, 49`) und 2 Laufzeit-Bytes (`8036..8037`: `0xff, 0x00 → 0x00, 0xff`).
     - Hinweis zu `Save 8036..8037` (`suspected`): In allen fünf Läufen (auch bei den 0-Fachwrite-Ablehnungen `SW-DIS2..SW-DIS4`, dort `8037: 0x00 → 0xff`) verändert die UI-/Aktionsmenü-Interaktion dieses Byte-Paar außerhalb der fachlichen Party-, Affinitäts-, Inventar-, Formations-, Status- und Pool-Bereiche; es stellt keinen fachlichen Entlassen-Write dar.
     - Zwischen `N` und `R` treten in `SW-DIS1BN → SW-DIS1BR` und `SW-DIS5N → SW-DIS5R` exakt **0 Fachdiffs** auf (nur Tick-Bytes `48..49`).

---

### 2.2 Prüfpunkt 2: Ablehnungsfälle & Guards — Verdikt: **Bestätigt (`known`)**

1. **Abstimmung gescheitert (`SW-DIS2`, `yes < no`, Meldung `-8`, `known`):**
   - **Startzustand (mit Patch):** Wie `SW-DIS1` (Timer/Status `0`), aber `aff(0,2) = 2` (Ja), `aff(1,2) = 18` (Nein), `aff(3,2) = 15` (Nein), `aff(4,2) = 10` (Enthaltung, `score = 0`); zudem `aff(0,1) = aff(1,0) = 25`, `aff(0,3) = aff(3,0) = 25`.
   - **Beobachtung:** Der Dialog zeigt `1` Ja, `2` Nein, `1` Enthaltung und Ablehnung (Meldung `-8`). Nach Schließen des Dialogs und Speichern (`SW-DIS2N`) ergeben sich über alle 8359 Bytes **exakt 0 Fachwrites**: weder Slot `2` noch `Save 7356` werden verändert (insbesondere kein `L_0194b`-Malus auf `aff(0,1)`/`aff(0,3)`). Nur Zeit-Bytes (`45, 48, 49`) und Laufzeit-Byte `8037` ändern sich.
   - **Reload (`SW-DIS2N → SW-DIS2R`):** 0 Fachdiffs (nur `45, 48, 49`).

2. **Spieler bricht Bestätigungsdialog `-9` ab (`SW-DIS3`, `known`):**
   - **Startzustand (mit Patch):** Identische Abstimmungs- und Affinitätslage wie `SW-DIS1` (`yes = 2 == no = 2`, Timer/Status `0`).
   - **Beobachtung:** Die Abstimmung wird angenommen, im Dialog `-9` wird der Abbruch-Button `(198, 136)` betätigt. Im Byte-Diff `SW-DIS3 → SW-DIS3N` ergeben sich **exakt 0 Fachwrites** (kein `L_0194b`-Malus, alle Felder von Slot `2` unverändert; nur Zeit `45, 49` und Laufzeit-Byte `8037`).
   - **Reload (`SW-DIS3N → SW-DIS3R`):** 0 Fachdiffs (nur `48, 49`).

3. **Guard aktiver Slot (`SW-DIS4`, `d == odirb(0x13) = 0`, `known`):**
   - **Startzustand (mit Patch):** Identisch zu `SW-DIS3`; aktiver Charakter ist Slot `0`.
   - **Beobachtung:** Nach `Act.` → Entlassen-Icon → Klick auf das eigene Porträt Slot `0` `(32, 165)` öffnet sich weder Abstimmung noch Dialog. Im Byte-Diff `SW-DIS4 → SW-DIS4N` ergeben sich **exakt 0 Fachwrites** (nur Zeit `48, 49` und Laufzeit-Byte `8037`).
   - **Reload (`SW-DIS4N → SW-DIS4R`):** 0 Fachdiffs (nur `45, 48, 49`).

---

## 3. Abgleich gegen Kit-Commit `f2a77b9` (`known`)

- Über einen privaten Kit-Export von Commit `f2a77b9` (ohne Änderung am gemeinsamen Checkout) wurde der aktuelle Implementierungsstand geprüft:
  - **Vorhanden (`known`):** `src/lib/ishar/ishar2-save-layout.ts` deckt das vollständige 8359-Byte-Save-Layout inkl. aller betroffenen Offsets (`986, 996, 1006, 1026, 1186, 1206, 1256, 1266, 1276, 1476, 1491, 7111, 7356, 7579, 7734`) ab.
  - **Fehlend (`known`):** Im Kit `f2a77b9` existiert noch kein Adapter für Party-Entlassen (`L_01a94`), Abstimmungs-Malus (`L_0194b`) oder Slot-Räumung (`L_00c12` / `L_05f26`). Die Lückenbeschreibung aus Nachtrag 80 Abschnitt 5 ist damit nativ bestätigt.

---

## 4. Verwendete Patch-Kürzel & Integrität (`known`)

- **Gepatchte Start-Spielstände (alle „mit Patch“):** `SW-DIS1` (`b968dbcd7c93`), `SW-DIS2` (`27abb7b3cb08`), `SW-DIS3` (`6b2a46010723`), `SW-DIS4` (`6b2a46010723`), `SW-DIS5` (`6b2a46010723`).
- **Native Neuspeicherungen & Reloads:** `SW-DIS1BN` (`e9de8825bc1d`) / `SW-DIS1BR` (`c3aabea3c9ef`), `SW-DIS2N` (`ecce22b913af`) / `SW-DIS2R` (`350526359bcd`), `SW-DIS3N` (`c6189d0326b8`) / `SW-DIS3R` (`b60ad440cbd1`), `SW-DIS4N` (`b28cc809b090`) / `SW-DIS4R` (`81b2f59a4684`), `SW-DIS5N` (`380a35f7c933`) / `SW-DIS5R` (`3ba7624a3448`).
- **Originale (311 Dateien):** Vorher = Nachher = `a7c5d2895314`.
