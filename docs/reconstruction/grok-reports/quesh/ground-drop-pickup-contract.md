# Ishar 2 – Statischer Vertrag: Boden-Ablegen & -Aufheben (`SOURIS.IO` / `OBJET.IO` / `AFFOBJ.IO` gegen Kit `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `SOURIS.IO` (`78df7c73f880`), `OBJET.IO` (`51ec1fdf24be`), `AFFOBJ.IO` (`40b882fbadff`), `FRISE.IO` (`27117c124caf`), `IO.IO` (`0df1f34cf251`) und `MAIN.IO` (`bfab5e917593`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Alle Beispiel-, Koordinaten-, ID- und Zustandswerte sind rein synthetisch. Keine Original-SAV-Werte, keine Originaltexte, keine Originalnamen.

---

## 1. Persistente Boden-Item-Tabelle (`known`)

Verifiziert über `MAIN.IO` (`0x0006e`–`0x00078`, `0x002b9`) und `IO.IO` (`0x00b83`–`0x00b91`, `0x00ddd` Schreiben; `0x00eda`–`0x00ee8`, `0x01134` Lesen):

| `MAIN`-RAM | Save-Offset | Länge | Stride / Typ | Bedeutung |
|---|---:|---:|---|---|
| `0x2aba` | **`336 + id`** | `200 B` (`0x00c8`) | `1 B`, `uint8` | Welt-Zeile (`row`) von Welt-Item `id` |
| `0x2b84` | **`536 + id`** | `200 B` (`0x00c8`) | `1 B`, `uint8` | Welt-Spalte (`col`) von Welt-Item `id` |
| `0x2c4e` | **`736 + id`** | `200 B` (`0x00c8`) | `1 B`, `uint8` | Karten-ID (`map` / `MAIN 0x2d18`); **`0` = nicht am Boden** |
| `0x50c8` | **`8039 + id`** | `200 B` (`0x00c8`) | `1 B`, `uint8` | Blickrichtung (`facing` / `MAIN 0x2ab6`, `1..4`; Filter auf `map != 1`) |

- **Indexbereich & Kapazität (`known`):** Die Save-Blöcke umfassen `200` Einträge (`id ∈ 0..199`), direkt indiziert über die positive Objekt-ID `id`. Es gibt **keine** Freiliste und **keine** Kompaktierung. `AFFOBJ.IO` (`0x00078`–`0x00284`) scannt für die 3D-Bodenanzeige ausschließlich **`id = 0..110`** (`oinfeg(110)`).
- **Überschreib-/Zellenverhalten (`known`):** Mehrere verschiedene positive IDs können auf derselben Zelle `(row, col)` liegen; das Ablegen einer ID `id` überschreibt im Original unmittelbar die 4 Bytes an Index `id` ohne vorherige Belegungsprüfung.

---

## 2. Ablegen auf den 3D-Boden: Cursor → Welt (`SOURIS.IO`, `known`)

### 2.1 Einstieg & Code-Bereiche (`0x00409`–`0x00c3e`, `known`)
- **Viewport-Gate (`0x00409`, `0x0041c`):** Linksklick (`MAIN 0x007a == 1`), `x < 256 && y > 72 && MAIN[0x2ab7] == 0` (Charakterblatt geschlossen) `&& MAIN[0x4fcf] == 0`.
- **Positiver Welt-ID-Zweig (`0x007b0`):** **`MAIN[0x2d16] > 0 && MAIN[0x4aa0] == 0`**.
  - **Stapel-Items (`-59..-49`) & alle anderen negativen Codes (`<= 0`, z. B. Waffen `-116..-90`, Rüstungen `-89..-60`, Schilde `-29..-25`):** werden bei `0x007b0` **vollständig vom Boden-Drop ausgeschlossen**!
  - Sie laufen stattdessen in `L_00a1f` (`0x2d16 < -9 && 0x4aa0 == 0`), der **keinerlei Boden-Drop** enthält, sondern nur feste Quest-/NPC-Interaktionen (`cmatent ∈ {66,67,68}` mit `-17/-21/-22`; Entität `T3d2e == 30` mit `-18/-27/-28/-29`; bestimmte Zellen mit `-19/-20`; `scene == 9` mit `-14`). Für Stapel `-59..-49` und alle übrigen negativen Codes außerhalb dieser festen Trigger gilt: **exakt 0 Save-Writes**, Cursor bleibt unverändert.

### 2.2 Sonderpfade & Ablehnungen im positiven Zweig (`0x007c6`–`0x009ce`, `known`)
1. **Code `16` (Alchemie-Flasche) auf 3D-Entität (`0x007c6`–`0x00868`):**
   - Trifft `ctstform(1, 0) -> ent != -1` und `cmatent == 1`:
     - `T3d2e == 41` (`L_00810`) mit `(Save 10, Save 12) == (2100, 1000)` ODER `T3d2e == 25` (`L_0083f`) mit `(11, 10)`: setzt `Save 10 = 0`, `Save 12 = 0`, sendet Signal `34` an `ent`.
     - **In jedem Entitäts-Trefferfall (`L_00868 → L_00a1b`):** kein Boden-Drop, `{id: 16}` bleibt am Cursor (bei unpassendem Typ/Rezept: **0 Save-Writes**).
   - Ohne Entitäts-Treffer fällt Code `16` regulär weiter zu `L_0086c` → `L_008cf` (normaler Boden-Drop; **`Save 10..13` bleiben unverändert!**).
2. **Podest/Sonderfläche `cmatent == 69` (`0x0086c`–`0x008cb`):**
   - Nur für `1 < id < 7` (`2..6`): trägt `id` in ersten freien Slot von `0x50ae[0..4]` ein und springt zu `L_009c2` (Drop auf aktuelle Zelle). Für alle anderen positiven IDs auf `cmatent == 69`: Abbruch (`0x008cb → L_00a1b`, **0 Save-Writes**).
3. **Boden-/Objekt-Kollisions-Gate (`0x008cf`–`0x008df`):**
   - `ctstform(512, 0) -> dirw(0x26)` muss **`== -1`** sein (kein bereits unter dem Mauszeiger liegendes Boden-Objekt / Form `512`). Bei `!= -1` → Abbruch (`L_00a1b`, **0 Save-Writes**, Cursor bleibt).
4. **Zielzelle (`0x008e3`–`0x009ce`):**
   - **`map == 1` (`MAIN 0x2d18 == 1`, `0x008e3`–`0x00954`):** Frontzelle nach Blickrichtung `MAIN 0x2ab6`:
     - `1 → (row, col - 1)`, `2 → (row + 1, col)`, `3 → (row, col + 1)`, `4 → (row - 1, col)`.
   - **`map != 1` (`0x00958`–`0x009c2`):** aktuelle Zelle `(row, col)` (bei `id ∈ 17..22` auf Sonderfeldern `78`/`79` zusätzlich Flag `1` in `0x4ad8`).

### 2.3 Exakte Save-Write-Reihenfolge beim Ablegen (`0x009ce`–`0x00a1a`, `known`)
1. `Save[736 + id] = map` (`MAIN 0x2c4e`, `0x009ce`)
2. `Save[336 + id] = targetRow` (`MAIN 0x2aba`, `0x009da`)
3. `Save[536 + id] = targetCol` (`MAIN 0x2b84`, `0x009e5`)
4. `Save[8039 + id] = facing` (`MAIN 0x50c8`, `0x009f0`)
5. Danach transient: `ckill 0x2fc0`, Wakeup `AFFOBJ.IO` (`0x000b`), `MAIN[0x2d16] = 0`, `cmouson`.

---

## 3. Aufheben vom 3D-Boden: Welt → Cursor (`SOURIS.IO` / `AFFOBJ.IO` / `OBJET.IO`, `known`)

### 3.1 Einstiegs- & Sichtbarkeits-Gates (`known`)
- **Cursor-Gate (`SOURIS.IO 0x00445`):** `MAIN[0x2d16] == 0` (Cursor leer) **UND** `MAIN[0x49d3] == 0` **UND** `MAIN[0x4b34] == 0` (innerhalb Viewport `x < 256 && y > 72 && 0x2ab7 == 0 && 0x4fcf == 0`). Bei belegtem Cursor wird nicht aufgehoben, sondern der Drop-Zweig (`L_00781` / `L_007b0`) durchlaufen.
- **Kein Party-`HP > 0`-Gate beim Aufheben (`known`):** `SOURIS.IO` prüft kein `HP > 0` der Gruppe; dieses Gate greift erst beim anschließenden Porträt-Drop in `FRISE.IO` (`0x007c9` / `0x0034d`).
- **Distanz-, Blickrichtungs- & Hitbox-Gate (`AFFOBJ.IO` + `OBJET.IO` + `SOURIS.IO 0x00464`–`0x00494`):**
  - `AFFOBJ.IO` projiziert Einträge `id ∈ 0..110` mit `T2c4e[id] == map`, relativem Abstand `0 <= distance < 7`, `|lateral| <= distance` und (nur für `map != 1`, `0x00287`) `T50c8[id] == facing`.
  - `OBJET.IO` setzt eine klickbare Form (`cforme`, Formmaske `512`) ausschließlich für die nächste Tiefe (`odirb(0x0e) == 0`, entsprechend `distance == 1`).
  - `SOURIS.IO` prüft `ctstform(512, 0)` (bei `0x4aa0 == 0`) bzw. `cftstmov(128, 0, 122, 512, 0)` (bei `0x4aa0 != 0`). Kein Treffer (`-1`) → keine Boden-Aufnahme (**0 Save-Writes**).

### 3.2 Exakte Save-Write-Reihenfolge beim Aufheben (`SOURIS.IO 0x00498`–`0x004ba`, `known`)
`id = cmatent & 511` (`0x00498`–`0x0049b`):
1. `Save[736 + id] = 0` (`MAIN 0x2c4e`, `0x004a6`)
2. `Save[336 + id] = 0` (`MAIN 0x2aba`, `0x004b0`)
3. `Save[536 + id] = 0` (`MAIN 0x2b84`, `0x004ba`)

- **`Save[8039 + id]` (`T50c8`, `facing`) wird beim Aufheben NICHT genullt (`known`)!** Es verbleibt als Restwert; da `Save[736 + id] == 0` ist, ignoriert `AFFOBJ.IO` den Eintrag (und über Save/Reload via `IO.IO` bleibt der Eintrag dauerhaft entfernt). Keine Kompaktierung.

### 3.3 Cursor-Erzeugung, Stapel-Konvertierung & Code `16` (`SOURIS 0x004c4`–`0x0066a`, `OBJET.IO`, `known`)
- Für reguläre Boden-Objekte (`id ∉ 151..160`): `L_00576` liest `id = ohimb(ent, 0x0c)`, zerstört die Boden-Entität (`ckill`), spawnt bei `L_0062e` eine Cursor-Entität (`OBJET.IO`, `odirb(0x0d) = 1`), setzt `MAIN[0x2fc0]` und `MAIN[0x2d16] = id`. *(Bei `id ∈ 2..6` wird zudem ein passender Eintrag in `0x50ae[0..4]` genullt; bei `17..22` auf Sonderfeldern `78`/`79` wird das Flag in `0x4ad8` genullt.)*
- **Automatische Konvertierung positiver Welt-IDs beim Aufheben (`OBJET.IO`, `odirb(0x0d) == 1`, `known`):**
  - `11..15` (`L_00409`): setzt `0x2d16 = -58`, transient `T4bbc[1] = 1`.
  - `24` (`L_00457`): setzt `0x2d16 = -18`.
  - `25..29` (`L_0048d`): setzt `0x2d16 = -57`, transient `T4bbc[2] = 1`.
  - `30..34` (`L_004db`): setzt `0x2d16 = -51`, transient `T4bbc[8] = 1`.
  - `61..80` (`L_0060c`): zufällig (`oprnd(2)`) entweder `0x2d16 = -90` ODER `0x2d16 = -49` mit `T4bbc[10] = oprnd(10) + 8` (`8..17`).
  - Weitere Einzelkonvertierungen: `-59` mit `T4bbc[0] = 1` (`0x00a02`), Gold `-10` mit `Save 14 = 10, Save 16 = 0` (`0x00822`), sowie `-108`/`-107` (`0x007c1`/`0x007cf`).
  - **Folge (`known`):** Nach einer Konvertierung in einen negativen Code (inkl. Stapel `-59..-49`) kann das Item wegen `0x007b0` (`0x2d16 > 0`) **nicht mehr** auf den Boden zurückgelegt werden.
- **Code `16` (`OBJET.IO L_00529`, `known`):** bleibt `0x2d16 = 16`. `Save 10..13` (`0x4c38`/`0x4c3a`) bleiben über den gesamten Zyklus **Boden-Drop → Save → Reload → Pickup** unverändert erhalten.

---

## 4. Abgleich gegen Kit-Commit `f2a77b9` (`known`)

Geprüft im Read-Only-Klon gegen `f2a77b9`:

| Datei (`f2a77b9`) | Vergleich gegen Original (`SOURIS` / `AFFOBJ` / `OBJET` / `IO`) | Status |
|---|---|---|
| `src/lib/ishar/ishar2-save-layout.ts` & `save-world-items.ts` | Alle 4 Tabellen (`336, 536, 736, 8039`, je 200 B), Scan-Grenze `id <= 110`, `map`-Prüfung und `facing`-Filter für `map !== 1` stimmen exakt. | **passt** |
| `src/lib/ishar/original-ground-runtime.ts` (`pickOriginalGround`, Z. 29–35) | Nullt exakt `336+id, 536+id, 736+id` und lässt `8039+id` unverändert (entspricht `SOURIS 0x004a6`–`0x004ba`). **Lücke:** auf `[9, 10]` beschränkt (`originalGroundSprites` / `originalGroundPickupBounds` kennen Code `16` und weitere IDs `1..110` nicht; `OBJET.IO`-Konvertierungen fehlen). | **Lücke (Whitelist `[9, 10]`)** |
| `src/lib/ishar/original-ground-runtime.ts` (`dropOriginalGround`, Z. 39–48) | Schreibt alle 4 Felder (`336+id, 536+id, 736+id, 8039+id`) auf die Frontzelle für `map == 1` und lehnt negative Codes ab. **Abweichungen/Lücken:** (1) auf `[9, 10]` beschränkt → **Code `16` fehlt**; (2) lehnt `map !== 1` ab (im Original: Ablage auf aktueller Zelle `(row, col)` mit `Save 8039+id = facing`); (3) `SOURIS`-Entitäten-Sonderpfad für Code `16` (`(2100, 1000)` / `(11, 10)`) fehlt; (4) strenger Fail-Closed-Guard bei bereits gesetztem Welt-Eintrag (`336/536/736 != 0`) statt blindem Überschreiben (sinnvoller Duplikatschutz). | **Abweichung / Lücke** |
| `src/lib/ishar/original-inventory-runtime.ts` & `src/routes/playtest.tsx` | `transferableOriginalInventoryCode(16) === false` verhindert zusätzlich die Inventar-Entnahme/Rückgabe von Code `16` im Zusammenspiel mit Boden-Drop/Pickup. | **Lücke** |

---

## 5. Synthetische Testfälle (T1–T6)

Alle Werte rein synthetisch (Ansicht `map = 1`, `row = 20`, `col = 30`, `facing = 2` [Frontzelle `(21, 30)`], sofern nicht anders angegeben).

| # | Szenario | Synthetischer Startzustand | Aktion | Erwarteter Endzustand & exakte Writes |
|---|---|---|---|---|
| **T1** | Boden-Drop positiver Code `9` auf `map = 1` | `Save[345]=0, Save[545]=0, Save[745]=0, Save[8048]=0`, Cursor `{id: 9}` | Klick auf freien Boden (`ctstform(512) == -1`) | Write-Reihenfolge: `Save[745]=1` → `Save[345]=21` → `Save[545]=30` → `Save[8048]=2`; Cursor `null`. |
| **T2** | Boden-Drop Code `16` auf `map = 4` (Erhalt von `Save 10..13`) | `map=4, row=12, col=18, facing=3`, `Save 10=1101, Save 12=1`, `Save[352/552/752]=0`, Cursor `{id: 16}` | Klick auf freien Boden (kein Entitäts-Treffer) | Aktuelle Zelle `(12, 18)`: `Save[752]=4` → `Save[352]=12` → `Save[552]=18` → `Save[8055]=3`; **`Save 10=1101, Save 12=1` unverändert**; Cursor `null`. |
| **T3** | Aufheben Code `16` vom Boden (`facing` bleibt) | `Save[352]=21, Save[552]=30, Save[752]=1, Save[8055]=2`, `Save 10=1101, Save 12=1`, Cursor `null` | Klick auf Boden-Item `id = 16` (`distance == 1`) | Write-Reihenfolge: `Save[752]=0` → `Save[352]=0` → `Save[552]=0`; **`Save[8055]` bleibt `2`**; **`Save 10=1101, Save 12=1` unverändert**; Cursor `{id: 16}`. |
| **T4** | Aufheben mit `OBJET.IO`-Stapel-Konvertierung (`id = 25`) | `Save[361]=21, Save[561]=30, Save[761]=1, Save[8064]=4`, Cursor `null` | Klick auf Boden-Item `id = 25` (`distance == 1`) | `Save[761]=0` → `Save[361]=0` → `Save[561]=0` (`Save[8064]` bleibt `4`); Cursor wird `{id: -57, q: 1}` (`T4bbc[2]=1`). |
| **T5** | Ablehnung Boden-Drop für Stapelcode `-57` (und negative Codes) | `Save[336..935]` beliebig, Cursor `{id: -57, q: 3}` | Klick auf freien Boden (`0x007b0` false → `L_00a1f`) | **0 Save-Writes**, Cursor bleibt `{id: -57, q: 3}`. |
| **T6** | Ablehnung Boden-Drop bei belegtem Boden (`ctstform(512) != -1`) | `Save[345]=0, Save[545]=0, Save[745]=0`, Cursor `{id: 9}` | Klick auf bestehendes Boden-Objekt (`0x008cf` != `-1`) | **0 Save-Writes**, Cursor bleibt `{id: 9}`. |
