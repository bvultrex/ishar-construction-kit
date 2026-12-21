# Ishar 2: Ausrüstungsplätze 11 und 14 — Native Gegenprüfung

Stand: 2026-12-21 (UTC+1). Vergleichsbasis: Nachtrag 59 (`equip-slots-11-13-14-contract.md`) und Kit-Commit `f2a77b9` (privater Kit-Export; kein gemeinsamer Checkout berührt).
Evidenzstufen: **known** = im Originallauf direkt gemessen/belegt; **suspected** = aus Messung und Vertrag abgeleitet; **unknown** = nicht geprüft bzw. ohne Debugger nicht direkt messbar. Kein Gesamt-Grün; jeder Punkt trägt ein eigenes Verdikt.

**Bezeichner & Datenschutz:** Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes als 12-Zeichen-Präfix. Alle genannten Slot-, Attribut-, Flag-, Rüstungs- und Akteurwerte stammen aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Originaldateien blieben vorher und nachher hash-identisch (311/311 Dateien, **known**).

## 1. Referenzen

| Referenz | Fall | Eingangs-Hash | Nativ nach Aktion | Nativ nach Reload | Kit (`f2a77b9`) |
|---|---|---|---|---|---|
| `SW-E11A` | (a1) Slot 11: Anlegen `−65` (`S = 22`, `F = 0`, Rüstung `+5`) | `cd296ba4b3d0` | `4b0e2ccf6179` | `9e46350c19a9` | `null` (Slot 11 noch gesperrt) |
| `SW-E11B` | (a2) Slot 11: Tausch `−69` (`+9`) gegen gespeichertes `−64` (Code `−65`, `−5`) | `6e11b3dede21` | `10051a61c383` | `012b30140775` | `null` (Slot 11 noch gesperrt) |
| `SW-E11C` | (a3) Slot 11: Ablehnung Wert-Gate (`−63` bei `S = 16 < 17`) | `9bea9462dc8c` | `440c94e1896d` | `1f89fe2c52eb` | `null` (Slot 11 noch gesperrt) |
| `SW-E11D` | (a4) Slot 11: Ablehnung Flag-Gate (`−77` bei `F = 0`) | `43976fd6d8cb` | `d7e2b92958a4` | `f382fd866121` | `null` (Slot 11 noch gesperrt) |
| `SW-E11E` | (a5) Slot 11: Ablehnung Flag-Gate (`−63` bei `F = 1`, `S = 22 >= 17`) | `09dd2ad6d544` | `59d91f9e0bcf` | `2ca3224593e9` | `null` (Slot 11 noch gesperrt) |
| `SW-E14A` | (b1) Slot 14: Anlegen `−31` (`+1 → −30`) + `L_02bb7`-Grenze (`a = 89..111`) | `d0ab5b9ee7d4` | `d49285dd6635` | `fa26a7e3140f` | `null` (Slot 14 noch gesperrt) |
| `SW-E14B` | (b2) Slot 14: Ablegen `−30` (`−1 → −31`) + `L_02bb7`-Rückschaltung | `50560f1dc986` | `b335d202f028` | `4478a1060116` | `null` (Slot 14 noch gesperrt) |

## 2. Gemeinsame Bedienung und Save-Offsets (**known**)

- **Spielkoordinaten (Maßstab 1:1, 320×200):** Charakterblatt Figur 0 öffnen = `(32, 193)`; Rucksack Slot 0 (`bp0`) = `(148, 70)`; **Slot 11 (Torso im Charakterblatt) = `(232, 40)`**; **Slot 14 (Hals/Amulett im Charakterblatt) = `(232, 25)`**; Charakterblatt schließen (`exit`) = `(244, 108)`; Disk-Menü = `(266, 12)`, Laden = `(232, 26)`, Speichern = `(232, 55)`.
- **Save-Offsets (8359 Bytes, BE16 für Inventarslots, 1 Byte unsigned für Attribute/Flags/Rüstung/Akteurfelder):**
  - Figur `c = 0`: `bp0` = `1036..1037`, **Slot 11** = `1058..1059` (`1036 + 30c + 22`), **Slot 14** = `1064..1065` (`1036 + 30c + 28`), Rüstung = `1336` (`1336 + c`), Stärke `T2ebe` = `1296` (`1296 + c`), Konstitution `T2ec6` = `1301` (`1301 + c`), Figurenflag `T4fd4` = `111` (`111 + c`).
  - Akteurfelder für `L_02bb7`: `T3d2e[a]` = `4911 + a`, `T43ba[a]` = `6561 + a`.
- **Laufzeit-Metadaten im Save-Diff:** Bei jedem nativen Laden/Speichern ändern sich ausschließlich die Zeit-/Tick-Bytes `45`, `48`, `49` (beim Reload `N → R` jeweils exakt nur Bytes `48`, `49`). Alle fachlichen Deltas unten beziehen sich auf sämtliche übrigen Bytes.

---

## 3. Ergebnisse Teil (a): Slot 11

### 3.1 `SW-E11A` — Anlegen von Code `−65` auf leerem Slot 11
- **Eingangs-Patch (mit Patch):** `bp0 = −65`, `s11 = 0`, `STR(1296) = 12`, `CON(1301) = 10` (`S = 22 >= 21`), `Flag(111) = 0`, `Armour(1336) = 10`.
- **UI-Aktion:** Charakterblatt Figur 0 öffnen → Klick `bp0 (148, 70)` → Klick `s11 (232, 40)` → Charakterblatt schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `bp0`: `−65 → 0` (Cursor danach leer, Rüstung am Torso im Spielbild sichtbar).
  - `s11 (1058..1059)`: `0 → −64` (`−65 + 1`).
  - `Armour (1336)`: `10 → 15` (`+5`).
  - Nach Reload: `bp0 = 0`, `s11 = −64`, `Armour(1336) = 15` unverändert (Diff `N → R` nur Tick-Bytes `48, 49`).
  - Nebenbeobachtung im ersten Lauf nach Spielstart (`SW-E11A → N`): 11 zusätzliche Akteur-/Welt-Tick-Bytes (`3442, 3882, 3884, 3886, 5002, 5111, 5331, 5441, 5551, 6211, 6651`) durch einen Welt-Tick vor Öffnen des Charakterblatts; keine weiteren Figuren- oder Inventarbytes betroffen.
- **Abgleich:** Entspricht Nachtrag 59 exakt (**known**). Kit `f2a77b9`: `placeOriginalEquipmentItem(..., 11)` liefert `null` (Slot 11 im Equipment-Adapter noch gesperrt; `simpleOriginalInventoryCode(−65) = true`, `originalItemArmour(−65) = 5`, **known**).

### 3.2 `SW-E11B` — Tauschen `−69` gegen gespeichertes `−64` (Code `−65`)
- **Eingangs-Patch (mit Patch):** `bp0 = −69`, `s11 = −64` (`= −65 + 1`), `STR(1296) = 12`, `CON(1301) = 10` (`S = 22 >= 9`), `Flag(111) = 0`, `Armour(1336) = 20`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` → Klick `s11 (232, 40)` (Tausch: altes Objekt liegt am Cursor, neues Icon am Torso sichtbar) → Klick `bp0 (148, 70)` (altes Objekt abgelegt) → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `bp0 (1036..1037)`: `−69 → −65` (`−64 − 1`).
  - `s11 (1058..1059)`: `−64 → −68` (`−69 + 1`).
  - `Armour (1336)`: `20 → 24` (Netto `+9 − 5 = +4`).
  - Gesamter Save-Diff `SW-E11B → N`: exakt 6 Bytes (Tick `45, 48, 49` plus `1037, 1059, 1336`). Nach Reload stabil (Diff `N → R` nur `48, 49`).
- **Abgleich:** Entspricht Nachtrag 59 exakt (**known**). Die innere RAM-Zwischenreihenfolge (`+9` vor `−5`) ist ohne Debugger nicht direkt beobachtbar (**unknown**). Kit `f2a77b9`: `placeOriginalEquipmentItem(..., 11)` liefert `null` (`originalItemArmour(−69) = 9`, **known**).

### 3.3 `SW-E11C` — Gezielte Ablehnung am Wert-Gate (Vertrag: Meldung `100`)
- **Eingangs-Patch (mit Patch):** `bp0 = −63`, `s11 = 0`, `STR(1296) = 8`, `CON(1301) = 8` (`S = 16 < 17`), `Flag(111) = 0`, `Armour(1336) = 10`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` → Klick `s11 (232, 40)` → Spielbild bei `+0,6 s` und `+4,1 s` → Klick `bp0 (148, 70)` (Objekt zurückgelegt) → schließen → Speichern → Reload → Speichern.
- **Messung nativ:**
  - **Ablehnung & Null-Write (`known`):** Code `−63` wird nicht angelegt; das Objekt bleibt nach dem Klick auf Slot 11 am Mauszeiger (im Spielbild direkt belegt) und lässt sich sauber in `bp0` zurücklegen. `s11` bleibt `0`, `Armour(1336)` bleibt `10`, `bp0` bleibt `−63`. Gesamter Save-Diff `SW-E11C → N`: exakt 3 Bytes (nur Tick `45, 48, 49`); nach Reload stabil (Diff `N → R` nur `48, 49`).
  - **Meldung `100` / Textausgabe (`suspected` / `unknown`):** In den erfassten Spielbildern (`+0,6 s`, `+4,1 s` und nach Schließen des Charakterblatts) war keine sichtbare Textbox erkennbar. Ob `L_06db4(100)` kürzer als `0,6 s` aufblitzt oder bei offenem Charakterblatt nicht über das Blatt gerendert wird, ist **unknown**; die Zuordnung auf Meldungsindex `100` stammt ausschließlich aus Nachtrag 59 (**suspected**, ohne Debugger nicht direkt messbar).
- **Abgleich:** Ablehnungsverhalten und Null-Write entsprechen Nachtrag 59 exakt (**known**). Kit `f2a77b9`: liefert `null` (Slot 11 insgesamt gesperrt, **known**).

### 3.4 `SW-E11D` & `SW-E11E` — Gezielte Ablehnung am Flag-Gate (Vertrag: Meldung `101`, `Save[111+c]`)
- **Eingangs-Patches (mit Patch):**
  - `SW-E11D` (Zweig `F == 0`): `bp0 = −77`, `s11 = 0`, `STR = 12`, `CON = 10` (`S = 22`), `Flag(111) = 0`, `Armour(1336) = 10`.
  - `SW-E11E` (Zweig `F == 1`): `bp0 = −63`, `s11 = 0`, `STR = 12`, `CON = 10` (`S = 22 >= 17`, Wert-Gate bestanden), `Flag(111) = 1`, `Armour(1336) = 10`. (Im Spielbild ändert `Flag(111) = 1` zudem die Darstellung des Figuren-Körpers im Charakterblatt auf weiblich, **known**.)
- **UI-Aktion:** Jeweils wie bei `SW-E11C` (nehmen aus `bp0`, Klick auf `s11 (232, 40)`, Spielbilder bei `+0,6 s` und `+4,1 s`, zurück in `bp0`, schließen, Speichern, Reload, Speichern).
- **Messung nativ:**
  - **Ablehnung & Null-Write in beiden Zweigen (`known`):** Sowohl `−77` bei `F = 0` (`SW-E11D`) als auch `−63` bei `F = 1` trotz ausreichendem `S = 22` (`SW-E11E`) werden abgewiesen; das Objekt bleibt am Mauszeiger (im Spielbild belegt) und wird sauber in `bp0` zurückgelegt. Gesamter Save-Diff jeweils exakt 3 Bytes (nur Tick `45, 48, 49`); nach Reload stabil (Diff `N → R` nur `48, 49`).
  - **Meldung `101` / Textausgabe (`suspected` / `unknown`):** Wie bei `SW-E11C` war in den Spielbildern bei `+0,6 s`, `+4,1 s` und nach Schließen keine sichtbare Textbox erfasst (**unknown**); der Index `101` ist ohne Debugger nur über Nachtrag 59 ableitbar (**suspected**).
- **Abgleich:** Beide Flag-Gate-Zweige aus Nachtrag 59 sind nativ bestätigt (**known**). Kit `f2a77b9`: liefert `null` (Slot 11 insgesamt gesperrt, **known**).

---

## 4. Ergebnisse Teil (b): Slot 14 und `L_02bb7`-Grenze

### 4.1 `SW-E14A` — Anlegen von Code `−31` auf leerem Slot 14
- **Eingangs-Patch (mit Patch):** `bp0 = −31`, `s14 = 0`, `Armour(1336) = 10`; zusätzlich gezielte Akteur-Prüfindizes:
  - `a ∈ {89, 90, 109, 110, 111}`: `Save[4911 + a] = 43` (`5000, 5001, 5020, 5021, 5022`), `Save[6561 + a] = 0` (`6650, 6651, 6670, 6671, 6672`).
  - Kontrollindex `a = 95`: `Save[4911 + 95] = 42` (`≠ 43`), `Save[6561 + 95] = 0`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` → Klick `s14 (232, 25)` → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `bp0 (1036..1037)`: `−31 → 0`; `s14 (1064..1065)`: `0 → −30` (`−31 + 1`); Cursor leer, Amulett-Icon am Hals sichtbar; `Armour(1336)`: `10 → 10` (unverändert).
  - **`L_02bb7`-Toggle auf `Save[6561 + a]`:**

| Index `a` | `Save[4911 + a]` (mit Patch) | `Save[6561 + a]` Start (mit Patch) | Nativ nach Anlegen (`N`) | Nativ nach Reload (`R`) | Bewertung |
|---|---|---|---|---|---|
| `89` | `43` | `0` | `0` | `0` | außerhalb (`< 90`), unverändert (**known**) |
| `90` | `43` | `0` | `252` (`0xfc = −4`) | `252` | **getoggelt** (**known**) |
| `95` | `42` | `0` | `0` | `0` | Kontrolle (`≠ 43`), unverändert (**known**) |
| `109` | `43` | `0` | `252` (`0xfc = −4`) | `252` | **getoggelt** (**known**) |
| **`110`** | **`43`** | **`0`** | **`0`** | **`0`** | **NICHT beschrieben** (**known**) |
| `111` | `43` | `0` | `0` | `0` | außerhalb, unverändert (**known**) |

  - Gesamter Save-Diff `SW-E14A → N`: exakt 9 Bytes — Tick `45, 48, 49`, `bp0 (1036..1037)`, `s14 (1064..1065)`, `6651 (a = 90)` und `6670 (a = 109)`. Nach Reload stabil (Diff `N → R` nur `48, 49`).

### 4.2 `SW-E14B` — Ablegen von `−30` aus Slot 14 (`−1 → −31`)
- **Eingangs-Patch (mit Patch):** `bp0 = 0`, `s14 = −30` (`= −31 + 1`), `Armour(1336) = 10`; Akteur-Prüfindizes:
  - `a ∈ {89, 90, 109, 110, 111}`: `Save[4911 + a] = 43`, `Save[6561 + a] = 252` (`0xfc`).
  - Kontrollindex `a = 95`: `Save[4911 + 95] = 42`, `Save[6561 + 95] = 252`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `s14 (232, 25)` (entnimmt `−30` → Cursor `−31`) → Klick `bp0 (148, 70)` → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `s14 (1064..1065)`: `−30 → 0`; `bp0 (1036..1037)`: `0 → −31` (`−30 − 1`); `Armour(1336)`: `10 → 10` (unverändert).
  - **`L_02bb7`-Rückschaltung auf `Save[6561 + a]`:**
    - `a = 90` (`6651`): `252 → 0` (**known**)
    - `a = 109` (`6670`): `252 → 0` (**known**)
    - **`a = 110` (`6671`): `252 → 252` (NICHT beschrieben, `known`)**
    - `a = 89, 95, 111`: alle `252 → 252` (unverändert, **known**).
  - Gesamter Save-Diff `SW-E14B → N`: exakt 9 Bytes — Tick `45, 48, 49`, `bp0 (1036..1037)`, `s14 (1064..1065)`, `6651 (a = 90)` und `6670 (a = 109)`. Nach Reload stabil (Diff `N → R` nur `48, 49`).

### 4.3 Abgleich zu Nachtrag 59 und Kit `f2a77b9` (Slot 14)
- **Abweichung / Klärung gegenüber Nachtrag 59 (`known`):** Nachtrag 59 nennt für `L_02bb7` die Schleifengrenze `a = 90..110` (mit offenem Punkt `suspected` zu `a = 110`). Der native Test beweist eindeutig für Anlegen **und** Ablegen: **Im Save werden ausschließlich `a ∈ 90..109` (`Save[6561 + 90..109]` bei `Save[4911 + 90..109] == 43`) getoggelt; `a = 110` (`Save[5021]`/`Save[6671]`) wird NICHT beschrieben.** Das bestätigt die konservative Empfehlung aus Nachtrag 59 (`90..109`) als einzig korrektes Save-Verhalten.
- **Kit `f2a77b9` (`known`):** Sowohl `placeOriginalEquipmentItem(..., 14)` und `takeOriginalEquipmentItem(..., 14)` als auch `simpleOriginalInventoryCode(−31)` / `takeOriginalInventoryItem(..., 0)` lehnen `−31` bzw. Slot 14 derzeit noch mit `null`/`false` ab.

---

## 5. Verdikt je Punkt

| Punkt | Verdikt | Kurzbefund |
|---|---|---|
| Slot 11 Anlegen (`−65`, `+1`, `1336+c` `+5`, Save/Reload) | **known** | Nativ bestätigt; deckungsgleich mit Nachtrag 59. |
| Slot 11 Tauschen (`−69` gegen `−64`, `+1`/`−1`, Netto `+4`, Save/Reload) | **known** | Nativ bestätigt; Endzustand deckungsgleich mit Nachtrag 59 (RAM-Zwischenreihenfolge ohne Debugger **unknown**). |
| Slot 11 Wert-Gate Ablehnung (`−63` bei `S = 16 < 17`, keine Writes, Item am Cursor) | **known** | Nativ bestätigt; Save-Diff nur Tick-Bytes `45, 48, 49`. |
| Slot 11 Flag-Gate Ablehnung (`F = 0` mit `−77` und `F = 1` mit `−63`, keine Writes, Item am Cursor) | **known** | Beide Zweige nativ bestätigt; Save-Diff nur Tick-Bytes `45, 48, 49`. |
| Meldungsindizes `100` / `101` und Textbox-Ausgabe bei Ablehnung | **suspected** / **unknown** | In Spielbildern bei `+0,6 s` / `+4,1 s` keine Textbox sichtbar (**unknown**); Index `100`/`101` ohne Debugger nur aus Vertrag (**suspected**). |
| Slot 14 Anlegen & Ablegen (`−31 ↔ −30`, Rüstung unverändert, Save/Reload) | **known** | Nativ bestätigt; deckungsgleich mit Nachtrag 59. |
| `L_02bb7`-Toggle-Bereich im Save (`a = 90..109` ja, `a = 110` nein) | **known** | Nativ eindeutig bewiesen: `a = 90` und `a = 109` toggeln `0 ↔ 252`; `a = 89, 95, 110, 111` bleiben unverändert. |
| Kit `f2a77b9`-Abgleich | **known** | Slots 11 und 14 im Equipment-Adapter wie erwartet noch gesperrt (`null`); `−31` fehlt noch in `simpleOriginalInventoryCode`, alle Slot-11-Rüstungswerte sind in `originalItemArmour` bereits vorhanden. |
| Integrität der Originaldateien | **known** | 311/311 Dateien vorher und nachher hash-identisch. |

## 6. Offene Punkte
- **Übrige Slot-11-Schwellen und Codes:** `−67` (`S < 25`), `−69` (`S < 9`), `−71` (`S < 31`), `−75` bei `F = 0`, weitere Codes aus `−81..−60`, Entnahme aus Slot 11 ohne Tausch, 8-Bit-Rüstungs-Wrap an Slot 11, Verhalten bei `F ∉ {0, 1}`.
- **Sichtbarkeit der Ablehnungsmeldungen `100` / `101`:** Frame-genaue Prüfung (`< 0,6 s`) bzw. statische Prüfung von `L_06db4`, warum bei offenem Charakterblatt keine Textbox im Spielbild erschien.
- **Slot 14 Tausch (`−35` gegen `−31`) & Fremdwerte:** Doppelaufruf von `L_02bb7` beim Tausch sowie Toggle von `Save[6561+a] ∉ {0, 252} → 0`.
- **Slot 13 (`−49..−40`)** inkl. Stapel-Überschneidung bei `−49` und **Band-Umleitung** (`0x027b3..0x02826`) zwischen den Bändern `11..14`.
- **Kit-Umsetzung & Browserabnahme**, sobald Slots 11 und 14 im Kit freigegeben sind.
