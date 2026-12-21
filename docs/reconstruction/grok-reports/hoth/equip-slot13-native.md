# Ishar 2: Ausrüstungsplatz 13 (`−49..−40`) — Native Gegenprüfung

Stand: 2026-12-21 (UTC+1). Vergleichsbasis: Nachtrag 59 (`equip-slots-11-13-14-contract.md`), Nachtrag 64 (`equip-slots-11-14-native.md`) und Kit-Commit `f2a77b9` (privater Kit-Export; kein gemeinsamer Checkout berührt).
Evidenzstufen: **known** = im Originallauf direkt gemessen/belegt; **suspected** = aus Messung und Vertrag abgeleitet; **unknown** = nicht geprüft bzw. ohne Debugger nicht direkt messbar. Kein Gesamt-Grün; jeder Punkt trägt ein eigenes Verdikt.

**Bezeichner & Datenschutz:** Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes ausschließlich als 12-Zeichen-Präfix. Alle genannten Slot-, Rüstungs- und Stapelzählerwerte stammen aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Keine Namen, keine Partypositionen, keine Box-Pfade. Alle 311 Originaldateien blieben vorher und nachher hash-identisch (**known**).

## 1. Referenzen

| Referenz | Fall | Eingangs-Hash | Nativ nach Aktion | Nativ nach Reload | Kit (`f2a77b9`) |
|---|---|---|---|---|---|
| `SW-E13A` | (a1) Slot 13: Anlegen `−45` (`+1 → −44`), Rüstung unverändert | `5051e571364b` | `45429f5059af` | `e504a3dfe76c` | `null` (Slot 13 gesperrt) |
| `SW-E13B` | (a2) Slot 13: Ablegen `−44` (`−1 → −45`), Rüstung unverändert | `f27775105e23` | `648bcb37b5fe` | `3f4a63204baa` | `null` (Slot 13 gesperrt) |
| `SW-E13C` | (a3) Slot 13: Tausch `−42` gegen gespeichertes `−44` (Code `−45`) | `aa5399d776b8` | `1064f04c0b44` | `02cb5a16aeed` | `null` (Slot 13 gesperrt) |
| `SW-E13D` | (b1) Stapel-Überschneidung `−49`: Anlegen aus `bp0` auf Slot 13 (`stk10 = 5 → 4`) | `7e64b898defe` | `e213e85daa28` | `448fd6d04368` | `null` (Slot 13 gesperrt; `originalStackCode(−49) = true`) |
| `SW-E13H` | (b2a) Stapel-Überschneidung `−49`: Ablegen aus Slot 13 nach frischem Start (`T4bbc[10] = 0`, `stk10 = 7 → 7`) | `b70a569bebb3` | `a8331fc9d94b` | `d896fdfa9500` | `null` (Slot 13 gesperrt) |
| `SW-E13E` | (b2b) Stapel-Überschneidung `−49`: Ablegen aus Slot 13 direkt nach `SW-E13D` (stehengebliebenes RAM `T4bbc[10] = 1`, `stk10 = 7 → 8`) | `b70a569bebb3` | `bbd29b9f785d` | `6751add53b65` | `null` (Slot 13 gesperrt) |
| `SW-E13F` | (c1) Ablehnung Fremdcode `9` auf leerem Slot 13 | `27709132f872` | `ac54e6185cdb` | `ad51f10202fc` | `null` (Ablehnung) |
| `SW-E13G` | (c2) Ablehnung Fremdcode `9` auf belegtem Slot 13 (`−44`) | `de8dd49a5b2c` | `7f517f72c0b2` | `dc29899b2dcf` | `null` (Ablehnung) |

## 2. Gemeinsame Bedienung und Save-Offsets (**known**)

- **Spielkoordinaten (Maßstab 1:1, 320×200):** Charakterblatt Figur 0 öffnen = `(32, 193)`; Rucksack Slot 0 (`bp0`) = `(148, 70)`; **Slot 13 (Taille/Gürtel-Band im Charakterblatt, `y_orig ∈ 144..150`) = `(232, 52)`**; Charakterblatt schließen (`exit`) = `(244, 108)`; Disk-Menü = `(266, 12)`, Laden = `(232, 26)`, Speichern = `(232, 55)`.
- **Save-Offsets (8359 Bytes, BE16 für Inventarslots, 1 Byte unsigned für Rüstung und Stapelzähler):**
  - Figur `c = 0`: `bp0` = `1036..1037`, **Slot 13** = `1062..1063` (`1036 + 30c + 26`), Rüstung = `1336` (`1336 + c`), Stapelzähler `T4bd4[c][10]` für Code `−49` (`−49 + 59 = 10`) = `7639` (`7629 + 20c + 10`).
- **Laufzeit-Metadaten im Save-Diff:** Bei jedem nativen Laden/Speichern ändern sich regulär die Zeit-/Tick-Bytes `45`, `48`, `49` (beim Reload `N → R` jeweils exakt nur Bytes `48`, `49`). Alle fachlichen Deltas unten beziehen sich auf sämtliche übrigen Bytes.

---

## 3. Ergebnisse Teil (a): Normale Slot-13-Codes (`−48..−40`)

### 3.1 `SW-E13A` — Anlegen von Code `−45` auf leerem Slot 13
- **Eingangs-Patch (mit Patch):** `bp0 = −45`, `s13 = 0`, `Armour(1336) = 10`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` → Klick `s13 (232, 52)` → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `bp0 (1036..1037)`: `−45 → 0` (Cursor danach leer).
  - `s13 (1062..1063)`: `0 → −44` (`−45 + 1`).
  - `Armour (1336)`: `10 → 10` (Delta `0`).
  - Nach Reload: `bp0 = 0`, `s13 = −44`, `Armour(1336) = 10` stabil (Diff `N → R` nur Bytes `48, 49`).
  - Nebenbeobachtung im ersten Lauf nach Spielstart (`SW-E13A → N`): 10 zusätzliche Akteur-/Welt-Tick-Bytes (`3882, 3884, 3886, 5003, 5951, 5954, 5957, 6651, 6652, 6653`) aus einem Welt-Tick vor Öffnen des Charakterblatts; keine Figuren-, Inventar-, Rüstungs- oder Stapelbytes betroffen.
- **Verdikt:** **known** — entspricht Nachtrag 59 exakt.

### 3.2 `SW-E13B` — Ablegen aus Slot 13 (`−44 → −45`)
- **Eingangs-Patch (mit Patch):** `bp0 = 0`, `s13 = −44` (`= −45 + 1`), `Armour(1336) = 10`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `s13 (232, 52)` → Klick `bp0 (148, 70)` → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `s13 (1062..1063)`: `−44 → 0`.
  - `bp0 (1036..1037)`: `0 → −45` (`−44 − 1`).
  - `Armour (1336)`: `10 → 10` (Delta `0`).
  - Byte-Diff `SW-E13B → N`: exakt 4 Fachbytes (`1036..1037`, `1062..1063`) + Tick-Bytes `45, 48, 49`. Reload `N → R`: nur `48, 49`.
- **Verdikt:** **known** — entspricht Nachtrag 59 exakt.

### 3.3 `SW-E13C` — Tauschen `−42` gegen gespeichertes `−44` (Code `−45`)
- **Eingangs-Patch (mit Patch):** `bp0 = −42`, `s13 = −44` (`old = −45`), `Armour(1336) = 20`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` (`−42` am Cursor) → Klick `s13 (232, 52)` (Tausch: `−41` in Slot 13, `−45` am Cursor) → Klick `bp0 (148, 70)` (`−45` abgelegt) → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - `s13 (1062..1063)`: `−44 → −41` (`−42 + 1`).
  - `bp0 (1036..1037)`: `−42 → −45` (`−44 − 1`).
  - `Armour (1336)`: `20 → 20` (Delta `0`).
  - Byte-Diff `SW-E13C → N`: exakt 2 geänderte Low-Bytes (`1037`, `1063`, da High-Byte `0xFF` konstant) + Tick-Bytes `45, 48, 49`. Reload `N → R`: nur `48, 49`.
- **Verdikt:** **known** — entspricht Nachtrag 59 (Testfall E6) exakt.

---

## 4. Ergebnisse Teil (b): Stapel-Überschneidung `−49` (`7629 + 20c + 10`)

### 4.1 `SW-E13D` — Anlegen von `−49` aus `bp0` in leeren Slot 13
- **Eingangs-Patch (mit Patch):** `bp0 = −49`, `s13 = 0`, `Armour(1336) = 10`, `stk10(7639) = 5`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` (Aufheben aus Rucksack) → Klick `s13 (232, 52)` (Anlegen auf Slot 13) → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - **Schritt 1 (Aufheben aus `bp0`):** Der Rucksack-Stapelpfad hebt 1 Einheit auf den Cursor (im Spielbild am Cursor sichtbar: Pfeile mit Menge `1`), lässt `bp0 = −49` stehen und verringert `stk10(7639)` von `5` auf `4` (im Spielbild nach dem Klick im Slot als `4` sichtbar).
  - **Schritt 2 (Anlegen auf Slot 13):** Schreibt `s13 (1062..1063): 0 → −48` (`−49 + 1`), leert den Cursor, lässt `Armour(1336) = 10` und `stk10(7639) = 4` unverändert.
  - Byte-Diff `SW-E13D → N`: exakt 3 Fachbytes (`1062..1063`, `7639: 5 → 4`) + Tick-Bytes `45, 48, 49`. Reload `N → R`: nur `48, 49`.
  - **Mengenbilanz:** Die vom Rucksack-Aufheben abgezogene 1 Einheit wandert in `s13 = −48`, während Slot 13 selbst `7639` nicht anfasst (**known**). Wie `SW-E13E` (Abschnitt 4.3) zeigt, wird das transiente RAM-Feld `T4bbc[10]` beim Anlegen auf Slot 13 ebenfalls **nicht** zurückgesetzt (**known**).
- **Verdikt:** **known** — bestätigt Nachtrag 59.

### 4.2 `SW-E13H` — Isoliertes Ablegen von `−49` aus Slot 13 nach frischem Start (`T4bbc[10] = 0`)
- **Eingangs-Patch (mit Patch):** `bp0 = 0`, `s13 = −48` (`= −49 + 1`), `Armour(1336) = 10`, `stk10(7639) = 7`.
- **Versuchsbedingung:** Eigener, frischer Programmstart vor dem Laden von `SW-E13H`, sodass zuvor kein Stapel `−49` im RAM bewegt wurde (`T4bbc[10] = 0`).
- **UI-Aktion:** Charakterblatt öffnen → Klick `s13 (232, 52)` (Entnahme aus Slot 13) → Klick `bp0 (148, 70)` (Ablegen in leeren Rucksackslot) → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):**
  - **Entnahme aus Slot 13:** Im Spielbild erscheinen die Pfeile (`−49`) am Cursor mit der **angezeigten Menge `0`** — direkter Beleg dafür, dass `0x02731`–`0x027af` den transienten Cursor-Stapelzähler `T4bbc[10]` **nicht** befüllt.
  - **Nach Ablegen in `bp0`:** `s13 (1062..1063): −48 → 0`, `bp0 (1036..1037): 0 → −49`, `Armour(1336): 10 → 10`, **`stk10(7639): 7 → 7` (unverändert, Delta `0`)**!
  - Nach Reload `N → R`: exakt nur Tick-Bytes `48, 49`; `bp0 = −49`, `s13 = 0`, `stk10(7639) = 7` bleiben stabil.
  - Nebenbeobachtung im ersten Lauf nach Spielstart (`SW-E13H → N`): 19 zusätzliche Akteur-/Welt-Tick-Bytes (`3444, 3446, 3882, 3884, 3886, 5002, 5112..5113, 5332..5333, 5442..5443, 5552..5553, 5951, 5954, 5957, 6212..6213`) aus einem Welt-Tick vor Öffnen des Charakterblatts; keine Figuren-, Inventar-, Rüstungs- oder Stapelbytes betroffen.
- **Verdikt:** **known** — belegt direkt, dass Slot 13 beim Ablegen von `−49` weder `T4bd4[c][10]` (`7639`) noch `T4bbc[10]` verändert.

### 4.3 `SW-E13E` — Gegenprobe: Ablegen von `−49` direkt nach `SW-E13D` (RAM-Nachwirkung `T4bbc[10] = 1`)
- **Eingangs-Patch (mit Patch):** Byte-identisch zu `SW-E13H` (`bp0 = 0`, `s13 = −48`, `Armour(1336) = 10`, `stk10(7639) = 7`).
- **Versuchsbedingung:** Lief in derselben Sitzung unmittelbar nach `SW-E13D`, in dem `−49` aus `bp0` gehoben (`T4bbc[10] = 1`) und dann auf Slot 13 abgelegt worden war.
- **Messung nativ (`known`):**
  - Nach Entnahme von `−48` aus Slot 13 zeigten die Pfeile (`−49`) am Cursor im Spielbild die **Menge `1`** (statt `0` wie in `SW-E13H`).
  - Beim anschließenden Ablegen in `bp0` addierte der Rucksack-Ablagepfad diesen im RAM stehengebliebenen Wert auf `7639`: `s13: −48 → 0`, `bp0: 0 → −49`, `Armour(1336): 10 → 10`, **`stk10(7639): 7 → 8`**.
  - Byte-Diff `SW-E13E → N`: exakt 5 Fachbytes (`1036..1037`, `1062..1063`, `7639: 7 → 8`) + Tick-Bytes `45, 48, 49`. Reload `N → R`: nur `48, 49`.
- **Einordnung (`known`):** Das Paar `SW-E13H` vs. `SW-E13E` beweist die Vorhersage aus Nachtrag 59 doppelt:
  1. `0x02731`–`0x02a66` fasst weder `T4bd4[c][10]` (`7639`) noch `T4bbc[10]` an — beim Anlegen (`SW-E13D`) bleibt `T4bbc[10] = 1` im RAM stehen (und überlebt sogar das Laden eines neuen Spielstands), und beim isolierten Ablegen (`SW-E13H`) bleibt `T4bbc[10] = 0`.
  2. Die spätere Änderung `7 → 8` in `SW-E13E` entsteht **nicht** im Slot-13-Pfad, sondern erst beim Ablegen im Rucksack, weil dort `T4bd4[c][10] += T4bbc[10]` gerechnet wird (**known**; bestätigt die Warnung aus Nachtrag 59, Code `−49` im Kit nicht naiv mit der Stapel-Cursor-Invariante `quantity >= 1` zu vermischen).

---

## 5. Ergebnisse Teil (c): Ablehnung eines Fremdcodes auf Slot 13

### 5.1 `SW-E13F` — Fremdcode `9` auf leerem Slot 13
- **Eingangs-Patch (mit Patch):** `bp0 = 9`, `s13 = 0`, `Armour(1336) = 10`, `stk10(7639) = 7`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` (`9` am Cursor) → Klick `s13 (232, 52)` (Ablehnung; im Spielbild bleibt Code `9` sichtbar am Cursor) → Klick `bp0 (148, 70)` (zurücklegen) → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):** 0 Fachwrites (`bp0 = 9`, `s13 = 0`, `Armour(1336) = 10`, `stk10(7639) = 7`); Byte-Diff `SW-E13F → N` enthält ausschließlich Tick-Bytes `45, 48, 49`. Reload `N → R`: nur `48, 49`.
- **Verdikt:** **known** — entspricht Nachtrag 59.

### 5.2 `SW-E13G` — Fremdcode `9` auf belegtem Slot 13 (`−44`)
- **Eingangs-Patch (mit Patch):** `bp0 = 9`, `s13 = −44`, `Armour(1336) = 10`, `stk10(7639) = 7`.
- **UI-Aktion:** Charakterblatt öffnen → Klick `bp0 (148, 70)` (`9` am Cursor) → Klick `s13 (232, 52)` (Ablehnung; im Spielbild bleibt Code `9` am Cursor und das angelegte Objekt auf Slot 13 sichtbar unverändert) → Klick `bp0 (148, 70)` (zurücklegen) → schließen → Speichern → Reload → Speichern.
- **Messung nativ (`known`):** 0 Fachwrites (`bp0 = 9`, `s13 = −44`, `Armour(1336) = 10`, `stk10(7639) = 7`); Byte-Diff `SW-E13G → N` enthält ausschließlich Tick-Bytes `45, 48, 49`. Reload `N → R`: nur `48, 49`.
- **Verdikt:** **known** — entspricht Nachtrag 59.

---

## 6. Abgleich gegen Nachtrag 59/64 und Kit `f2a77b9`

| Prüfpunkt | Original (nativ) | Nachtrag 59 / 64 | Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|
| Slot 13 (`1062+30c`): Anlegen, Ablegen, Tauschen für `−48..−40` | `+1`-Speicherung, `−1`-Rückgabe, `Armour(1336+c)` Delta `0`, Save/Reload stabil (`SW-E13A..C`) | Exakt so spezifiziert (Nachtrag 59 §3.2) | `ORIGINAL_PROVEN_EQUIPMENT_SLOT = 12`; `place/takeOriginalEquipmentItem(..., 13)` liefert `null`; `simpleOriginalInventoryCode(−48..−40) = false` (`takeOriginalInventoryItem` auf `bp0 = −45` → `null`); `originalItemArmour(−49..−40) = 0` | **known** (Original = Vertrag; Kit hat Slot 13 und `−48..−40` noch nicht freigegeben) |
| Stapel-Überschneidung `−49` in Slot 13 | `+1 → −48` / `−1 → −49`, Slot 13 fasst weder `7629+20c+10` noch `T4bbc[10]` an (`SW-E13D/H/E`); transientes `T4bbc[10]` bleibt nach Anlegen im RAM stehen und wirkt beim späteren Rucksack-Ablegen nach (`SW-E13E`) | Exakt so vorhergesagt (Nachtrag 59 §3.2 & §5) | `originalStackCode(−49) = true` (Limit `20`), `place/takeOriginalEquipmentItem(..., 13)` liefert `null` | **known** (bestätigt Empfehlung aus Nachtrag 59, `−49` im Kit vorerst aus Slot 13 auszuklammern) |
| Fremdcode `9` auf Slot 13 (leer & belegt) | 0 Fachwrites, Cursor behält `9` (`SW-E13F/G`) | Abbruch ohne Write (Nachtrag 59 §3.2) | `placeOriginalEquipmentItem(..., 9, 0, 13)` liefert `null` | **known** (übereinstimmend) |
| Abschluss der Ausrüstungsplätze 11–14 | Slot 12 (früher geprüft), Slots 11 & 14 (Nachtrag 64), Slot 13 (dieser Bericht) nativ belegt | Vertrag für alle vier Slots abgedeckt | Im Kit `f2a77b9` ist weiterhin nur Slot 12 im Adapter freigeschaltet | **known** |

## 7. Offene Punkte

- **Übrige Codes aus `−48..−40` (`unknown`):** Nativ geprüft wurden `−49`, `−45` und `−42`; die restlichen Einzelcodes aus `−48..−40` wurden nicht einzeln durchgeklickt (Vertrag sieht für alle identisches Verhalten ohne Stat-Delta vor).
- **Band-Umleitung (`0x027b3`–`0x02826`, `unknown` nativ für Slot 13):** Ob ein Klick mit einem anderen Ausrüstungscode (z. B. `−89` oder `−65`) auf das Slot-13-Band im Original direkt auf Slot 12 bzw. 11 umleitet, wurde hier nicht nativ geklickt (laut Nachtrag 59 statisch `known`).
- **Tausch auf Slot 13 mit `−49` (`unknown`):** Geprüft wurden Anlegen (`SW-E13D`) und Ablegen (`SW-E13H`, `SW-E13E`), nicht ein direkter Tausch `−49 ↔ −45` auf Slot 13.
- **Passive Effekte von Slot 13 im Spielverlauf (`unknown`):** Nur das An-/Ablegen, Tauschen und Save/Reload wurden geprüft, nicht ob andere Spielroutinen (z. B. Kampf, Magie, Bewegung) Slot 13 auslesen.
- **Kit-Implementierung & Browserabnahme (`unknown`):** Freischaltung von Slot 13 (empfohlen für `−48..−40` inkl. Aufnahme in `simpleOriginalInventoryCode`, ohne `−49`) und zugehörige UI-/Browserabnahme im Kit stehen noch aus.
