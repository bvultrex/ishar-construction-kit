# Ishar 2 – Lokaler Codex-Testvertrag: `OBJET.IO`-Pickup-Konvertierung (`P1–P26`)

Stand: rein statischer Testvertrag (keine neue Forschung, kein Emulator-Lauf, keine Produktänderung). Alle Ausgangs- und Erwartungswerte sind vollständig synthetisch. Jeder Befund trägt eine explizite Evidenzstufe (`known` / `suspected` / `unknown` bzw. `pending` für ausstehende native Läufe).

**Quellen (SHA-256-Präfix ≤ 12 Zeichen / Commit):**

- **N105 (statisch):** `objet-pickup-conversion-contract.md` (`OBJET.IO` `51ec1fdf24be`, `SOURIS.IO` `78df7c73f880`)
- **N102 (Formatvorlage):** `code16-nonstack-swap-d1d2-contract.md` (`FRISE.IO` `27117c124caf`, `IO.IO` `0df1f34cf251`)
- **N127 (nativ, Hoth):** `objet-pickup-native.md` (lokal und auf `origin/grok/reports-2026-10-18` Commit `e157a42` byteidentisch; Läufe `SW-OBJ1`–`SW-OBJ8`)
- **Weitere Hoth-Nachweise:** `ground-drop-pickup-native.md` (`SW-GND5`–`SW-GND7`), `item-pickup-original-acceptance.md` (`HIPG`, `V1`–`V10`)
- **`objet-pickup-native-2.md`:** Weder lokal noch auf `origin/grok/reports-2026-10-18` (`e157a42`) vorhanden → alle dort erwarteten weiteren Konvertierungsbereiche sind als **`pending`** gekennzeichnet.
- **Kit-Stand (statischer Abgleich via `git show`):** `origin/workbench/playable-slice` Commit `d4fa015` (lokaler Clone-`HEAD` unverändert `bb42748`).

---

## 1. Betroffene Save- und Laufzeitfelder (`known`)

| Feld | MAIN | Save-Offset | Breite / Endianness | Persistenz |
|---|---|---|---|---|
| Bodentabelle Zeile (`row`) | `0x1c78` | `336 + id` | Byte (`0..199`) | persistent |
| Bodentabelle Spalte (`col`) | `0x1d40` | `536 + id` | Byte (`0..199`) | persistent |
| Bodentabelle Karte (`map`) | `0x1e08` | `736 + id` | Byte (`0..199`; `0` = nicht am Boden) | persistent |
| Bodentabelle Blickrichtung (`facing`) | `0x3857` | `8039 + id` | Byte (`0..199`) | persistent (bleibt bei Pickup **unverändert**) |
| Cursor-Code | `0x2d16` | – | Wort (signed16) | flüchtig |
| Cursor-Stapelmengen `T4bbc[0..19]` | `0x4bbc` | – | Byte (`j = Code + 59`) | flüchtig |
| Inventarslot `s` Figur `c` (`s = 0..14`) | `0x2d8e` | `1036 + 30*c + 2*s` | BE16 (signed16) | persistent (Rucksack `0..8`, Hand `9/10`) |
| Persistenter Stapelzähler Figur `c`, Code `-59..-49` | `0x4bd4` | `7629 + 20*c + (Code + 59)` | Byte | persistent (Cap `20` für `-49` nativ belegt) |
| Goldbeutel-Betrag (Tausender / Einer) | `0x4c94` / `0x4c96` | `14..15` / `16..17` | BE16 (signed16) | persistent (`35..60` schreibt `10` / `0`) |

### Write-Reihenfolge beim Aufheben (`known`, N105)

Für jede reguläre Welt-ID `id ∉ {151, 158}` mit leerem Cursor (`0x2d16 == 0`):

1. `Save[736 + id] = 0` (`map`)
2. `Save[336 + id] = 0` (`row`)
3. `Save[536 + id] = 0` (`col`)
4. **`Save[8039 + id]` bleibt unverändert** (Restwert `F`).
5. `MAIN 0x2d16 = id` (bzw. `SOURIS`-Sondercode für `152..160`).
6. `OBJET.IO` im Cursor-Modus (`dirb(0x0d) == 1`, `dirb(0x0e) == 0`):
   - falls Umwandlung: zuerst `MAIN 0x2d16 = Zielcode`,
   - danach, falls Stapelcode `-59..-49`: `T4bbc[Zielcode + 59] = Menge` (Zuweisung, keine Addition),
   - bei `35..60`: `Save[14..15] = 10`, dann `Save[16..17] = 0`.
7. **`Save[7629 + 20*c + j]` wird beim Pickup selbst nicht verändert**; der persistente Stapelzähler wird erst bei der anschließenden Ablage auf Porträt oder Hand geschrieben (`known`).

---

## 2. Synthetische Testfälle `P1–P26`

### Gemeinsame synthetische Ausgangsbasis (sofern im Testfall nicht anders angegeben)

- **Save-Basis:** gültiger 8359-Byte-Puffer (`Header 0x00, 0x02`), Party auf `map = 1` an synthetischer Zelle `(r, c)` mit Blickrichtung `facing = 2`, Frontzelle `(r + 1, c)`.
- **Bodenobjekt:** Welt-ID `id` liegt auf Frontzelle `(r + 1, c)` (`Save[336 + id] = r + 1`, `Save[536 + id] = c`, `Save[736 + id] = 1`), `Save[8039 + id] = F` (synthetischer Restwert, z. B. `F = 3`, ungleich `facing`).
- **Party:** Figuren `c0` und `c1` vorhanden und lebendig (`HP > 0`), Inventar `s0..s10 = 0`, alle persistenten Stapelzähler `Save[7629 + 20*c + j] = 0`, `Save[10..13] = (123, 456)`, `Save[14..17] = (0, 0)`.
- **Cursor:** leer (`0x2d16 = 0`, alle `T4bbc[0..19] = 0`).
- **Standard-Aktion:** (a) Pickup auf Frontzelle (`depth == 0`), danach — sofern eine Ablage angegeben ist — (b) Ablage auf Porträt `c0` (legt in `Inv[c0, s0]` ab) oder Hand `9` `c0` (`Inv[c0, s9]`).

### 2.1 Konvertierungs- und Basis-Fälle (`P1–P21`, abgeleitet aus N105 + Abgleich N127/Hoth)

| ID | Welt-ID & Ausgang | Aktion | Bodentabelle (`336/536/736+id`; `8039+id`) | Cursor nach Pickup | Hand / Inventar nach Ablage | Stapel `Save 7629+20c+(Code+59)` & Nebenwrites | Evidenz |
|---|---|---|---|---|---|---|---|
| `P1` | `id = 1`, Basis | Pickup → Porträt `c0` | `337/537/737 -> 0`; `8040` bleibt `F` | `{id: -59, q: 1}` (`T4bbc[0]=1`) | `Inv[c0, s0] = -59` | `Save[7629]: 0 -> 1` | **statisch (N105) / `pending`** |
| `P2` | `id = 7`, Basis | Pickup → Porträt `c0` | `343/543/743 -> 0`; `8046` bleibt `F` | `{id: -107}` (kein `T4bbc`) | `Inv[c0, s0] = -107` | 0 Stapel-Writes | **statisch (N105) / `pending`** |
| `P3` | `id = 9`, Basis | Pickup → Hand `9` `c0` (oder Porträt `c0`) | `345/545/745 -> 0`; `8048` bleibt `F` | `{id: 9}` (unverändert) | `Inv[c0, s9] = 9` (bzw. `s0 = 9`) | 0 Stapel-Writes | **nativ belegt** (Hoth `SW-GND5` + `item-pickup-original-acceptance.md`, `known`) |
| `P4` | `id = 10`, Basis + `Save 14..17 = (0, 50)` | Pickup → Porträt `c0` | `346/546/746 -> 0`; `8049` bleibt `F` | `{id: 10}` (unverändert) | kein Inventarslot-Write (Goldbeutel-Zweig) | 0 Stapel-Writes; Gold `c0` +50, `Save 14..17 -> (0, 0)` | **nativ belegt** (Hoth `item-pickup-original-acceptance.md` `HIPG`, `known`) |
| `P5` | `id = 11`, Basis | Pickup → Porträt `c0` | `347/547/747 -> 0`; `8050` bleibt `F` | `{id: -58, q: 1}` (`T4bbc[1]=1`) | `Inv[c0, s0] = -58` | `Save[7630]: 0 -> 1` | **statisch (N105) / `pending`** |
| `P6` | `id = 15`, Basis | Pickup → Porträt `c0` | `351/551/751 -> 0`; `8054` bleibt `F` | `{id: -58, q: 1}` (`T4bbc[1]=1`) | `Inv[c0, s0] = -58` | `Save[7630]: 0 -> 1` | **statisch (N105) / `pending`** |
| `P7` | `id = 16`, Basis | Pickup → Porträt `c0` | `352/552/752 -> 0`; `8055` bleibt `F` | `{id: 16}` (unverändert) | `Inv[c0, s0] = 16` | 0 Stapel-Writes; `Save 10..13` unverändert | **nativ belegt** (Hoth `ground-drop-pickup-native.md` `SW-GND7`, `known`) |
| `P8` | `id = 23`, Basis | Pickup → Porträt `c0` | `359/559/759 -> 0`; `8062` bleibt `F` | `{id: -108}` (kein `T4bbc`) | `Inv[c0, s0] = -108` | 0 Stapel-Writes | **statisch (N105) / `pending`** |
| `P9` | `id = 24`, Basis | Pickup → Porträt `c0` | `360/560/760 -> 0`; `8063` bleibt `F` | `{id: -18}` (kein `T4bbc`) | `Inv[c0, s0] = -18` | 0 Stapel-Writes | **statisch (N105) / `pending`** |
| `P10` | `id = 25`, Basis | Pickup → (Drop-Test abgelehnt) → Hand `9` `c0` | `361/561/761 -> 0`; `8064` bleibt `F` | `{id: -57, q: 1}` (`T4bbc[2]=1`) | `Inv[c0, s9] = -57` | `Save[7631]: 0 -> 1`; erneuter Boden-Drop liefert 0 Writes | **nativ belegt** (Hoth `ground-drop-pickup-native.md` `SW-GND6`, `known`) |
| `P11` | `id = 30`, Basis | Pickup → Porträt `c0` | `366/566/766 -> 0`; `8069` bleibt `F` | `{id: -51, q: 1}` (`T4bbc[8]=1`) | `Inv[c0, s0] = -51` | `Save[7637]: 0 -> 1` | **statisch (N105) / `pending`** |
| `P12` | `id = 35`, Basis | Pickup (Cursor-Zustand) | `371/571/771 -> 0`; `8074` bleibt `F` | `{id: -10}` (kein `T4bbc`) | Gold-Gutschrift bei Porträt-Drop (`-10`) | 0 Stapel-Writes; Pickup setzt `Save 14..15 = 10`, `Save 16..17 = 0` | **statisch (N105) / `pending`** |
| `P13` | `id = 60`, Basis | Pickup (Cursor-Zustand) | `396/596/796 -> 0`; `8099` bleibt `F` | `{id: -10}` (kein `T4bbc`) | wie `P12` | 0 Stapel-Writes; Pickup setzt `Save 14..15 = 10`, `Save 16..17 = 0` | **statisch (N105) / `pending`** |
| `P14` | `id = 61`, Basis | Pickup → Porträt `c0` | `397/597/797 -> 0`; `8100` bleibt `F` | `{id: -90}` (kein `T4bbc`) | `Inv[c0, s0] = -90` | **0 Stapel-Writes** | **nativ belegt (N127 `SW-OBJ6`, `known`)** |
| `P15` | `id = 68`, Basis | Pickup → Porträt `c0` | `404/604/804 -> 0`; `8107` bleibt `F` | `{id: -49, q: 16}` (`T4bbc[10]=16`) | `Inv[c0, s0] = -49` | `Save[7639]: 0 -> 16` | **nativ belegt (N127 `SW-OBJ1`, `known`)** |
| `P16` | `id = 75`, Basis | Pickup → Porträt `c0` | `411/611/811 -> 0`; `8114` bleibt `F` | `{id: -49, q: 17}` (`T4bbc[10]=17`) | `Inv[c0, s0] = -49` | `Save[7639]: 0 -> 17` | **nativ belegt (N127 `SW-OBJ7`, `known`)** |
| `P17` | `id = 80`, Basis | Pickup → Porträt `c0` | `416/616/816 -> 0`; `8119` bleibt `F` | `{id: -90}` (kein `T4bbc`) | `Inv[c0, s0] = -90` | **0 Stapel-Writes** | **nativ belegt (N127 `SW-OBJ8`, `known`)** |
| `P18` | `id = 81`, Basis | Pickup | `417/617/817 -> 0`; `8120` bleibt `F` | `{id: 81}` (unverändert) | – (kein Umwandlungszweig) | 0 Stapel-Writes | **statisch (N105) / `pending`** |
| `P19` | `id = 110`, Basis | Pickup | `446/646/846 -> 0`; `8149` bleibt `F` | `{id: 110}` (unverändert) | – (obere Sichtbarkeitsgrenze `110`) | 0 Stapel-Writes | **statisch (N105) / `pending`** |
| `P20` | `id = 160`, Basis (Sonder-ID) | Pickup (`SOURIS`-Umsetzung vor `OBJET`) | `496/696/896 -> 0`; `8199` bleibt `F` | `{id: 6}` (`SOURIS`, nicht `OBJET`) | – | 0 Stapel-Writes | **statisch (N105) / `pending`** |
| `P21` | `id = 152`, Basis (Sonder-ID) | Pickup (`SOURIS`-Umsetzung vor `OBJET`) | `488/688/888 -> 0`; `8191` bleibt `F` | `{id: -15}` (`SOURIS`, `OBJET` wandelt nicht weiter) | – | 0 Stapel-Writes | **statisch (N105) / `pending`** |

### 2.2 Randfälle, Hand-Swap, Stapel-Cap und Ablehnungen mit 0 Writes (`P22–P26`)

| ID | Ausgangszustand (synthetisch) | Aktion | Bodentabelle (`336/536/736+id`; `8039+id`) | Cursor nachher | Hand / Inventar nachher | Stapel `Save 7629+20c+(Code+59)` | Evidenz |
|---|---|---|---|---|---|---|---|
| `P22` **Ablehnung** | `id = 68` auf Frontzelle (`8107 = F`); Cursor **belegt** mit `{id: 9}` | Klick auf Boden-`68` | **0 Writes** (`404/604/804/8107` unverändert) | unverändert `{id: 9}` | **0 Writes** | **0 Writes** | **nativ belegt (N127 `SW-OBJ2`, `known`)** |
| `P23` **Hand-Swap** | `id = 68` auf Frontzelle (`8107 = F`); `c0` Hand `9` belegt mit `Code 9`, `s0 = 0`, `Save[7639] = 0` | Pickup `68` → Klick auf belegte Hand `9` `c0` | `404/604/804 -> 0`; `8107` bleibt `F` | wechselt von `{-49, q: 16}` auf **`{id: 9}`** | `Inv[c0, s9]: 9 -> -49` (Slot-Swap) | `Save[7639]: 0 -> 16` | **nativ belegt (N127 `SW-OBJ3`, `known`)** |
| `P24` **Cap-Teil-Transfer** | `id = 68` auf Frontzelle (`8107 = F`); `c0` hat `Inv[c0, s0] = -49`, `Save[7639] = 10` (Rest bis Cap `20` = `10`); `c1` leer | Pickup `68` → Porträt `c0` (optional Rest auf `c1`) | `404/604/804 -> 0`; `8107` bleibt `F` | behält Überlauf **`{id: -49, q: 6}`** (nach `c1`: leer) | kein zweiter `-49`-Slot in `c0` (nach `c1`: `Inv[c1, s0] = -49`) | `Save[7639]: 10 -> 20` (nach `c1`: `Save[7659]: 0 -> 6`) | **nativ belegt (N127 `SW-OBJ4`, `known`)** |
| `P25` **Cap voll → Ablehnung** | `id = 68` auf Frontzelle (`8107 = F`); `c0` hat `Inv[c0, s0] = -49`, `Save[7639] = 20` (am Cap `20`); `c1` leer | Pickup `68` → Porträt `c0` | `404/604/804 -> 0`; `8107` bleibt `F` (durch Pickup) | behält alle **`{id: -49, q: 16}`** | **0 Writes** in `c0` (kein zweiter `-49`-Slot) | **0 Writes** in `c0` (`Save[7639]` bleibt `20`; nach `c1`: `Save[7659] = 16`) | **nativ belegt (N127 `SW-OBJ5`, `known`)** |
| `P26` **Ablehnung Pickup** | `id = 68` nicht auf Frontzelle (`depth != 0` oder `Save[804] = 0`) bzw. Sonder-ID `151`/`158` (kein Cursor-Spawn) | Pickup-Aufruf | **0 Writes** (alle 4 Felder unverändert) | bleibt leer (`0`) | **0 Writes** | **0 Writes** | **statisch (N105) / `pending`** |

### 2.3 Deterministische `oprnd`-Referenz für `61..80`

Formel (N105, `OBJET.IO` `0x00652`–`0x00681`, `oprnd` mit Seed = Welt-ID):

- `rotated = ((seed << 10) | (seed >>> 6)) & 0xffff`
- `mixed = (rotated * 0x7ab7 - 0x077f) & 0xffff`
- `oprnd(bound, seed) = Math.floor((bound * mixed) / 65536)`
- Wenn `oprnd(2, id) == 0` → Ziel `-90` (kein `T4bbc`-Write); sonst Ziel `-49`, Menge `T4bbc[10] = oprnd(10, id) + 8`.

| Welt-IDs | Zielcode | Mengen (`id: Menge`) | Evidenz |
|---|---|---|---|
| `61`, `80` | `-90` | – | **nativ belegt (N127 `SW-OBJ6`, `SW-OBJ8`, `known`)** |
| `68`, `75` | `-49` | `68: 16`, `75: 17` | **nativ belegt (N127 `SW-OBJ1`, `SW-OBJ7`, `known`)** |
| `62..67`, `71..74`, `78`, `79` (12 IDs) | `-90` | – | **statisch aus Formel (N105, `suspected` bzgl. nativer Laufzeit) / `pending`** |
| `69`, `70`, `76`, `77` (4 IDs) | `-49` | `69: 15`, `70: 14`, `76: 15`, `77: 14` | **statisch aus Formel (N105, `suspected` bzgl. nativer Laufzeit) / `pending`** |

---

## 3. Kit-Lücke gegen `workbench/playable-slice` (`d4fa015`, `known`)

Statische Prüfung per `git show origin/workbench/playable-slice:...` gegen Commit **`d4fa015`** (lokaler `HEAD` bleibt `bb42748`, keine Produktänderung).

### 3.1 Exakte Stellen der `[9, 10]`-Beschränkung und fehlenden Konvertierung

| Datei (`d4fa015`) | Zeilen | Funktion / Stelle | Konkrete Beschränkung / Lücke |
|---|---|---|---|
| `src/lib/ishar/original-ground-runtime.ts` | Z. 8–13 (insb. Z. 10–12) | `originalGroundPickupBounds` | Liefert Hitbox nur für `sprite.id === 9` (Z. 10) und `sprite.id === 10` (Z. 11), sonst `null` (Z. 12). |
| `src/lib/ishar/original-ground-runtime.ts` | Z. 18–27 (insb. Z. 19, 22) | `originalGroundSprites` | Bricht bei `view.map !== 1` ab (Z. 19) und filtert hart `if (![9, 10].includes(item.id)) return [];` (Z. 22). Alle Welt-IDs außer `9` und `10` werden nicht erzeugt. |
| `src/lib/ishar/original-ground-runtime.ts` | Z. 28–34 (insb. Z. 29, 32–33) | `pickOriginalGround` | Prüft in Z. 29 gegen `originalGroundSprites` (erbt `[9, 10]` + `map === 1`). Nullt in Z. 32 korrekt `336/536/736 + id` unter Erhalt von `8039 + id`, führt aber **keine** `OBJET.IO`-Konvertierung (Zielcode, `T4bbc`-Menge, `Save 14/16`) aus und liefert kein konvertiertes Held-Objekt zurück. |
| `src/lib/ishar/original-ground-runtime.ts` | Z. 39–49 (insb. Z. 40) | `dropOriginalGround` | Filtert hart `![9, 10].includes(id)` und `view.map !== 1` (Z. 40). |
| `src/lib/ishar/original-ground-runtime.ts` | Z. 51–74 (insb. Z. 52) | `receiveOriginalGround` | Filtert hart `![9, 10].includes(id)` (Z. 52). |
| `src/routes/playtest.tsx` | Z. 1025–1038 (insb. Z. 1031–1032) | `originalGroundLayer` / `select` | Ruft `pickOriginalGround(originalSave, originalView, sprite.id)` auf (Z. 1031) und setzt danach direkt `setOriginalHeld({ id: sprite.id, before: originalSave })` (Z. 1032) — **ohne** `OBJET.IO`-Konvertierung und **ohne** `quantity` für Stapelcodes. |
| `src/routes/playtest.tsx` | Z. 1000 | Porträt-/Hand-Ablage | Sonderpfad nur für `originalHeld.id === 10` (`receiveOriginalGround`), sonst `placeOriginalInventoryItem` ohne vorgeschaltete Pickup-Konvertierung. |
| `src/routes/playtest.tsx` | Z. 1310 | Ablege-Button | Explizit eingeschränkt auf `[9, 10].includes(originalHeld.id)`. |

### 3.2 Abgrenzung zu bereits konformen Kit-Modulen (`d4fa015`, statisch `known`)

- `src/lib/ishar/save-world-items.ts` liest alle 200 Bodeneinträge (Sichtbarkeitsgrenze `id <= 110`) ohne unerwünschte Vorab-Konvertierung.
- `src/lib/ishar/original-stack-runtime.ts` (`receiveOriginalStackItem`) und `src/lib/ishar/original-hand-runtime.ts` (`placeOriginalInventorySlotItem`) decken laut N127 die nachgelagerten Pfade für `-49` (Cap `20`, Teil-Transfer, Ablehnung bei Cap, Hand-Swap mit Code `9`) und `-90` bereits ab; die Lücke liegt gezielt an der Öffnung und Konvertierung beim Boden-Pickup in `original-ground-runtime.ts` und `playtest.tsx`.

---

## 4. Abnahmegrenzen

### Nativ belegt (`12` von `26` Testfällen)
- **8 Fälle direkt aus N127 (`objet-pickup-native.md`, `e157a42`):** `P14` (`61 -> -90`), `P15` (`68 -> -49` ×16), `P16` (`75 -> -49` ×17), `P17` (`80 -> -90`), `P22` (Cursor belegt → 0 Writes), `P23` (Hand-Swap `9 ↔ -49` ×16), `P24` (Cap-Teil-Transfer `10 -> 20`, Rest `6`), `P25` (Cap `20` voll → 0 Writes in `c0`).
- **4 Fälle aus früheren Hoth-Berichten:** `P3` (`9`, `SW-GND5`), `P4` (`10`, `HIPG`), `P7` (`16`, `SW-GND7`), `P10` (`25 -> -57` ×1 + Drop-Ablehnung, `SW-GND6`).

### Nur statisch belegt (N105) / nativer Nachweis `pending` (`14` von `26` Testfällen)
- **`objet-pickup-native-2.md` fehlt** (weder lokal noch auf `e157a42`). Damit bleiben nativ offen (`pending`):
  - Stapel-Konvertierungen `P1` (`1 -> -59`), `P5`/`P6` (`11..15 -> -58`), `P11` (`30..34 -> -51`).
  - Nicht-Stapel-Konvertierungen `P2` (`7 -> -107`), `P8` (`23 -> -108`), `P9` (`24 -> -18`).
  - Goldbeutel-Bereich `P12`/`P13` (`35..60 -> -10` + `Save 14 = 10`, `Save 16 = 0`).
  - Unveränderte hohe IDs `P18`/`P19` (`81..110`) sowie `SOURIS`-Sonder-IDs `P20`/`P21` (`152..160`) und Ablehnungs-Sonderpfade `P26` (`151`/`158` bzw. `depth != 0`).
  - Die übrigen 16 nicht nativ geprüften IDs im Bereich `61..80` (`62..67`, `69..74`, `76..79`), deren Zuordnung auf der statischen `oprnd`-Formel aus N105 beruht.
- **Weitere Abnahmegrenzen:**
  - Alle nativen Läufe in N127 sind Patch-Läufe auf `map == 1` (Frontzelle).
  - Der Hand-Swap in `P23` (`SW-OBJ3`) wurde nativ nur gegen einhändige Nicht-Stapel-Belegung (`Code 9`) geprüft; belegte Hand mit Zweihandwaffe (`-125`), anderem Stapel oder Alchemie-Flasche (`16`) ist nicht durch N127 abgedeckt.
  - Der Kit-Abgleich gegen `d4fa015` ist rein statisch via `git show`; es erfolgte keine lokale Unit-Test-Ausführung und keine Browser-Abnahme des Kits.
