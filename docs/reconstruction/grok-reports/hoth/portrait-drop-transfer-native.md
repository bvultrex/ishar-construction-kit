# Ishar 2: Porträt-Drop & Item-Transfer (`FRISE.IO L_03bef`) — Native Gegenprüfung

**Gegenstand:** Native Verifikation von Porträt-Drop und Charakter-zu-Charakter-Item-Transfer (`FRISE.IO L_03bef` + `L_03580`) in DOSBox-X gegen Nachtrag 92 (`portrait-drop-transfer-contract.md`) und Kit-Commit `f2a77b9` (privater Kit-Export: `original-inventory-runtime.ts`, `original-stack-runtime.ts`).

**Hygiene & Datenschutz:** Alle genannten Startwerte (Vitalwerte, Anwesenheitsstatus, Rüstung, Inventarslots, Stapelzähler, `Save 10..13` und Spielzeit) stammen ausschließlich aus kontrollierten synthetischen Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Spielstände erscheinen nur als `SW-PDR…`-Referenzen, Hashes als 12-Zeichen-Präfix. Keine Original-Save-Werte, keine Original-Stammdaten, keine Klassen-IDs, keine Original-Spieltexte, keine Original-Schaltflächen-Labels, keine Namen, keine Partypositionen. Alle 311 Originaldateien blieben vorher und nachher hash-identisch (`a7c5d2895314`, `known`).

---

## 1. Prüfmethodik & UI-Koordinaten (`known`)

- **Save-Layout (8359 Bytes, BE16 für 16-Bit-Wörter):**
  - `Save 10..11` / `Save 12..13` (BE16 `signed16`): Alchemie-Akkumulatoren A / B.
  - Vitalwerte: `HP(c)` ab `Save 996 + 2c` (BE16), `MaxHP(c)` ab `Save 1016 + 2c` (BE16), Anwesenheitsflag `class(c)` bei `Save 1276 + c` (`-1` / `0xff` = leer/ausgeschieden, `!= -1` = belegt), `Rüstung(c)` bei `Save 1336 + c`.
  - Inventar: `Save 1036 + 30c + 2s` (Rucksack `s = 0..8`, linke Hand `s = 9`, rechte Hand `s = 10`).
  - Stapelzähler: `Save 7629 + 20c + (Code + 59)` für Codes `-59..-40`.
- **Einheitliche synthetische Start-Bereinigung (mit Patch):** In allen 13 Läufen wurden Uhrzeit (`Save 44 = 10`, `Save 46 = 5`, `Save 48 = 0`) sowie für `c0..c2` synthetische Vitalwerte (`HP = 40`, `MaxHP = 50`, `MP = 80`, `Food = 80`, `Rüstung = 0`, Anwesenheitsflag `class != -1`), alle Slots `0..10 = 0` und alle Stapelzähler `0..19 = 0` vorgepatcht (Ausnahmen für tote/ausgeschiedene Ziele sind pro Lauf explizit ausgewiesen).
- **UI-Koordinaten (320×200, Maßstab 1:1):**
  - Handpanel Figur `c` öffnen/schließen: `(40 + 64c, 131)` (`c0 = (40, 131)`).
  - Hand 9 (links): `(26 + 64c, 167)`; Hand 10 (rechts): `(50 + 64c, 168)`.
  - Porträt-Fläche Figur `c` (bei geschlossenem Handpanel): `(32 + 64c, 160)` (`c0 = (32, 160)`, `c1 = (96, 160)`).
- **Ganzstapel-Entnahme (`q > 1`):** Da ein direkter Linksklick nur `q = 1` hebt, wurde für Ganzstapel-Drops ein Hilfs-Item (Code `9`) aus `c0 h9` gehoben und mit dem Zielstapel in `c0 h10` getauscht, sodass der komplette Stapel `q` am transienten Cursor (`T4bbc`) lag.
- **Save/Reload-Protokoll:** Nach jeder Aktion wurde das Handpanel geschlossen, auf einen neuen Slot gespeichert (`N`), dieser neu geladen und sofort erneut auf einen neuen Slot gespeichert (`R`). Bei Ablehnungen und Teil-Überläufen wurde der Cursor-Zustand zunächst per Screenshot gesichert und das gehaltene Item bzw. die Restmenge danach in `c0 h9` abgelegt, um die exakte Menge auch im Save bytegenau zu belegen. Reine Uhr-Bytes (`44..49`) und das einmalige Basis-Lade-Byte (`Save 8035`) haben keinen Bezug zu Inventar, Stapeln oder Alchemie.

---

## 2. Übersicht der 13 Prüfläufe (`SW-PDR1`–`SW-PDR12`, `SW-PDR10B`)

| Spielstand | Prüfpunkt & Szenario (alle mit Patch) | Eingang (12 Z.) | Nativ `N` (12 Z.) | Reload `R` (12 Z.) | Reload `N -> R` | Verdikt |
|---|---|---:|---:|---:|---|---|
| `SW-PDR1` | 1a: Einzel-Item `9` → fremdes Porträt `c1` (`bp0 = -89`, `bp1 = 0`) | `859349da992c` | `c9e291519b9b` | `c5025ff4c528` | 0 Fachwrites | **known** |
| `SW-PDR2` | 1b: Code `16` (Alchemie-Flasche) → fremdes Porträt `c1 bp1` | `cbc22e379aef` | `5f72501c32df` | `0cbc02617503` | 0 Fachwrites | **known** |
| `SW-PDR3` | 1c: Voller Ziel-Rucksack `c1 bp0..8 = 9` (Hände frei), Cursor `-90` | `25e266f2a0d9` | `f02e09c73e4d` | `21c7f0a5933c` | 0 Fachwrites | **known** |
| `SW-PDR4` | 2a+2c: Stapel `-55×2` neu in `c1 bp1` trotz Code `16` in `c1 bp0` | `604cc8af2ccc` | `19366ebee11a` | `00d51aa5902c` | 0 Fachwrites | **known** |
| `SW-PDR5` | 2a: Stapel-Merge `-58` (`4 + 3 = 7`) in Rucksack `c1 bp0` | `74fbe4a62bbc` | `77db888b829a` | `811c5527d84f` | 0 Fachwrites | **known** |
| `SW-PDR6` | 2a: Stapel-Merge `-57` (`6 + 3 = 9`) in Hand `c1 h9` trotz vollem Rucksack | `e322754e2ac0` | `05534332fbaf` | `c1b66dbcdc5d` | 0 Fachwrites | **known** |
| `SW-PDR7` | 2b: Cap-10 Teil-Überlauf `-56` (`8 + 5 -> 10`, Rest `3` am Cursor) | `ac360f9ed831` | `3fdc49b2a9ef` | `c16387918c9e` | 0 Fachwrites | **known** |
| `SW-PDR8` | 2b: Cap-20 Teil-Überlauf `-49` (`17 + 5 -> 20`, Rest `2` am Cursor) | `8c3b8bbf4022` | `4e5a78e5cc49` | `bffb549a69a9` | 0 Fachwrites | **known** |
| `SW-PDR9` | 2b+2c: Stapel `-54` am Cap `10`, freier `bp1` + Code `16` in `bp2` | `561ffd850ded` | `979ad1e20b6c` | `3980356ba958` | 0 Fachwrites | **known** |
| `SW-PDR10` | 3a: Drop auf eigenes Porträt `c0` (`bp0 = -89`, `bp1 = 0`) | `b8e10bc9b664` | `aa9b9011a7b0` | `8a6275ecf3af` | 0 Fachwrites | **known** |
| `SW-PDR10B` | 3a: Drop auf eigenes Porträt `c0` (voller Rucksack `bp0..8 = 9`) | `bf9154027901` | `9e41a9a4e93e` | `fa9f686e7285` | 0 Fachwrites | **known** |
| `SW-PDR11` | 3b: Drop auf totes Porträt Stage 1 (`c1 HP = 0`, `class != -1`) | `f32eac9f7979` | `e7dc18cff205` | `27b6220362d3` | 0 Fachwrites | **known** |
| `SW-PDR12` | 3b: Drop auf ausgeschiedenes Porträt Stage 2 (`c1 HP = 0`, `class == -1`) | `0f95d2b7faf2` | `a1ad8b2716bb` | `adef81bc3d47` | 0 Fachwrites | **known** |

In **allen 13 Läufen** ergab der Save/Reload-Check `N -> R` exakt **0 Fachwrites** (ausschließlich 2–3 Uhr-Bytes).

---

## 3. Prüfpunkt 1: Regulärer Transfer auf fremdes lebendes Porträt (`known`)

### 3.1 Einzel-Item in ersten freien Rucksack-Slot `0..8` (`known`)
- **`SW-PDR1` (mit Patch):** Start `c0 h9 = 9`; `c1 bp0 = -89`, `c1 bp1..8 = 0`, `c1 h9..10 = 0`.
- **Ablauf & Ergebnis:** Aufnahme von `9` aus `c0 h9` und Klick auf Porträt `c1` `(96, 160)` verschiebt Code `9` in den ersten freien Rucksack-Slot `c1 bp1` (`Save 1055: 9 -> 0`, `Save 1069: 0 -> 9`). `c1 bp0` bleibt `-89`, `c1 bp2..8` bleiben `0`, `Rüstung(c1)` unverändert `0`, Cursor leer.

### 3.2 Code `16` (Alchemie-Flasche) auf fremdes lebendes Porträt (`known`)
- **`SW-PDR2` (mit Patch):** Start `Save 10 = 101`, `Save 12 = 202`; `c0 h9 = 16`; `c1 bp0 = 9`, `c1 bp1 = 0`.
- **Ablauf & Ergebnis:** Aufnahme von `16` aus `c0 h9` und Klick auf Porträt `c1` schreibt exakt 2 Fachbytes (`Save 1055: 16 -> 0`, `Save 1069: 0 -> 16`). Code `16` landet regulär in `c1 bp1`, **`Save 10 = 101` und `Save 12 = 202` bleiben unverändert**, Cursor leer.
- **Bedeutung gegen Kit `f2a77b9`:** Direkter nativer Gegenbeweis gegen `transferableOriginalInventoryCode(16) === false` in `original-inventory-runtime.ts`.

### 3.3 Voller Ziel-Rucksack `0..8` bei freien Händen `9/10` (`known`)
- **`SW-PDR3` (mit Patch):** Start `c0 h9 = -90` (Nicht-Stapel/Zweihandwaffe); `c1 bp0..8 = 9` (voll), `c1 h9 = 0`, `c1 h10 = 0`.
- **Ablauf & Ergebnis:** Nach Klick auf Porträt `c1` belegt der Screenshot, dass `-90` unverändert am Cursor verbleibt und `c0 h9` leer ist. Nach Rückgabe in `c0 h9` ergeben sich exakt **0 Fachwrites** im gesamten Save; die freien Hände `c1 h9/10` werden von Pass 2 (`0x03c3f`) nicht belegt.

- **Verdikt Prüfpunkt 1 (`known`):** Vollständig konform zu Nachtrag 92 (`L_03bef` Pass 2). Einzel-Items inkl. Code `16` landen im ersten freien Rucksack-Slot `0..8` (ohne Änderung an `Save 10..13` oder Rüstung); bei vollem Rucksack `0..8` erfolgt Abbruch mit 0 Fachwrites und unverändertem Cursor.

---

## 4. Prüfpunkt 2: Stapel-Items (`-59..-49`) per Porträt-Drop (`known`)

### 4.1 Neuer Slot vs. Merge in Rucksack `0..8` und Hand `9/10` (`known`)
- **`SW-PDR4` (neuer Slot + Code-`16`-Präsenz, mit Patch):** Start `Save 10 = 111`, `Save 12 = 222`; `c0 h9 = 9`, `c0 h10 = -55` (`q = 2`, `Save 7633 = 2`); `c1 bp0 = 16`, `c1 bp1 = 0`, `Save 7653 = 0`.
  - Ergebnis: `c1 bp1: 0 -> -55` (`Save 1068..1069`), `Save 7653: 0 -> 2`, `Save 7633: 2 -> 0`, Cursor leer. **`Save 10 = 111` und `Save 12 = 222` bleiben unverändert** (kein Brauen über Porträt-Drop trotz Code `16` in `c1 bp0`).
- **`SW-PDR5` (Merge in Rucksack `bp0`, mit Patch):** Start `c0 h9 = 9`, `c0 h10 = -58` (`q = 3`, `Save 7630 = 3`); `c1 bp0 = -58` (`q = 4`, `Save 7650 = 4`), `c1 bp1 = 0`.
  - Ergebnis: Pass 1 merge direkt auf `c1 bp0` ohne neuen Slot (`c1 bp1` bleibt `0`), `Save 7650: 4 -> 7`, `Save 7630: 3 -> 0`, Cursor leer.
- **`SW-PDR6` (Merge in Hand 9 trotz vollem Rucksack `0..8`, mit Patch):** Start `c0 h9 = 9`, `c0 h10 = -57` (`q = 3`, `Save 7631 = 3`); `c1 bp0..8 = 9` (Rucksack voll), `c1 h9 = -57` (`q = 6`, `Save 7651 = 6`).
  - Ergebnis: Pass 1 durchsucht `0..10` und trifft `c1 h9` trotz vollem Rucksack `0..8` — `Save 7651: 6 -> 9`, `Save 7631: 3 -> 0`, kein Inventarslot-Write bei `c1`, Cursor leer.

### 4.2 Cap-Verhalten (`10` für `-59..-50`, `20` für `-49`), Teil-Überlauf & voller Stapel (`known`)
- **`SW-PDR7` (Cap `10` Teil-Überlauf `-56`, mit Patch):** Start `c0 h9 = 9`, `c0 h10 = -56` (`q = 5`, `Save 7632 = 5`); `c1 bp0 = -56` (`q = 8`, `Save 7652 = 8`), `c1 bp1 = 0` (freier Slot).
  - Ergebnis: `Save 7652: 8 -> 10` (Cap `10`), **kein zweiter Slot** (`c1 bp1` bleibt `0`). Screenshot vor Ablage zeigt die exakte Restmenge `3` am Cursor; nach Ablage des Rests in `c0 h9` steht im Save `c0 h9 = -56` mit `Save 7632 = 3`.
- **`SW-PDR8` (Cap `20` Teil-Überlauf `-49`, mit Patch):** Start `c0 h9 = 9`, `c0 h10 = -49` (`q = 5`, `Save 7639 = 5`); `c1 bp0 = -49` (`q = 17`, `Save 7659 = 17`), `c1 bp1 = 0`.
  - Ergebnis: `Save 7659: 17 -> 20` (Cap `20`), **kein zweiter Slot** (`c1 bp1` bleibt `0`). Restmenge `2` verbleibt am Cursor; nach Ablage in `c0 h9` steht im Save `c0 h9 = -49` mit `Save 7639 = 2`.
- **`SW-PDR9` (Ziel-Stapel bereits am Cap `10`, freier `bp1 = 0` + Code `16` in `bp2`, mit Patch):** Start `Save 10 = 333`, `Save 12 = 444`; `c0 h9 = 9`, `c0 h10 = -54` (`q = 3`, `Save 7634 = 3`); `c1 bp0 = -54` (`q = 10`, `Save 7654 = 10`), `c1 bp1 = 0`, `c1 bp2 = 16`.
  - Ergebnis: **0 Byte-Änderungen bei `c1`** (`c1 bp1` bleibt `0`, `Save 7654` bleibt `10`), **`Save 10 = 333` und `Save 12 = 444` unverändert**. Screenshot bestätigt die vollständige Restmenge `3` am Cursor; nach Rückablage in `c0 h9` liegt `-54` mit `Save 7634 = 3` vor.

- **Verdikt Prüfpunkt 2 (`known`):** Vollständig konform zu Nachtrag 92 (`L_03bef` Pass 1 `0..10`, Pass 2 `0..8`, `L_03580` Caps `10`/`20`). Teil-Überlauf füllt genau bis zum Cap auf, belegt keinen zweiten Slot und belässt die exakte Restmenge am Cursor; ein bereits voller Stapel führt zu 0 Änderungen bei vollem Cursor-Erhalt. Code `16` im Ziel-Rucksack löst beim Porträt-Drop niemals Alchemie aus.

---

## 5. Prüfpunkt 3: Randfälle — Eigenes Porträt & totes/ausgeschiedenes Porträt (`known`)

### 5.1 Drop auf eigenes Porträt `c0 -> c0` (`known`)
- **`SW-PDR10` (freier Slot, mit Patch):** Start `c0 h9 = 9`, `c0 bp0 = -89`, `c0 bp1 = 0`.
  - Ablauf & Ergebnis: `9` aus `c0 h9` aufgenommen, Handpanel `c0` geschlossen `(40, 131)`, Klick auf eigenes Porträt `(32, 160)` → exakt 2 Fachbytes (`Save 1039: 0 -> 9`, `Save 1055: 9 -> 0`), `c0 bp1 = 9`, Cursor leer.
- **`SW-PDR10B` (voller eigener Rucksack `bp0..8 = 9`, mit Patch):** Start `c0 h9 = -90`, `c0 bp0..8 = 9`.
  - Ablauf & Ergebnis: Nach Schließen des Handpanels und Klick auf eigenes Porträt `(32, 160)` belegt der Screenshot, dass `-90` am Cursor bleibt; nach Rückgabe in `c0 h9` ergeben sich **0 Fachwrites**.

### 5.2 Drop auf totes (Stage 1) bzw. ausgeschiedenes Porträt (Stage 2) (`known`)
- **`SW-PDR11` (Stage 1 tot: `c1 HP = 0`, `class != -1`, mit Patch):** Start `c0 h9 = 9`; `c1 HP = 0`, `c1 bp0 = 0`.
  - Ablauf & Ergebnis: Klick auf Porträt `c1` `(96, 160)` wird durch Gate `0x007c9` (`HP(c) > 0`) abgewiesen. Screenshot zeigt Code `9` weiterhin am Cursor über dem toten Porträt; nach Rückgabe in `c0 h9` exakt **0 Fachwrites** (`c1 bp0` bleibt `0`).
- **`SW-PDR12` (Stage 2 ausgeschieden/leer: `c1 HP = 0`, `class == -1`, mit Patch):** Start `c0 h9 = 9`; `c1 HP = 0`, `c1 class = -1`, `c1 bp0 = 0`.
  - Ablauf & Ergebnis: Klick auf leeren Porträt-Slot `c1` `(96, 160)` wird durch Gate `0x007c9` (`class(c) != -1`) abgewiesen. Screenshot zeigt Code `9` weiterhin am Cursor; nach Rückgabe in `c0 h9` exakt **0 Fachwrites** (`c1 bp0` bleibt `0`).

- **Verdikt Prüfpunkt 3 (`known`):** Eigenes Porträt folgt bei geschlossenem Handpanel exakt derselben `L_03bef`-Logik wie ein fremdes Porträt. Sowohl Stage 1 (`HP == 0`, `class != -1`) als auch Stage 2 (`HP == 0`, `class == -1`) werden ohne jeden Save-Write abgewiesen und belassen das Item am Cursor.

---

## 6. Prüfpunkt 4: Abgleich gegen Kit-Commit `f2a77b9` (privater Kit-Export, `known`)

Direkte Ausführung der exportierten Kit-Funktionen (`original-inventory-runtime.ts`, `original-stack-runtime.ts`) auf allen 13 gepatchten Eingangs-Saves gegen die nativen DOSBox-X-Ergebnisse:

| Bereich / Datei (`f2a77b9`) | Native Referenz | Direkter Befund in `f2a77b9` | Status |
|---|---|---|---|
| `original-inventory-runtime.ts` — `transferableOriginalInventoryCode(16)` & `originalPortraitItemDestination(16, false)` | `SW-PDR2`: Code `16` wird regulär in `c1 bp1` transferiert (`Save 10/12` unverändert) | `transferableOriginalInventoryCode(16)` liefert `false`; `originalPortraitItemDestination(16, false)` liefert `null`; sowohl `takeOriginalInventoryItem(PDR2, 0, 9)` als auch `placeOriginalInventoryItem(PDR2, 16, 1)` liefern `null`. | **Abweichung / Bug** (`known`) |
| `original-inventory-runtime.ts` — Whitelist & Direkt-Rucksack-Ablage | Nachtrag 92 & `SW-PDR2`: `L_03bef` akzeptiert alle Codes `< -14` oder `> 0` (außer Gold `10`) | Nur `{9, -89..-60, -29..-25, -116..-90}` sind freigeschaltet; zudem unterstützt `placeOriginalInventoryItem` nur `handSlot?: 9 \| 10` bzw. Porträt-Auto-Ablage (`undefined`), keine Direktklick-Ablage auf Rucksack-Slots `0..8`. | **Abweichung / Lücke** (`known`) |
| `original-inventory-runtime.ts` — reguläre Nicht-Stapel, volles Inventar, eigenes & totes/leeres Porträt | `SW-PDR1`, `SW-PDR3`, `SW-PDR10`, `SW-PDR10B`, `SW-PDR11`, `SW-PDR12` | Bytegleiche Übereinstimmung für `SW-PDR1` (`slot 1`) und `SW-PDR10` (`slot 1`); korrekte Ablehnung (`null`, 0 Writes) für `SW-PDR3`, `SW-PDR10B`, `SW-PDR11` und `SW-PDR12`. | **passt** (`known`) |
| `original-stack-runtime.ts` — `receiveOriginalStackItem` (Merge `0..10`, Neu `0..8`, Caps `10`/`20`, Teil-Überlauf, voller Stapel, Code-`16`-Präsenz) | `SW-PDR4`–`SW-PDR9` | Alle 6 Läufe stimmen im Ergebnis bytegleich mit der nativen Ausführung überein (`SW-PDR4`: `slot 1, accepted 2`; `SW-PDR5`: `slot 0, accepted 3`; `SW-PDR6`: `slot 9, accepted 3`; `SW-PDR7`: `accepted 2, remaining 3`; `SW-PDR8`: `accepted 3, remaining 2`; `SW-PDR9`: `null`). | **passt** (`known`) |

- **Verdikt Prüfpunkt 4 (`known`):** `original-stack-runtime.ts` bildet den Porträt-Drop für Stapel `-59..-49` bereits bytegenau ab. In `original-inventory-runtime.ts` blockiert jedoch die enge Whitelist (`transferableOriginalInventoryCode`) u. a. Code `16` (Alchemie-Flasche) vollständig für Aufnahme, Routing und Porträt-Transfer — dies ist nativ als Abweichung zu `FRISE.IO L_03bef` belegt.

---

## 7. Offene Punkte

- Keine offenen Punkte innerhalb des Prüfumfangs von Welle 16 (`FRISE.IO L_03bef` Porträt-Drop & Item-Transfer für Einzel-Items, Code `16`, Stapel `-59..-49`, Caps `10`/`20`, eigenes sowie totes/ausgeschiedenes Porträt).
- Gold-Transfer (`abs(0x2d16) == 10`, `L_04825`), direkte Handpanel-Ablage (`T4f0a[c] == 1`) und Welt-Drop (`SOURIS.IO`) waren nicht Bestandteil dieses Prüfauftrags.
