# Ishar 2 – Native Verifikation Welle 24: Probenbündel 3a (P6, P9, P11, P13, P18) und Bündel 3b (P19, P26)

## 1. Rahmen, Quellen & Hygiene

- **Gegenstand:** Native DOSBox-X-Verifikation von Bündel 3a (`P6`, `P9`, `P11`, `P13`, `P18`) nach den Patch-Rezepten N142 (`ishar2-probe-patch-recipes.md`) und den Erwartungen N132 (`objet-pickup-test-contract.md`), dazu Bündel 3b nur mit `P19` und `P26` nach N145 (`ishar2-probe-derisk.md`). Alle drei Quellen lagen lokal vor.
- **Methodik:** Alle Läufe **mit Patch** auf einer eigenen privaten Originalkopie, gemeinsames `map = 1`-Boden-Basis-Save (`facing = 2`, Frontzelle relativ `(r+1, c)`), synthetisch geleerte Inventare, Stapelzähler und `Save 14..17`. Jede Probe startete mit einem frisch geladenen eigenen Patch-Slot (Reset), weil alle Proben dieselbe Frontzelle nutzen. Jeder Lauf enthält den Save/Reload-Check (`N -> R`).
- **Slots:** Patch-Slots `OBJ32`–`OBJ38` plus Reserve-Slots `OBJ39`–`OBJ45`, alle vor dem Start der Instanz angelegt und mit SHA-256 vorher/nachher protokolliert. Kein Slot wurde überschrieben.
- **Originale:** Die 311 Originaldateien blieben unverändert (SHA-256-Präfix vorher `a7c5d2895314`, nachher `a7c5d2895314`).
- **Kit:** `origin/workbench/playable-slice`, Commit `d4fa01598c68` (nach Fetch), privater Kit-Export, nur statisch gelesen. **Keine native Kit-Abnahme.**
- **Abnahmegrenzen:** Alle Befunde gelten nur für die geprüften synthetischen Patch-Zustände auf `map = 1`, `facing = 2`, leere Inventare von `c0`/`c1` und die konkret geprüften Welt-IDs. Kein Gesamt-Grün.

---

## 2. Bündel 3a – Ergebnisse

### 2.1 Übersicht

| Probe | Erwartung (N142 / N132) | Lauf | Fachwrites Eingang -> `N` | Hitbox-Befund | Verdikt |
|---|---|---|---|---|---|
| `P6` | Welt-ID `15` → `-58`, `q = 1`; `351/551/751 -> 0`, `8054` bleibt `3`; `Inv[c0, s0] = -58`; `Save[7630]: 0 -> 1` | `SW-OBJ32` | `351/551/751 -> 0` (`8054` bleibt `3`); `Inv[c0, s0] = -58`; `Save[7630]: 0 -> 1`; übrige Stapel `0`; zusätzlich Hintergrund-Ticks `Save 3446..6651` (siehe 2.3) | Sprite bodennah auf der Frontzelle; Klick auf die Frontzelle traf | **bestätigt** (`known`) |
| `P9` | Welt-ID `24` → `-18`; `360/560/760 -> 0`, `8063` bleibt `3`; `Inv[c0, s0] = -18`; 0 Stapelwrites | `SW-OBJ33` | `360/560/760 -> 0` (`8063` bleibt `3`); `Inv[c0, s0] = -18`; 0 Stapelwrites | Sprite bodennah; Klick auf die Frontzelle traf | **bestätigt** (`known`) |
| `P11` | Welt-ID `30` → `-51`, `q = 1`; `366/566/766 -> 0`, `8069` bleibt `3`; `Inv[c0, s0] = -51`; `Save[7637]: 0 -> 1` | `SW-OBJ34` | `366/566/766 -> 0` (`8069` bleibt `3`); `Inv[c0, s0] = -51`; `Save[7637]: 0 -> 1`; übrige Stapel `0` | Sprite bodennah, nicht erhöht; erste Klicks auf die Frontzellenmitte nahmen es nicht auf, ein Klick bei `(122, 112)` nahm es auf (siehe 2.3) | **bestätigt** (`known`); genaue Hitbox-Grenze `suspected` |
| `P13` | Welt-ID `60` → `-10`, `Save 14..17 = (10, 0)` beim Pickup; nach Porträt-Drop `c0`: Gold `c0` `+(10, 0)`, `Save 14..17 = (0, 0)`; kein Inventarslot-Write | `SW-OBJ35` | `396/596/796 -> 0` (`8099` bleibt `3`); Gold-Tausender `c0` `+10`; `Save 14..17 = (0, 0)`; `Inv[c0]` und Stapel unverändert `0` | Sprite bodennah; Klick bei `(128, 118)` traf | **bestätigt** für den Endzustand nach Porträt-Drop (`known`); Zwischenstand `Save 14..17 = (10, 0)` vor dem Drop nicht gespeichert (`unknown`, siehe 2.3) |
| `P18` | Welt-ID `81` → `81` unverändert; `417/617/817 -> 0`, `8120` bleibt `3`; `Inv[c0, s0] = 81`; 0 Stapelwrites | `SW-OBJ36`, Wiederholung `SW-OBJ43` | beide Läufe: **0 Fachwrites** (nur `Save 45/48/49`); `417/617/817` unverändert belegt, `Inv[c0]` bleibt `0` | Sprite wird hoch im Sichtfeld gezeichnet (erhöhte Darstellung). In `SW-OBJ43` nahm der Klick auf die Frontzelle `(128, 118)` das Sprite an den Cursor (es folgt danach der Maus) | **nicht bestätigt** (`known`: keine Bodenlöschung, keine Ablage); Ursache `unknown` |

Alle `N -> R`-Prüfungen: **0 Fachwrites**, nur die Uhr-/Tick-Bytes `Save 45/48/49`.

### 2.2 Hash-Tabelle (alle mit Patch)

| Lauf | Probe | Eingang | `N` | `R` | `N -> R` |
|---|---|---|---|---|---|
| `SW-OBJ32` | `P6` | `4d27f7df92e5` | `5f0ce35c7706` | `51f739fe08d7` | 0 Fachwrites |
| `SW-OBJ33` | `P9` | `6928f2c1b740` | `b1acbf6b22be` | `367a58151bef` | 0 Fachwrites |
| `SW-OBJ34` | `P11` | `869e7c7be9e5` | `0cb688a57cf6` | `01aac8b0a2d7` | 0 Fachwrites |
| `SW-OBJ35` | `P13` | `d67e01b354e5` | `5f4429e72089` | `a254e14f7a95` | 0 Fachwrites |
| `SW-OBJ36` | `P18` (Erstlauf) | `5fd01c3afe74` | `07dbc0abe94e` | `a37177924fa8` | 0 Fachwrites |
| `SW-OBJ43` | `P18` (Wiederholung) | `5fd01c3afe74` | `0507b6f177da` | `94bb92dfa386` | 0 Fachwrites |

### 2.3 Anmerkungen

- **`P6` Hintergrund-Ticks (`known`):** `SW-OBJ32` war der erste Lauf nach dem Kaltstart. Die zusätzlichen Änderungen in `Save 3446..6651` entsprechen den in Welle 21 beschriebenen Hintergrund-Ticks beim ersten Szenenladen und betreffen weder Inventar, Boden, Stapel, Gold noch `Save 10..17`. In den folgenden Läufen traten sie nicht mehr auf.
- **`P11` Hitbox (`known`/`suspected`):** Das Sprite von Welt-ID `30` liegt bodennah, nicht erhöht wie bei den Welt-IDs `7` und `23`. Die ersten Klicks auf die Frontzellenmitte ließen es liegen; danach wurde ein Klickraster gefahren, und nach dem Klick bei `(122, 112)` lag das Sprite am Cursor (Boden frei). Die Umwandlung `30 -> -51`, `q = 1` ist durch den Save belegt. Ob die Frontzellenmitte grundsätzlich außerhalb der Hitbox liegt oder einzelne Klicks nur nicht registriert wurden, ist `suspected`. Eine erhöhte Hitbox wie bei `7`/`23` liegt nicht vor (`known`). Weitere Versuche waren nicht nötig.
- **`P13` Zwischenstand (`unknown`):** Ein Speichern direkt nach dem Pickup (Cursor belegt) schlug fehl; deshalb ist `Save 14..17 = (10, 0)` vor dem Porträt-Drop nicht direkt gemessen. Der Endzustand nach dem Porträt-Drop (`+10` Tausender, `Save 14..17 = (0, 0)`, kein Inventarslot) entspricht der Erwartung.
- **`P18` Befund (`known`):** Nach dem Klick auf die Frontzelle hängt das Sprite am Cursor und folgt der Maus, auch über Porträts und Bedienfelder. Der Porträt-Klick auf `c0` legte es nicht ab. In der Wiederholung wurden zusätzlich ein Rucksackfeld und die Frontzelle angeklickt; das Sprite blieb am Cursor. Der Boden-Eintrag von Welt-ID `81` bleibt in `N` und `R` belegt, das Inventar bleibt leer. Auffällig ist, dass das Sprite auch nach Speichern und Neuladen weiter am Cursor hängt, obwohl der Save den Boden-Eintrag unverändert enthält. Warum Welt-ID `81` an den Cursor geht, ohne den Boden zu löschen und ohne ablegbar zu sein, ist `unknown`. Die Erwartung aus N132/N142 (Bodenlöschung und Ablage `81`) ist damit nativ nicht eingetreten.

---

## 3. Bündel 3b – `P19` und `P26` (gelaufen)

| Probe | Erwartung (N142 / N132 / N145) | Lauf | Fachwrites Eingang -> `N` | Hitbox-Befund | Verdikt |
|---|---|---|---|---|---|
| `P19` | Welt-ID `110` → `110` unverändert; `446/646/846 -> 0`, `8149` bleibt `3`; `Inv[c0, s0] = 110`; 0 Stapelwrites | `SW-OBJ37`, Wiederholung `SW-OBJ44` | beide Läufe: **0 Fachwrites** (nur `Save 45/48/49`); `446/646/846` unverändert belegt, `Inv[c0]` bleibt `0` | Sprite hoch im Sichtfeld, wird gerendert (obere Sichtbarkeitsgrenze `110` sichtbar). In `SW-OBJ44` nahm der Klick auf die Frontzelle `(128, 118)` das Sprite an den Cursor | **nicht bestätigt** (`known`: gerendert, aber keine Bodenlöschung, keine Ablage); Ursache `unknown` |
| `P26` | Welt-ID `68` zwei Zellen voraus (`r+2`): Klick → **0 Fachwrites**, Cursor bleibt leer; nach Vorwärtsschritt greifbar | `SW-OBJ38`, Gegenprobe `SW-OBJ45` | `SW-OBJ38`: **0 Fachwrites**; `SW-OBJ45`: nach Vorwärtsschritt (`row`: `(r) -> (r+1)`) `404/604/804 -> 0`, `Inv[c0, s0] = -49`, `Save[7639]: 0 -> 16` | Objekt in der Ferne sichtbar; Klicks auf seine Bildposition und auf die Frontzelle ohne Wirkung | **bestätigt** (`known`): Ablehnung bei `depth != 0`, nach einem Schritt greifbar und regulär zu `-49` ×16 umgewandelt |

| Lauf | Probe | Eingang | `N` | `R` | `N -> R` |
|---|---|---|---|---|---|
| `SW-OBJ37` | `P19` (Erstlauf) | `77ba1013fed4` | `91d81682b01f` | `0c673d135d77` | 0 Fachwrites |
| `SW-OBJ44` | `P19` (Wiederholung) | `77ba1013fed4` | `6dc37aa75f36` | `613aff38b3fe` | 0 Fachwrites |
| `SW-OBJ38` | `P26` | `030e9e7a32ad` | `09468f864a70` | `688dff4e8aa5` | 0 Fachwrites |
| `SW-OBJ45` | `P26` Gegenprobe | `030e9e7a32ad` | `f0a53fd1ec53` | `24296b5c9b28` | 0 Fachwrites |

- **`P19` Befund (`known`):** Gleiches Verhalten wie `P18`: Das Sprite geht an den Cursor und folgt der Maus, der Porträt-Klick auf `c0` legt es nicht ab, der Boden-Eintrag bleibt belegt, das Inventar leer. Auch nach Speichern und Neuladen hängt es weiter am Cursor. `P20` und `P21` waren nicht Teil des Auftrags und bleiben offen.

---

## 4. Sentinel-Fälle

In Welle 24 waren keine neuen Sentinel-Fälle beauftragt; es wurden keine Sentinel-Läufe durchgeführt. Die Befunde aus Welle 21 (Zweihand-Sentinel `-125`, symmetrisch für beide Hände, Quirk bei `-49` mit Menge-0-Cursor) wurden nicht erneut geprüft und bleiben unverändert.

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa01598c68`)

Grundlage ist ein privater Kit-Export nach Fetch. **Keine native Kit-Abnahme.**

1. **Boden-Pickup und Konvertierung (`src/lib/ishar/original-ground-runtime.ts`) — Lücke (`known` statisch):** `originalGroundSprites` (Z. 22), `dropOriginalGround` (Z. 40) und `receiveOriginalGround` (Z. 52) sind weiter auf `id ∈ [9, 10]` beschränkt; `pickOriginalGround` erbt diese Grenze. Die nativ belegten Umwandlungen `15 -> -58` ×1, `24 -> -18`, `30 -> -51` ×1 und `60 -> -10` fehlen.
2. **Hitboxen (`known` statisch):** `originalGroundPickupBounds` liefert nur für `id = 9` und `id = 10` eine Box (`y = -42`, Bodenbereich). Weder die bodennahe Lage von `15`, `24`, `30`, `60` noch die hoch im Sichtfeld gezeichneten Sprites von `81` und `110` sind abgebildet.
3. **Gold (`known` statisch):** `originalPortraitItemDestination` (`original-inventory-runtime.ts` Z. 13) und `playtest.tsx` (Z. 1000) prüfen `id === 10` statt des Betrags. Ein aus Welt-ID `60` konvertiertes `-10` würde dort nicht als Gold erkannt. Das entspricht dem Befund aus Welle 21.
4. **Positive Codes `81`/`110` (`known` statisch):** `transferableOriginalInventoryCode` umfasst `9`, `16`, `-89..-60`, `-29..-25` und Waffen `-116..-90`; positive Codes `81` und `110` sind nicht enthalten, `originalPortraitItemDestination` liefert für sie `null`. Da das Kit diese IDs gar nicht vom Boden aufnimmt, ist das nur ein Hinweis; ob es zum nativen Befund (keine Ablage) passt, ist `suspected`.
5. **Sichtbarkeit und Tiefe (`known` statisch):** `worldItemViewCandidate` (`save-world-items.ts` Z. 11) blendet `id > 110` aus, `110` bleibt sichtbar, passend zu `P19` (gerendert). `originalGroundSprites` setzt `pickable` nur bei `depth === 0`; die Tiefenregel passt zu `P26`, greift im Kit aber nur für `9`/`10`.

---

## 6. Offene Punkte

- `P18` und `P19`: Ursache für Cursor-Übernahme ohne Bodenlöschung und ohne Ablage ist `unknown`. Offen ist auch, ob diese Welt-IDs in ihrer regulären Umgebung anders reagieren.
- `P13`: Zwischenstand `Save 14..17` vor dem Porträt-Drop nicht direkt gemessen (`unknown`).
- `P11`: genaue Hitbox-Grenze nicht ausgemessen (`suspected`).
- `P20` und `P21` (Szenen-Proben laut N145) bleiben offen.
