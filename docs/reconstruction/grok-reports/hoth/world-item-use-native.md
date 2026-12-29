# Ishar 2 – Welt-Item-Interaktionen (SOURIS.IO) nativ (Welle 18)

## Methode & Integrität
- **Originaldateien**: Alle 311 Originaldateien wurden vor Beginn und nach Abschluss per SHA-256 geprüft und sind byte-identisch (`311/311`).
- **Save-Protokoll**: Für jeden Prüfpunkt wurde ein isolierter synthetischer Eingangs-Spielstand (`WIU…`, dokumentiert im privaten Patch-Protokoll) nativ im Originalspiel geladen, die zu prüfende Welt-Item-Interaktion per Klick ausgelöst, nativ neu gespeichert (`N`), dieser Spielstand erneut geladen und ohne weitere Aktion erneut gespeichert (`R`).
- **Reload-Stabilität**: Bei allen 13 abgeschlossenen Läufen gilt für den Übergang `N -> R`: **0 Fachwrites** (ausschließlich reguläre Spieluhr-Fortschreibung auf Save-Offsets `45, 48, 49` bzw. `48, 49`).
- **Kit-Abgleich**: Ausschließlich **statischer Code-Abgleich** gegen Kit-Commit `6e4ee7c` (Branch `workbench/playable-slice`, privater Export ohne Änderung am Shared-Checkout). **Keine native Kit-Abnahme.** Code-16-Altbefunde (D1) gegen ältere Kit-Stände wurden nicht erneut geprüft.

---

## Übersicht der nativen Läufe (13/13 abgeschlossen)

| Lauf | Fall (SOURIS.IO / Ziel) | Eingang (SHA-256, 12) | N (SHA-256, 12) | R (SHA-256, 12) | Kern-Fachwrites `In -> N` (ohne Uhr/Actor-Pool) | `N -> R` Fachwrites | Status |
|---|---|---|---|---|---|---|---|
| `WIU1B` | Nische-Drop: Code `17` auf Zelle `A == 78`, `B == -34` (`map == 5`, `L_00958..L_009a0`) | `cd1242a3396e` | `6b4cefc9004e` | `b3b265674be0` | `WorldRow/Col/Map[17]` auf Partyzelle (Delta `0/0`), `Save[8056] (WorldFac[17]): 0 -> 1`, `Inv[c0,h9]: 17 -> 0`, **`Save[7455] (0x4ad8[24]): 0 -> 1`** | `0` | **`known`** |
| `WIU1BP` | Nische-Pickup: Code `17` aus Nische `A == 78`, `B == -34` (`L_005e9..L_0060c`) | `6b4cefc9004e` | `729ad2211154` | `45d3c59351f0` | `WorldRow/Col/Map[17] -> 0` (`WorldFac[17]` bleibt `1`), `Inv[c0,bp0]: 0 -> 17`, **`Save[7455] (0x4ad8[24]): 1 -> 0`** | `0` | **`known`** |
| `WIU2` | Negativkontrolle Nische-Drop: Code `9` auf gleicher Nischenzelle | `4a981927611a` | `c9a046534107` | `a53992c2cf19` | `WorldRow/Col/Map[9]` auf Partyzelle, `Save[8048] (WorldFac[9]): 0 -> 1`, `Inv[c0,h9]: 9 -> 0`; **`Save[7455]` bleibt `0`** | `0` | **`known`** |
| `WIU3` | Zell-Trigger `B == 71`, `facing == 4`, Item `-19` (`L_00b83`), ohne `ANIMALS.IO`-Szene | `759688ee609e` | `bffd4c34cb84` | `5d6ce8e4e23a` | **`Inv[c0,h9]: -19 -> 0`** (verbraucht), `Save[8102] (WorldFac[63]): 0 -> 4`; `Save[7442]` bleibt `0` | `0` | **`known`** |
| `WIU3B` | Zell-Trigger `B == 71`, `facing == 4`, Item `-19`, mit aktiver Szene `35` (`ANIMALS.IO`) | `64b24d55c674` | `1eee1abec7e9` | `b0dab4cf6b73` | **`Inv[c0,h9]: -19 -> 0`**, `Save[8102]: 0 -> 4`, **`Save[7442] (0x4ad8[11]): 0 -> 1`**, **`Save[7392] (0x4aa4[11]): 0 -> 1`**, `Save[1492/1500]: 0 -> 1` | `0` | **`known`** |
| `WIU4` | Negativkontrolle `B == 71`: falsche Blickrichtung `facing == 2`, Item `-19` | `e0734fa15b13` | `45d930fdb029` | `e8e55ad4265b` | Kein Verbrauch; Rücklage `Inv[c0,h9]: -19 -> 0`, `Inv[c0,h10]: 0 -> -19`; `Save[8102]` und `Save[7442]` unverändert | `0` | **`known`** |
| `WIU5` | Zell-Trigger `B == 89`, `facing == 3`, Item `-20` (`L_00bc5`) | `61abeec99a9d` | `87996963215e` | `ced509c36551` | **`Inv[c0,h9]: -20 -> 0`** (verbraucht, `h10` bleibt `0`) | `0` | **`known`** (Verbrauch) |
| `WIU6` | Adler-Trigger: Item `-14`, `scene == 9`, `0x4fc2 == -1` (`AIGLE.IO`) | `8874c6402b83` | `ef2aac809804` | `781b0266b2e9` | **`Save[36..37] (0x4fc2): -1 -> 1`**, **`Inv[c0,h9]: -14 -> 0`** (verbraucht) | `0` | **`known`** |
| `WIU7` | Negativkontrolle Adler-Trigger: Item `-14`, `scene == 9`, `0x4fc2 == 0` | `b8759077935b` | `b1b0024bf203` | `954c237ff26b` | Kein Verbrauch; Rücklage `Inv[c0,h9]: -14 -> 0`, `Inv[c0,h10]: 0 -> -14`; `Save[36..37]` bleibt `0` | `0` | **`known`** |
| `WIU8D` | Actor Typ `30` (`DRUIDE2`) + Item `-18` (`L_00b06`, `0x35ce == facing`) | `a48bf7df3e40` | `017d31e8a913` | `f9ef5ae8ffd2` | **`Save[77] (0x50a8): 0 -> 1`**, **`Inv[c0,h9]: -18 -> 0`** (verbraucht), `Save[7577]: 0 -> 74` | `0` | **`known`** |
| `WIU9D` | Actor Typ `30` (`DRUIDE2`) + Schild `-27` (`L_00b06`, `0x35ce == facing`) | `accf47b9a5ec` | `713c3bc52ebc` | `6ffad8724dab` | **`Save[77] (0x50a8): 0 -> 2`**, **`Inv[c0,h9]: -27 -> 0`** (verbraucht), `Save[1336] (Armour[c0]): Hand-Entnahme-Delta`, `Save[7577]: 0 -> 74` | `0` | **`known`** |
| `WIU10D` | **Quirk-Beweis**: Actor Typ `30` (`DRUIDE2`) + Fremd-Item `-89` (`< -9`, `L_00b4f..L_00b74`) | `d56dfaaafb0c` | `7ad4aeb79a85` | `48db545791e2` | **`Save[77] (0x50a8)` bleibt `0`** (kein Signal), **dennoch `Inv[c0,h9]: -89 -> 0`** (`h10` bleibt `0` – Item still zerstört), `Save[1336] (Armour[c0]): Hand-Entnahme-Delta`, `Save[7577]: 0 -> 74` | `0` | **`known`** |
| `WIU11D` | Actor Typ `41` (`ENT2`) + Alchemie-Flasche `16` (`0x4fa6 = 2100`, `0x4fa8 = 1000`, `L_007c6..L_00810`) | `e028c052c026` | `21d269df9515` | `9f3765e0d848` | **`Save[10..11] (0x4fa6): 2100 -> 0`**, **`Save[12..13] (0x4fa8): 1000 -> 0`**, **`Save[79] (0x50aa): 0 -> 1`**, `Inv[c0,h9]: 16 -> 0`, **`Inv[c0,h10]: 0 -> 16`** (Flasche bleibt erhalten), `Save[7577]: 0 -> 75` | `0` | **`known`** |

---

## Detailbefunde der nativen Original-Prüfungen

### 1. Nischen-Interaktion (`WIU1B`, `WIU1BP`, `WIU2`)
- **Ablegen (`WIU1B`)**: Auf einer Nischenzelle (`A == 78`, `B == -34`, `map == 5`) legt `SOURIS.IO L_00958..L_009a0` Objekt `17` auf der aktuellen Partyzelle selbst (Delta `0/0`) ab, schreibt `WorldFac[17] = facing` und setzt den Nischenschalter `MAIN 0x4ad8[|B|-10]` = `Save[7455]` (Index `24`) auf `1`.
- **Entnehmen (`WIU1BP`)**: Das Aufheben von Objekt `17` aus derselben Nische (`SOURIS.IO L_005e9..L_0060c`) löscht die drei Weltkoordinaten-Felder (`WorldRow/Col/Map[17] -> 0`, während `WorldFac[17]` gemäß 3-Feld-Löschung `L_004a6..L_004ba` auf `1` stehen bleibt), überträgt Code `17` in `c0 bp0` und setzt `Save[7455]` (`0x4ad8[24]`) zurück auf `0`.
- **Negativkontrolle (`WIU2`)**: Code `9` (außerhalb `17..22`) auf derselben Nischenzelle wird regulär auf der Partyzelle abgelegt, verändert `Save[7455]` jedoch nicht (`0`).

### 2. Zell-Trigger `B == 71` und `B == 89` (`WIU3`, `WIU3B`, `WIU4`, `WIU5`)
- **`B == 71` mit Item `-19` (`WIU3`, `WIU3B`, `WIU4`)**: Bei passender Blickrichtung `facing == 4` verbraucht `SOURIS.IO L_00b83` Item `-19` aus der Hand und schreibt `Save[8102] (WorldFac[63]) = 4`. Ist zusätzlich Szene `35` (`ANIMALS.IO`) aktiv (`WIU3B`), schaltet `ANIMALS.IO` daraufhin `Save[7442] (0x4ad8[11])` und `Save[7392] (0x4aa4[11], Tür 11)` auf `1` (zuzüglich Szenen-Flags `Save[1492/1500]: 0 -> 1`). Bei abweichender Blickrichtung `facing == 2` (`WIU4`) wird Item `-19` nicht verbraucht und bleibt am Cursor.
- **`B == 89` mit Item `-20` (`WIU5`)**: Bei `facing == 3` verbraucht `SOURIS.IO L_00bc5` Item `-20` vollständig am Cursor (`Inv[c0,h9]: -20 -> 0`, `h10` bleibt `0`).

### 3. Adler-Trigger (`WIU6`, `WIU7`)
- Bei `scene == 9` und `MAIN 0x4fc2 == -1` (`WIU6`) löst Item `-14` `AIGLE.IO` aus: `Save[36..37] (0x4fc2)` wechselt von `-1` auf `1` und Item `-14` wird verbraucht.
- Bei `MAIN 0x4fc2 == 0` (`WIU7`) wird der Zweig nicht betreten: Item `-14` bleibt am Cursor und `Save[36..37]` bleibt `0`.

### 4. Actor-Interaktionen `DRUIDE2` (Typ `30`) und `ENT2` (Typ `41`) (`WIU8D`–`WIU11D`)
- **Sichtbarkeits-/Treffer-Vorbedingung (`EAFF.IO`)**: Auf Karten `map != 1` ist ein auf der Partyzelle stehender Actor auf Distanz `0` erst dann direkt klickbar, wenn seine gespeicherte Blickrichtung (`MAIN 0x35ce`) der aktuellen Party-Blickrichtung entspricht. Dies ist durch alle vier Läufe `WIU8D`–`WIU11D` nativ belegt.
- **`DRUIDE2` + `-18` (`WIU8D`)**: Setzt `Save[77] (MAIN 0x50a8) = 1` und verbraucht `-18`.
- **`DRUIDE2` + Schild `-27` (`WIU9D`)**: Setzt `Save[77] (MAIN 0x50a8) = 2`, verbraucht `-27` und bucht beim Ablegen aus Hand `h9` das Rüstungsdelta (`Save[1336]`).
- **`DRUIDE2` Quirk mit Fremd-Item `-89` (`WIU10D`)**: Nativ bestätigt. Für jedes Item `< -9` außerhalb `-18` / `-27` bleibt `Save[77] (MAIN 0x50a8)` zwar auf `0` (kein Signal an `DRUIDE2`), der gemeinsame Epilog `SOURIS.IO L_00b4f..L_00b74` löscht jedoch dennoch den Cursor-Gegenstand (`Inv[c0,h9]: -89 -> 0`, `h10` bleibt `0`). Das Fremd-Item wird still zerstört.
- **`ENT2` + Alchemie-Flasche `16` (`WIU11D`)**: Mit `Save[10..11] (0x4fa6) = 2100` und `Save[12..13] (0x4fa8) = 1000` leert `SOURIS.IO L_007c6..L_00810` beide Mixtur-Wörter auf `0`, setzt `Save[79] (MAIN 0x50aa) = 1` (Actor-Typ-41-Folgeflag) und **behält die leere Flasche `16` auf dem Cursor** (sauber zurückgelegt in `c0 h10`).

---

## Abgrenzung nativ `unknown`
- **Tür-Form-Benutzung `mat 66..69`** (`SOURIS.IO L_00a5d / L_00a9d / L_00af8`: `-17` auf Form `66` -> Tür `8`, `-21` auf Form `67` -> Tür `29`, `-22` auf Form `68` mit `0x50ab == 1` -> Tür `30`, sowie Form `69`): Ohne aktive Tür-Form-Instanz nicht isoliert per Save-Patch ansteuerbar -> nativ **`unknown`** (nur statisch aus dem Decompile bekannt).
- **Innenraum-Zweig `MAIN 0x4aa0 == 1`**: Nicht isoliert per Save-Patch geprüft -> nativ **`unknown`**.
- **`ANIMALS.IO`-Folgeaktion zu `B == 89` (`WIU5`)**: Der reine `SOURIS.IO`-Verbrauch von Item `-20` ist nativ `known`; der anschließende Folge-Spawn in `ANIMALS.IO` bleibt ohne dort aktivierte Szene nativ **`unknown`**.

---

## Statischer Abgleich gegen Kit-Stand `6e4ee7c` (keine native Kit-Abnahme)

| Prüfbereich (Original nativ `known`) | Befund im Kit-Code (`6e4ee7c`) | Einschätzung |
|---|---|---|
| Nische-Drop / -Pickup (`17..22` auf `A == 78/79`, `B == -11..-59` -> `0x4ad8[|B|-10]`) | `src/lib/ishar/door-mechanics.ts` implementiert `nicheSwitch` und `nicheObject` exakt für `A 78/79`, `B -11..-59` und Objektcodes `17..22`. `src/lib/ishar/original-ground-runtime.ts` ist jedoch auf `map === 1` und Codes `9, 10` begrenzt. | Logik-Regel im Datenmodell vorhanden und deckungsgleich; in der Original-Ground-Runtime für `map == 5` / Codes `17..22` noch nicht angebunden. |
| Tür-Formen `66..68` (nativ `unknown`) | `useOnDoorForm` in `src/lib/ishar/door-mechanics.ts` vorhanden (`-17/66 -> 8`, `-21/67 -> 29`, `-22/68 + 0x50ab -> 30`). | Statisch aus Decompile übernommen; nativ noch nicht gegengeprüft. |
| Zell-Trigger `B == 71` (`-19`, `ANIMALS.IO` -> `0x4ad8[11]` / Tür `11`) & `B == 89` (`-20`) | Im Kit `6e4ee7c` nicht vorhanden. | Lücke (noch nicht portiert). |
| Adler-Trigger (`-14`, `scene == 9`, `0x4fc2: -1 -> 1`, `AIGLE.IO`) | Im Kit `6e4ee7c` nicht vorhanden. | Lücke (noch nicht portiert). |
| `DRUIDE2` Typ `30` (`-18 -> 0x50a8=1`, `-27 -> 0x50a8=2`, Quirk Fremd-Item `< -9` zerstört Cursor-Item) | Im Kit `6e4ee7c` nicht vorhanden (`original-actor-signal.ts` deckt nur `EATT.IO 0x00188..0x00552` ab, nicht `SOURIS.IO L_00b06`). | Lücke (noch nicht portiert; beim Portieren Quirk `L_00b4f..L_00b74` beachten). |
| `ENT2` Typ `41` (Code `16` mit `0x4fa6=2100`, `0x4fa8=1000` -> `0/0`, `0x50aa=1`, Flasche bleibt auf Cursor) | Im Kit `6e4ee7c` nicht vorhanden (Code `16` ist in Inventar-/Alchemie-Modulen berücksichtigt, aber ohne `SOURIS.IO L_007c6` / `ENT2`). | Lücke (noch nicht portiert). |
