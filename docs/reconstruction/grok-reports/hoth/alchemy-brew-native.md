# Ishar 2: Alchemie / Trank-Brauen (`Save 10..13` mit Code `16`) — Native Gegenprüfung

**Gegenstand:** Native Verifikation der Zutaten-Zugabe auf Code `16` (`FRISE.IO L_02e20`), der fehlenden Deckelung (`signed16`-Überlauf modulo `2^16`) sowie des Porträt-Drops (`FRISE.IO L_03bef`) in DOSBox gegen Nachtrag 89 (`alchemy-brew-contract.md`) und Kit-Commit `f2a77b9` (privater Kit-Export).

**Hygiene & Datenschutz:** Alle genannten Startwerte (Akkumulatoren, Vitalwerte, Inventarslots und Stapelzähler) stammen ausschließlich aus kontrollierten Eingangs-Patches (**mit Patch**), nicht aus Original-Spielständen. Spielstände erscheinen nur als `SW-…`-Referenzen, Hashes als 12-Zeichen-Präfix. Keine Original-Spieltexte, keine Original-Schaltflächen-Texte, keine Namen, keine Klassen-IDs, keine Partypositionen. Alle 311 Originaldateien blieben vorher und nachher hash-identisch (`a7c5d2895314`, `known`).

---

## 1. Prüfmethodik & UI-Koordinaten (`known`)

- **Save-Layout (8359 Bytes, BE16 für 16-Bit-Wörter):**
  - `Save 10..11` (BE16 `signed16`): Akkumulator **A** (Zutaten `-55..-52`; `-51` setzt auf `-1`).
  - `Save 12..13` (BE16 `signed16`): Akkumulator **B** (Zutaten `-59..-56`).
  - Inventar: `Save 1036 + 30c + 2s` (Rucksack `s = 0..8`, linke Hand `s = 9`, rechte Hand `s = 10`).
  - Stapelzähler: `Save 7629 + 20c + (Code + 59)` für Codes `-59..-40`.
- **Einheitliche Start-Bereinigung (mit Patch):** In allen 12 Läufen wurden `Save 44 = 10`, `Save 46 = 5`, `Save 48 = 0` sowie für die Figuren `c0..c2` `HP = 40`, `MaxHP = 50`, `Food = 80`, `MP = 80`, `PendingDmg = 0`, alle Slots `0..10` und alle Stapelzähler `0..19` explizit vorgepatcht (`class != -1`, lebendig).
- **UI-Koordinaten (320×200, Maßstab 1:1):**
  - Charakterblatt Figur `c0` öffnen: `(32, 193)`; schließen: `(244, 108)`.
  - Rucksack-Slots im Charakterblatt: `bp0 = (148, 70)`, `bp1 = (148, 42)`, `bp2 = (148, 14)`, `bp3 = (172, 70)`.
  - Handpanel Figur `c`: `(40 + 64c, 131)`; Hand 9: `(26 + 64c, 167)`; Hand 10: `(50 + 64c, 168)`.
  - Porträt Figur `c0` (bei geschlossenem Handpanel): `(32, 160)`.
- **Ganzstapel-Entnahme (`q > 1`):** Da ein direkter Linksklick nur `q = 1` hebt, wurde für `q > 1` ein Hilfs-Item (Code `9`) gehoben und mit dem Zielstapel getauscht, sodass der komplette Stapel `q` am transienten Cursor (`T4bbc`) lag.
- **Save/Reload-Protokoll & Lade-Rauschen:** Nach jeder Aktion wurde das Charakterblatt bzw. Handpanel geschlossen, auf einen neuen Slot gespeichert (`N`), dieser neu geladen und sofort erneut auf einen neuen Slot gespeichert (`R`). Reine Spielzeit-Offsets (`45, 48, 49`) sowie ein einmaliges Basis-Lade-Byte (`Save 8035: 0 -> 255` beim ersten Laden aller 12 Eingangs-Patches, bei `N -> R` stets unverändert) haben keinen Bezug zu Alchemie, Inventar oder Stapelzählern.

---

## 2. Übersicht der 12 Prüfläufe (`SW-ALC1`–`SW-ALC12`)

| Spielstand | Prüfpunkt & Zielslot | Eingang (12 Z.) | Nativ `N` (12 Z.) | Reload `R` (12 Z.) | `Save 10` (`A`) | `Save 12` (`B`) | Verdikt |
|---|---|---|---|---|---:|---:|---|
| `SW-ALC1` | Rucksack `bp2`: `-59×2` & `-58×3` | `f3f0dd1af09c` | `fe8f97169f27` | `516fd9fa1ced` | `123 -> 123` | `50 -> 2350` | **known** |
| `SW-ALC2` | Hand 9: `-57×4` & `-56×5` | `57f6ae031c78` | `1367031d97c5` | `900467028b5a` | `456 -> 456` | `200 -> 245` | **known** |
| `SW-ALC3` | Rucksack `bp2`: `-55×2` & `-54×3` | `a77a03499540` | `c1640d92975b` | `c0732a1a77fc` | `70 -> 2370` | `321 -> 321` | **known** |
| `SW-ALC4` | Hand 10: `-53×4` & `-52×5` | `040b1c14f9d9` | `41f276f7bfd7` | `0d6adedcb545` | `300 -> 345` | `654 -> 654` | **known** |
| `SW-ALC5` | Rucksack `bp2`: `-51×4` (Überschreiben) | `675932e8b67c` | `e5fa7e0d3f68` | `89de6481f68b` | `1101 -> -1` | `777 -> 777` | **known** |
| `SW-ALC6` | Hand 10: `-51×3` (Überschreiben) | `9ebf1978dc03` | `dff171608b4f` | `74a7bc2fc7ec` | `2222 -> -1` | `888 -> 888` | **known** |
| `SW-ALC7` | Rucksack `bp2`: `-50×1` (Abbruch) | `7d57cfd5c960` | `cbd3a1f646b5` | `f2bf7a809080` | `101 -> 101` | `202 -> 202` | **known** |
| `SW-ALC8` | Hand 9: `-49×1` (Abbruch) | `88a347dcf9f2` | `5c948e49ad13` | `092db255a0b0` | `303 -> 303` | `404 -> 404` | **known** |
| `SW-ALC9` | Hand 9: `Save 12` `signed16`-Überlauf | `cccd52f0c5a8` | `47d8400d04eb` | `4072618ecde0` | `50 -> 50` | `32000 -> -31536` | **known** |
| `SW-ALC10` | Rucksack `bp2`: `Save 10` `signed16`-Überlauf | `98a6e96c7fd2` | `35c162eb9958` | `0f0329235529` | `32000 -> -31536` | `60 -> 60` | **known** |
| `SW-ALC11` | Porträt-Drop `L_03bef` (freier Slot) | `85b61e9d37a4` | `e50501d110c1` | `5e2a93618f01` | `111 -> 111` | `222 -> 222` | **known** |
| `SW-ALC12` | Porträt-Drop `L_03bef` (voller Rucksack) | `529b6cad9b7b` | `43af88ecb20f` | `01089fb8288b` | `333 -> 333` | `444 -> 444` | **known** |

In **allen 12 Läufen** ergab der Reload-Check `N -> R` exakt **0 Fachwrites** (ausschließlich 3 Uhr-Bytes).

---

## 3. Prüfpunkt 1: Zutaten-Zugabe in Rucksack `0..8` und Hand `9/10`

### 3.1 Codes `-59..-56` → `Save 12 += q * {1000, 100, 10, 1}` (`known`)
- **`SW-ALC1` (Rucksack `bp2`, mit Patch):** Start `Save 10 = 123`, `Save 12 = 50`; `c0 bp0 = 9`, `bp1 = -59` (`q = 2`, `Save 7629 = 2`), `bp2 = 16`, `bp3 = -58` (`q = 3`, `Save 7630 = 3`).
  - Nach Tausch und Zugabe von `-59×2` sowie `-58×3` auf `bp2`: `Save 12: 50 -> 2350` (`0x0032 -> 0x092e`, Delta `+2300 = 2*1000 + 3*100`), `Save 10 = 123` unverändert, `bp2` bleibt `16`, Zähler `7629: 2 -> 0` und `7630: 3 -> 0`, Cursor leer.
- **`SW-ALC2` (Hand 9, mit Patch):** Start `Save 10 = 456`, `Save 12 = 200`; `c0 h9 = 16`; `c1 h9 = 9`, `c1 h10 = -57` (`q = 4`, `Save 7651 = 4`); `c2 h10 = -56` (`q = 5`, `Save 7672 = 5`).
  - Nach Zugabe von `-57×4` und `-56×5` auf `c0 h9`: `Save 12: 200 -> 245` (Delta `+45 = 4*10 + 5*1`), `Save 10 = 456` unverändert, `c0 h9` bleibt `16`, `7651: 4 -> 0`, `7672: 5 -> 0`, Cursor leer.
- **Verdikt 1a (`known`):** Alle vier Gewichtungen `{1000, 100, 10, 1}` für `-59..-56` addieren exakt auf `Save 12`, lassen `Save 10` unberührt und funktionieren sowohl in Rucksack-Slots `0..8` als auch in Hand-Slots `9/10`.

### 3.2 Codes `-55..-52` → `Save 10 += q * {1000, 100, 10, 1}` (`known`)
- **`SW-ALC3` (Rucksack `bp2`, mit Patch):** Start `Save 10 = 70`, `Save 12 = 321`; `c0 bp0 = 9`, `bp1 = -55` (`q = 2`, `Save 7633 = 2`), `bp2 = 16`, `bp3 = -54` (`q = 3`, `Save 7634 = 3`).
  - Ergebnis: `Save 10: 70 -> 2370` (`0x0046 -> 0x0942`, Delta `+2300 = 2*1000 + 3*100`), `Save 12 = 321` unverändert, `bp2` bleibt `16`, `7633: 2 -> 0`, `7634: 3 -> 0`, Cursor leer.
- **`SW-ALC4` (Hand 10, mit Patch):** Start `Save 10 = 300`, `Save 12 = 654`; `c0 h10 = 16`; `c1 h9 = 9`, `c1 h10 = -53` (`q = 4`, `Save 7655 = 4`); `c2 h10 = -52` (`q = 5`, `Save 7676 = 5`).
  - Ergebnis: `Save 10: 300 -> 345` (Delta `+45 = 4*10 + 5*1`), `Save 12 = 654` unverändert, `c0 h10` bleibt `16`, `7655: 4 -> 0`, `7676: 5 -> 0`, Cursor leer.
- **Verdikt 1b (`known`):** Alle vier Gewichtungen `{1000, 100, 10, 1}` für `-55..-52` addieren exakt auf `Save 10`, lassen `Save 12` unberührt und funktionieren in Rucksack-Slots `0..8` wie auch in Hand 10.

### 3.3 Code `-51` → Überschreiben `Save 10 = -1` bei unverändertem `Save 12` (`known`)
- **`SW-ALC5` (Rucksack `bp2`, mit Patch):** Start `Save 10 = 1101`, `Save 12 = 777`; `c0 bp0 = 9`, `bp1 = -51` (`q = 4`, `Save 7637 = 4`), `bp2 = 16`.
  - Ergebnis: `Save 10: 1101 -> -1` (`0x044d -> 0xffff`), `Save 12 = 777` unverändert, `bp2` bleibt `16`, `7637: 4 -> 0`, Cursor leer.
- **`SW-ALC6` (Hand 10, mit Patch):** Start `Save 10 = 2222`, `Save 12 = 888`; `c0 h10 = 16`; `c1 h9 = 9`, `c1 h10 = -51` (`q = 3`, `Save 7657 = 3`).
  - Ergebnis: `Save 10: 2222 -> -1` (`0x08ae -> 0xffff`), `Save 12 = 888` unverändert, `c0 h10` bleibt `16`, `7657: 3 -> 0`, Cursor leer.
- **Verdikt 1c (`known`):** Code `-51` überschreibt `Save 10` unabhängig von `q` auf `-1` (`0xffff`) und lässt `Save 12` unverändert — sowohl im Rucksack als auch im Hand-Slot.

### 3.4 Codes `-50` und `-49` → Abbruch ohne Fachwrites (`known`)
- **`SW-ALC7` (Rucksack `bp2`, `-50`, mit Patch):** Start `Save 10 = 101`, `Save 12 = 202`; `c0 bp0 = -50` (`q = 3`, `Save 7638 = 3`), `bp2 = 16`.
  - Ablauf: `-50×1` aus `bp0` gehoben → Klick auf `bp2` (`16`) → Screenshot vor Rückgabe bestätigt, dass `-50×1` unverändert am Cursor verbleibt (`bp0` zeigt Rest `2`) → Rückgabe in `bp0` → Speichern & Reload.
  - Ergebnis: **0 Fachwrites** auf `Save 10..13`, Inventar und Stapelzähler (`Save 10 = 101`, `Save 12 = 202`, `Save 7638 = 3`).
- **`SW-ALC8` (Hand 9, `-49`, mit Patch):** Start `Save 10 = 303`, `Save 12 = 404`; `c0 h9 = 16`; `c1 h9 = -49` (`q = 5`, `Save 7659 = 5`).
  - Ablauf: `-49×1` aus `c1 h9` gehoben → Klick auf `c0 h9` (`16`) → Screenshot bestätigt, dass `-49×1` am Cursor verbleibt (`c1 h9` zeigt Rest `4`) → Rückgabe in `c1 h9` → Speichern & Reload.
  - Ergebnis: **0 Fachwrites** auf `Save 10..13`, Inventar und Stapelzähler (`Save 10 = 303`, `Save 12 = 404`, `Save 7659 = 5`).
- **Verdikt 1d (`known`):** Sowohl `-50` als auch `-49` brechen auf Code `16` ohne jeden Fachwrite ab und belassen die Zutat am Cursor.

---

## 4. Prüfpunkt 2: Fehlende Deckelung (`signed16`-Überlauf) & Porträt-Drop (`L_03bef`)

### 4.1 Fehlende Deckelung / `signed16`-Überlauf modulo `2^16` (`known`)
- **`SW-ALC9` (`Save 12`-Überlauf über Hand 9, mit Patch):** Start `Save 10 = 50`, `Save 12 = 32000` (`0x7d00`); `c0 h9 = 16`; `c1 h9 = 9`, `c1 h10 = -59` (`q = 2`, `Save 7649 = 2`).
  - Nach Zugabe `-59×2` (`+2000`): `Save 12` schreibt exakt die Bytes `0x84 0xd0` (`132, 208`) = **`-31536`** (`34000 mod 65536` als `signed16`, kein Clamp auf `32767`), `Save 10 = 50` unverändert; Reload `N -> R` stabil.
- **`SW-ALC10` (`Save 10`-Überlauf über Rucksack `bp2`, mit Patch):** Start `Save 10 = 32000` (`0x7d00`), `Save 12 = 60`; `c0 bp0 = 9`, `bp1 = -55` (`q = 2`, `Save 7633 = 2`), `bp2 = 16`.
  - Nach Zugabe `-55×2` (`+2000`): `Save 10` schreibt exakt `0x84 0xd0` = **`-31536`** (kein Clamp), `Save 12 = 60` unverändert; Reload `N -> R` stabil.
- **Verdikt 2a (`known`):** Beide Akkumulatoren `Save 10` und `Save 12` besitzen keine Deckelung und überlaufen nativ im 16-Bit-Zweierkomplement (`signed16` mod `2^16`).

### 4.2 Ablehnung über Porträt-Drop (`FRISE.IO L_03bef`) (`known`)
- **`SW-ALC11` (Porträt-Drop bei freiem Rucksack-Slot, mit Patch):** Start `Save 10 = 111`, `Save 12 = 222`; `c0 bp0 = 16`, `bp1..bp8 = 0` (frei); `c1 h9 = 9`, `c1 h10 = -59` (`q = 2`, `Save 7649 = 2`).
  - Ablauf: `-59×2` über Handpanel `c1` auf den Cursor getauscht → Klick auf Porträt `c0` `(32, 160)` (Handpanel `c0` geschlossen).
  - Ergebnis: **Kein Brauen!** `Save 10 = 111` und `Save 12 = 222` bleiben vollständig unverändert. Stattdessen legt `L_03bef` `-59×2` regulär in den ersten freien Rucksack-Slot `c0 bp1` ab (`Save 1038..1039: 0 -> -59`, `Save 7629: 0 -> 2`, `Save 7649: 2 -> 0`, `bp0` bleibt `16`, Cursor leer); Reload `N -> R` stabil.
- **`SW-ALC12` (Porträt-Drop bei vollem Rucksack, mit Patch):** Start `Save 10 = 333`, `Save 12 = 444`; `c0 bp0 = 16`, `bp1..bp8 = 9` (alle 9 Rucksack-Slots belegt); `c1 h9 = -55` (`q = 3`, `Save 7653 = 3`).
  - Ablauf: `-55×1` aus `c1 h9` gehoben → Klick auf Porträt `c0` `(32, 160)` → Screenshot vor Rückgabe bestätigt, dass `-55×1` am Cursor verbleibt → Rückgabe in `c1 h9` → Speichern & Reload.
  - Ergebnis: **Kein Brauen, exakt 0 Fachwrites** auf `Save 10..13`, Inventar und Stapelzähler (`Save 10 = 333`, `Save 12 = 444`, `Save 7653 = 3`).
- **Verdikt 2b (`known`):** Der Porträt-Drop (`L_03bef`) ruft `L_02e20` nie auf — liegt Code `16` im Ziel-Rucksack, erfolgt kein Brauen (freier Slot nimmt die Zutat normal auf; voller Rucksack lehnt ab und belässt sie am Cursor).

---

## 5. Abgleich gegen Kit-Commit `f2a77b9` (privater Kit-Export, `known`)

Direkte Ausführung der Kit-Funktionen auf den gepatchten Eingangs-Saves gegen die nativen Ergebnisse:

| Bereich / Datei (`f2a77b9`) | Native Erwartung | Befund in `f2a77b9` | Status |
|---|---|---|---|
| `original-hand-runtime.ts` — Hand `9/10` (`-59..-51`, `-50/-49`, `signed16`-Überlauf) | `SW-ALC2/4/6/8/9` | `placeOriginalHandItem` liefert für Hand 9 & 10 bytegleiche `Save 10/12`-Werte inkl. `-51 -> -1`, `-49`-Abbruch und `32000 + 2000 -> -31536` (`DataView.setInt16`). | **passt** (`known`) |
| `original-hand-runtime.ts` — Rucksack `0..8` | `SW-ALC1/3/5/7/10` funktionieren identisch zu Hand `9/10` | `placeOriginalHandItem` akzeptiert nur `slot: 9 \| 10` und lehnt Rucksack-Slots (`slot = 2`) mit `null` ab. | **Lücke** (`known`) |
| `original-hand-runtime.ts` — Bug D1 (Nicht-Stapel auf Code `16`) | Normaler Slot-Tausch ohne `Save 10/12`-Write | `if (old === 16)` fängt auch Nicht-Stapel (z. B. Code `9`) ab; fehlende `quantity` führt über `NaN` zu `Save 10 = 0` und Cursor-Verlust. | **Bug** (`known`) |
| `original-inventory-runtime.ts` — Code `16` & Porträt-Drop | Code `16` bewegbar; Porträt-Drop legt regulär ab oder lehnt ab ohne Brauen | `transferableOriginalInventoryCode(16)` liefert `false`; Rucksack- und Porträt-Pfade für Code `16`/Stapel fehlen. | **Lücke** (`known`) |

---

## 6. Offene Punkte

- Keine offenen Punkte innerhalb des engen Prüfumfangs von Welle 15 (Zutaten-Zugabe in Rucksack `0..8` & Hand `9/10`, `-51`, `-50/-49`, `signed16`-Überlauf, Porträt-Drop `L_03bef`).
- Rezept-Konsum (`L_03e06`), zweistufiges Wegwerfen (`L_03a01`) und 3D-Welt-Anwendung (`SOURIS.IO`) waren nicht Bestandteil dieses Prüfauftrags.
