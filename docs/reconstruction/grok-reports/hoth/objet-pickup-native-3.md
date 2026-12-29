# Ishar 2 – Native Verifikation Welle 21: Probenbündel N140 (P1, P2, P5, P8, P12, PD7) & offene Sentinel-Fälle

## 1. Rahmen, Quellen & Hygiene

- **Gegenstand:** Native DOSBox-X-Verifikation des Probenbündels aus Nachtrag 140 (`quesh/ishar2-native-probe-queue.md`, Reports-Branch `grok/reports-2026-10-18`, Commit `e26c0d3cd46f`) sowie der zugehörigen Testverträge N132 (`objet-pickup-test-contract.md`) und N139 (`remaining-gaps-test-contract.md`), ergänzt um die offenen Zweihand-Sentinel-Fälle aus Welle 20 und einen rein statischen Abgleich gegen `workbench/playable-slice` (Commit `d4fa01598c68`, privater Kit-Export).
- **Methodik:** Alle Läufe wurden **mit Patch** auf einer eigenen privaten Originalkopie mit einem gemeinsamen `map = 1`-Boden-Basis-Save (`facing = 2`, Frontzelle relativ `(dr = +1, dc = 0)`, synthetische Ausgangswerte für Inventar, Stapelzähler, `Save 10..17` und `c1`-Gold) ausgeführt. Jeder Lauf umfasst den Save/Reload-Check (`N -> R`).
- **Vorabprüfung auf Überschneidung mit Welle 19/20:** Die Wellen 19 und 20 deckten ausschließlich Welt-IDs `61..80` (`P14–P25`) und Handtausch-Fälle mit `h9 = -114, h10 = -125` (für `-49`) ab. Keine der sechs Proben `P1, P2, P5, P8, P12, PD7` war zuvor nativ belegt; daher wurden alle sechs erstmals nativ ausgeführt.
- **Originale:** Die 311 Originaldateien blieben unverändert (SHA-256-Präfix vorher `a7c5d2895314`, nachher `a7c5d2895314`).
- **Abnahmegrenzen:** Es wird keine native Kit-Abnahme behauptet (der Kit-Abgleich in Abschnitt 4 ist rein statisch). Alle Befunde gelten ausschließlich für die geprüften synthetischen Patch-Zustände auf `map = 1`, `facing = 2`, lebende Zielfiguren (`HP > 0`) und die konkret geprüften IDs/Codes. Nicht geprüft wurden andere Karten (`map != 1`), tote Zielfiguren, Überlauf-Grenzen bei Gold-Addition (`units > 999`) oder weitere offene Welt-IDs aus den Restwarteschlangen.

---

## 2. Punkt 1 – Probenbündel N140 (`P1, P2, P5, P8, P12, PD7`)

### 2.1 Übersichtstabelle

| Probe | Erwartung (N140 / N132 / N139) | Nativer Lauf (alle mit Patch) | Verdikt & Evidenz |
|---|---|---|---|
| `P1` | Welt-ID `1` auf Frontzelle → Pickup löscht `Save 337/537/737 -> 0` (`8040` bleibt `3`), Cursor `{-59, q: 1}`, Porträt-Drop `c0` schreibt `Inv[c0, s0] = -59` und `Save[7629]: 0 -> 1` | `SW-OBJ20` | **bestätigt** (`known`) |
| `P2` | Welt-ID `7` auf Frontzelle → Pickup löscht `Save 343/543/743 -> 0` (`8046` bleibt `3`), Cursor `{-107}`, Porträt-Drop `c0` schreibt `Inv[c0, s0] = -107`, 0 Stapelwrites | `SW-OBJ30` (Erstversuch `SW-OBJ21` verfehlte erhöhte Sprite-Hitbox) | **bestätigt** (`known`) |
| `P5` | Welt-ID `11` auf Frontzelle → Pickup löscht `Save 347/547/747 -> 0` (`8050` bleibt `3`), Cursor `{-58, q: 1}`, Porträt-Drop `c0` schreibt `Inv[c0, s0] = -58` und `Save[7630]: 0 -> 1` | `SW-OBJ22` | **bestätigt** (`known`) |
| `P8` | Welt-ID `23` auf Frontzelle → Pickup löscht `Save 359/559/759 -> 0` (`8062` bleibt `3`), Cursor `{-108}`, Porträt-Drop `c0` schreibt `Inv[c0, s0] = -108`, 0 Stapelwrites | `SW-OBJ31` (Erstversuch `SW-OBJ23` verfehlte erhöhte Sprite-Hitbox) | **bestätigt** (`known`) |
| `P12` | Welt-ID `35` auf Frontzelle, `Save 14..17 = (0, 0)` → Pickup löscht `Save 371/571/771 -> 0` (`8074` bleibt `3`), Cursor `-10`, setzt `Save 14..15 = 10` und `Save 16..17 = 0` | `SW-OBJ24` (Schritt 1, gekoppelt mit `PD7`) | **bestätigt** (`known`) |
| `PD7` | Cursor `-10` (nach Pickup `35`) per Porträt-Drop auf `c1` mit vollem Rucksack (`bp0..8 = 9`) → Gold `c1` `+(10, 0)` (`Save 1008..1009 / 1028..1029`), `Save 14..17 -> (0, 0)`, Rucksack unverändert, Cursor `0` | `SW-OBJ24` (Schritt 2) | **bestätigt** (`known`; schließt `G07` nativ ab) |

### 2.2 Einzelbelege & Hash-Tabelle (Punkt 1, alle mit Patch)

| Lauf | Probe | Eingang (SHA-256) | `N` (SHA-256) | `R` (SHA-256) | Fachwrites `Eingang -> N` | Fachwrites `N -> R` | Evidenz |
|---|---|---|---|---|---|---|---|
| `SW-OBJ20` | `P1` (`id = 1`) | `5308dd1b0954` | `b0294a720a48` | `111dd4c28f74` | `Save 337/537/737 -> 0` (`8040` bleibt `3`); `Inv[c0, s0] = -59` (`Save 1036..1037`); `Save[7629]: 0 -> 1` | `0` (nur Spieluhr/Tick `Save 45/48/49`) | `known` |
| `SW-OBJ21` | `P2` (Fehlklick unten) | `d7446299fc0a` | `e5efd3aeaddd` | `b5550f94cbec` | `0` Fachwrites (Boden-Klickpunkt verfehlt erhöhte Sprite-Hitbox) | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ30` | `P2` (`id = 7`, Treffer) | `d7446299fc0a` | `acfc6aab998b` | `038387994e95` | `Save 343/543/743 -> 0` (`8046` bleibt `3`); `Inv[c0, s0] = -107` (`Save 1036..1037`); 0 Stapelwrites | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ22` | `P5` (`id = 11`) | `841f2dee648c` | `63e0ef1f630d` | `84429e61cf3b` | `Save 347/547/747 -> 0` (`8050` bleibt `3`); `Inv[c0, s0] = -58` (`Save 1036..1037`); `Save[7630]: 0 -> 1` | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ23` | `P8` (Fehlklick unten) | `321427742e13` | `4ae6c5c73634` | `f7429e687a16` | `0` Fachwrites (Boden-Klickpunkt verfehlt erhöhte Sprite-Hitbox) | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ31` | `P8` (`id = 23`, Treffer) | `321427742e13` | `891fd739fd83` | `c9762a6ff57b` | `Save 359/559/759 -> 0` (`8062` bleibt `3`); `Inv[c0, s0] = -108` (`Save 1036..1037`); 0 Stapelwrites | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ24` | `P12 + PD7` (`id = 35`) | `cfa8999859a7` | `d92b0b4e221f` | `4cea0c9ef5ed` | `Save 371/571/771 -> 0` (`8074` bleibt `3`); `Save 1008..1009`: `100 -> 110` (`+(10, 0)`); `Save 1028..1029 = 0`; `Save 14..17 = (0, 0)`; `Inv[c1, bp0..8]` unverändert | `0` (nur `Save 45/48/49`) | `known` |

**Anmerkungen zu Punkt 1:**
- **Hitbox-Beobachtung (`known`):** Welt-IDs `7` und `23` werden auf der Frontzelle mittig-erhöht im Sichtfeld gerendert (statt im unteren Bodenbereich). Der tiefere Boden-Klickpunkt (`SW-OBJ21`, `SW-OBJ23`) ergab 0 Writes; der Klick auf die tatsächliche Sprite-Mitte (`SW-OBJ30`, `SW-OBJ31`) hob beide sofort auf.
- **Nachweis `P12 + PD7` (`known`):** Der Ausgangs-Save startet mit `Save 14..17 = (0, 0)` und synthetischem `c1`-Gold `(100, 0)` bei voll belegtem Rucksack (`bp0..8 = 9`). Der Zwischen-Screenshot nach dem Pickup von Welt-ID `35` zeigt eindeutig das Münz-/Goldbeutel-Symbol (`-10`) am Cursor. Der anschließende Porträt-Drop auf `c1` schreibt exakt `+10` in `Save 1008..1009` (`100 -> 110`), belässt `Save 1028..1029 = 0`, `Save 14..17 = (0, 0)` und alle neun Rucksack-Slots unverändert und leert den Cursor. Damit sind sowohl die `OBJET.IO`-Konvertierung `35 -> -10` mit `Save 14..17 = (10, 0)` (`P12`) als auch die `abs(code) == 10`-Porträt-Weiche bei vollem Rucksack (`PD7`) nativ belegt.
- **Hintergrund-Ticks:** In `SW-OBJ20` und `SW-OBJ30` traten beim ersten Szenenladen nach dem Kaltstart reguläre Hintergrund-Tick-Änderungen im Bereich `Save 3442..6653` auf; keine dieser Adressen betrifft Inventar, Boden, Stapel, Gold oder `Save 10..17`. Alle `N -> R`-Reload-Prüfungen wiesen ausschließlich 3 flüchtige Uhr-/Tick-Bytes (`Save 45/48/49`) und **0 Fachwrites** auf.

---

## 3. Punkt 2 – Offene Zweihand-Sentinel-Fälle (2a & 2b)

### 3.1 Fall 2a: Nicht-Stapel `-90` direkt auf Sentinel-Hand `h10` (`known`)

- **Ausgang (mit Patch, `SW-OBJ25`):** `c0` mit Zweihandwaffe `h9 = -114` und Sentinel `h10 = -125`; Welt-ID `61` (`fac = 4`, konvertiert zu `-90`) auf Frontzelle; `c1` leer.
- **Ablauf:** Pickup von Frontzelle → Handpanel `c0` öffnen → Klick auf Sentinel-Hand `h10` → Screenshot (Cursor-Kontrolle) → Handpanel schließen → Porträt-Drop des verbliebenen Cursors auf `c1` → Save `N` → Reload `R`.
- **Beobachtung (`known`):**
  - **Boden:** `Save 397/597/797 -> 0`, `Save 8100` bleibt `4`.
  - **Hand `h10` & Gegenhand `h9`:** **0 Writes auf `c0`** (`h9 = -114`, `h10 = -125` unverändert; 0 Stapelwrites).
  - **Cursor vor Rückgabe:** Screenshot bestätigt, dass `-90` unverändert am Cursor bleibt. Der anschließende Porträt-Drop auf `c1` legt `-90` regulär in `Inv[c1, s0]` ab (`Save 1066..1067 = -90`).
  - **Kontrast zu `SW-OBJ10` (Welle 20):** Anders als beim Stapel `-49` entsteht beim Nicht-Stapel `-90` auf der Sentinel-Hand **kein** Phantom-Write und kein Menge-0-Cursor; die Ablage wird sauber ohne Nebeneffekt abgelehnt.

### 3.2 Fall 2b: Zweihandwaffe `-114` in Hand `10`, Sentinel `-125` in Hand `9` (`known`)

- **Patch-Konsistenz (`known`):** Der gespiegelte Ausgangszustand `h9 = -125, h10 = -114` wird vom Original ohne Absturz oder Korrektur akzeptiert. Im Handpanel-Screenshot (`SW-OBJ26` vor Klick) wird Hand `9` leer/blockiert dargestellt, während Hand `10` und das Aktionsfeld rechts die Zweihandwaffe `-114` anzeigen.
- **Ergebnis über alle 4 Kombinationen (jeweils mit Patch, Screenshot vor Rückgabe auf `c1`, Save/Reload `N -> R` = 0 Fachwrites):**
  1. **`SW-OBJ26` (`-49 ×16` aus Welt-ID `68` auf `h9 = -125` Sentinel, `known`):** Vollständig symmetrischer Engine-Quirk zu `SW-OBJ10`! Boden `Save 404/604/804 -> 0` (`8107` bleibt `3`). Nach Klick auf Sentinel `h9` bleiben beide Hände von `c0` unverändert (`h9 = -125, h10 = -114`), **trotzdem** schreibt die Engine `Save[7639]: 0 -> 16` (`Stack[c0, -49]`). Der Screenshot vor Rückgabe zeigt `-49` mit **Menge `0`** am Cursor. Der anschließende Porträt-Drop auf `c1` wird vom Original akzeptiert und schreibt `Inv[c1, s0] = -49` bei `Stack[c1, -49] = 0`.
  2. **`SW-OBJ27` (`-49 ×16` aus Welt-ID `68` auf `h10 = -114` Waffe, `known`):** Symmetrischer Handtausch zu `SW-OBJ9`! Boden `Save 404/604/804 -> 0`. `Inv[c0, s10]: -114 -> -49`, Gegenhand-Sentinel `Inv[c0, s9]: -125 -> 0` (`Save 1054..1055`), `Save[7639]: 0 -> 16`. Die Zweihandwaffe `-114` wechselt an den Cursor und wird anschließend in `Inv[c1, s0]` abgelegt.
  3. **`SW-OBJ28` (`-90` aus Welt-ID `61` auf `h9 = -125` Sentinel, `known`):** Symmetrisch zu Fall 2a (`SW-OBJ25`)! Boden `Save 397/597/797 -> 0`. **0 Writes auf `c0`** (`h9 = -125, h10 = -114` unverändert, 0 Stapelwrites). Screenshot bestätigt `-90` unverändert am Cursor; anschließender Porträt-Drop legt `-90` in `Inv[c1, s0]` ab.
  4. **`SW-OBJ29` (`-90` aus Welt-ID `61` auf `h10 = -114` Waffe, `known`):** Symmetrischer Handtausch! Boden `Save 397/597/797 -> 0`. `Inv[c0, s10]: -114 -> -90`, Gegenhand-Sentinel `Inv[c0, s9]: -125 -> 0` (`Save 1054..1055`), 0 Stapelwrites. Zweihandwaffe `-114` wechselt an den Cursor und wird in `Inv[c1, s0]` abgelegt.

### 3.3 Hash- & Diff-Tabelle (Punkt 2, alle mit Patch)

| Lauf | Fall | Eingang (SHA-256) | `N` (SHA-256) | `R` (SHA-256) | Fachwrites `Eingang -> N` | Fachwrites `N -> R` | Evidenz |
|---|---|---|---|---|---|---|---|
| `SW-OBJ25` | 2a: `-90` auf `h10 = -125` | `6d3a300cf88c` | `6261f20a182e` | `382ce0e149c4` | `Save 397/597/797 -> 0`; `c0` 0 Writes (`h9=-114, h10=-125`); `Inv[c1, s0] = -90` | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ26` | 2b: `-49 ×16` auf `h9 = -125` | `0b25d1a3cf54` | `ff6451b2c31d` | `749d6f51491a` | `Save 404/604/804 -> 0`; `c0` Hände unverändert (`h9=-125, h10=-114`), **aber** `Save[7639]: 0 -> 16`; `Inv[c1, s0] = -49` (Zähler `0`) | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ27` | 2b: `-49 ×16` auf `h10 = -114` | `0b25d1a3cf54` | `05566f6d7e44` | `c1cd3b38029f` | `Save 404/604/804 -> 0`; `Inv[c0, s9]: -125 -> 0`; `Inv[c0, s10]: -114 -> -49`; `Save[7639]: 0 -> 16`; `Inv[c1, s0] = -114` | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ28` | 2b: `-90` auf `h9 = -125` | `16d655f03a93` | `8e91aae73cf9` | `fbc4375bbe55` | `Save 397/597/797 -> 0`; `c0` 0 Writes (`h9=-125, h10=-114`); `Inv[c1, s0] = -90` | `0` (nur `Save 45/48/49`) | `known` |
| `SW-OBJ29` | 2b: `-90` auf `h10 = -114` | `16d655f03a93` | `f98085f7a70d` | `730ecc01fcad` | `Save 397/597/797 -> 0`; `Inv[c0, s9]: -125 -> 0`; `Inv[c0, s10]: -114 -> -90`; `Inv[c1, s0] = -114` | `0` (nur `Save 45/48/49`) | `known` |

---

## 4. Punkt 3 – Statischer Abgleich gegen Kit (`workbench/playable-slice`, Commit `d4fa01598c68`)

Grundlage ist ein privater Kit-Export von `origin/workbench/playable-slice` (`d4fa01598c68`). **Es wurde keine native Kit-Abnahme durchgeführt** (rein statische Code-Prüfung).

1. **Boden-Pickup & `OBJET.IO`-Konvertierung (`src/lib/ishar/original-ground-runtime.ts`) — Lücke (`known` statisch):**
   - `originalGroundSprites`, `pickOriginalGround`, `dropOriginalGround` und `receiveOriginalGround` sind weiterhin fest auf `id ∈ [9, 10]` beschränkt.
   - Alle fünf in Punkt 1 nativ belegten `OBJET.IO`-Konvertierungen (`1 -> -59 q=1`, `7 -> -107`, `11 -> -58 q=1`, `23 -> -108`, `35 -> -10` inkl. `Save 14..17 = (10, 0)`) fehlen im Kit.
   - `originalGroundPickupBounds` modelliert nur die tiefen Boden-Hitboxen von `id = 9` und `id = 10` (`y = -42`); die nativ für `id = 7` und `id = 23` beobachteten erhöhten Sprite-Hitboxen sind nicht abgebildet.
2. **Porträt-Drop `-10` (`PD7`, `original-inventory-runtime.ts` & `original-ground-runtime.ts`) — Abweichung (`known` statisch):**
   - `originalPortraitItemDestination(id, handPanelOpen)` prüft nur `id === 10` (nicht `Math.abs(id) === 10`); ein konvertiertes `-10` aus Welt-ID `35` liefert daher `null` statt `'gold'`.
   - Auch `receiveOriginalGround` akzeptiert nur `id === 10`. Die eigentliche Gold-Additionslogik (Gutschrift vor Rucksackprüfung, `Save 14..17 -> (0, 0)`, Übertrag bei `units > 999`) entspricht dagegen dem nativen Befund von `PD7`.
3. **Zweihand-Sentinel-Fälle 2a & 2b (`original-hand-runtime.ts`, `original-inventory-runtime.ts`, `original-weapon-profile.ts`) — weitgehend passend, eine bekannte Folgeabweichung (`known` statisch):**
   - `originalWeaponCode` umfasst `-116..-90` (deckt also `-90`, `-107`, `-108`, `-114` ab).
   - **2a & 2b (`-90` auf Sentinel `h10` bzw. `h9`):** `placeOriginalInventorySlotItem` delegiert Nicht-Stapel an `placeOriginalInventoryItem`, wo `old === -125` über `!transferableOriginalInventoryCode(old)` mit `null` (0 Writes) abgelehnt wird — **passt** zu `SW-OBJ25` und `SW-OBJ28`.
   - **2b (`-49 ×16` auf Sentinel `h9`):** `placeOriginalInventorySlotItem` führt den frühen Stack-Write vor der Sentinel-Prüfung symmetrisch für `slot === 9` und `slot === 10` aus und gibt bei `old === -125 && incomingStack` den aktualisierten Puffer samt Rest-Cursor (`quantity: 0`) zurück — **passt** zum Erstklick in `SW-OBJ26`.
   - **Folgeabweichung nach dem Quirk:** Ein nachfolgendes `receiveOriginalStackItem` bzw. `placeOriginalInventorySlotItem` lehnt `quantity === 0` (`quantity < 1`) ab, während das Original in `SW-OBJ26` die Ablage auf `c1` akzeptiert und `Inv[c1, s0] = -49` mit Zähler `0` schreibt.
   - **2b (`-49 ×16` bzw. `-90` auf Waffenhand `h10 = -114` bei `h9 = -125`):** `other = slot === 9 ? 10 : 9` ist symmetrisch umgesetzt; beide Pfade setzen `h9` (`other`) von `-125 -> 0`, schreiben das neue Item in `h10` (bei `-49` inkl. `Save[7639] = 16`) und geben `-114` an den Cursor zurück — **passt** zu `SW-OBJ27` und `SW-OBJ29`.
