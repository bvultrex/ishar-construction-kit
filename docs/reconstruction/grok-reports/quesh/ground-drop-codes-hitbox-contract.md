# Vertrag: Bodenablage-Codes und Hitbox-Herleitung (Ishar 2)
Stand: 2026-12-21 (Europe/Berlin). Nur statische Analyse. Alle Koordinaten und Beispielwerte in den Testfällen sind synthetisch.

## Gegenstand und Quellen
- **Original (12-Zeichen-SHA-256-Präfixe, vollständige Dekodierungen):**
  - `SOURIS.IO` `78df7c73f880`: Bodenablage (`0x007b0`–`0x00cb4`) und Bodenaufnahme (`0x00400`–`0x00581`).
  - `AFFOBJ.IO` `40b882fbadff`: Weltobjekt-Scan (`0x00064`–`0x00286`), Sichtbarkeits-/Versatz-Projektion (`L_00287`, `L_003d7`, `L_004f7`).
  - `OBJET.IO` `51ec1fdf24be`: Sprite- und Form-Zuordnung (`L_00085`–`L_00750`, u. a. `9: L_003ad`, `10: L_003db`, `16: L_00529`) sowie ALIS-Formtabelle (112 Box-Forms).
- **Kit-Stand:** `f2a77b9` (`workbench/playable-slice`):
  - `src/lib/ishar/original-ground-runtime.ts` (Z. 8–49)
  - `src/lib/ishar/original-alis-forms.ts` (Z. 45–50) und `src/lib/ishar/original-entity-hit.ts` (Z. 12–13)
- **Save-Offsets der Weltobjekt-Tabellen (`known`, jeweils 1 Byte pro positivem `id`):**
  - `T2aba[id]` (row): `336 + id`
  - `T2b84[id]` (col): `536 + id`
  - `T2c4e[id]` (map): `736 + id`
  - `T50c8[id]` (facing): `8039 + id`

---

## (a) Zulässige Item-Codes für die Bodenablage (`SOURIS.IO 0x007b0`–`0x00cb4`, `known`)

| Code-Klasse (`0x2d16`) | `SOURIS.IO`-Pfad | Verhalten auf dem Boden |
|---|---|---|
| **Positive Welt-IDs (`> 0`)** bei `0x4aa0 == 0` | `0x007b0` → `0x008cf` → `0x009ce`–`0x00a1a` | **Ablegbar.** Keine freie Welt-Slot-Suche: `id = 0x2d16` ist direkt der Index in `T2aba`/`T2b84`/`T2c4e`/`T50c8`. Schreibt `T2c4e[id] = map`, `T2aba[id] = targetRow`, `T2b84[id] = targetCol`, `T50c8[id] = facing`, löscht Cursor (`0x2d16 = 0`, `ckill 0x2fc0`, `cmouson`). **Sichtbar in `AFFOBJ` sind nur `id ∈ 1..110`** (`0x000ec`/`0x0016e`/`0x001f5`/`0x0027c`: `oinfeg(110)`). |
| **Sonderfälle bei `> 0`** | `0x007c6` (`id == 16`), `0x00877` (`id ∈ 2..6`), `0x00958` (`id ∈ 17..22`) | `16` auf Entity mit `cmatent == 1`: NPC-Sonderpfad (`0x007f7`, Rassen `25`/`41`), **kein** Boden-Drop (`0x00868 → 0x00a1b`). `2..6` auf `cmatent == 69`: schreibt `T50ae` (`0x008ad`), dann Drop auf aktuelle Zelle. `17..22` auf `map ≠ 1` & Zelle `T0080 ∈ {78, 79}`: setzt `T4ad8`-Flag (`0x009a0`), dann Drop. |
| **Code `10` (Goldbeutel)** | `0x007b0` → `0x009ce` | Technisch positiver Code (`> 0`), wird wie jede andere positive ID an Index `10` abgelegt (`0x4c94`/`0x4c96` bleiben unverändert). |
| **Alle negativen Codes (`< 0`)** — Stapel (`−59..−49`), Waffen (`−116..−90`), Ausrüstung (`−89..−60`, `−49..−40`, `−39..−30`), Schilde (`−29..−25`) | `0x007b0` false → `L_00a1f` (`< −9`) | **Nicht auf den Boden ablegbar** (kein Write nach `T2aba`/`T2b84`/`T2c4e`/`T50c8`, kein Zugriff auf `T4bbc`). `L_00a1f` enthält nur punktuelle Quest-/NPC-Trigger (`−17, −21, −22, −18, −27..−29, −19, −20, −14`); alle übrigen negativen Codes (inkl. `−9..−1`) sind No-Op. |
| **Blockierung & `0x4aa0 == 1`** | `0x008cf`, `0x00c3e` | Bei Treffer auf Form-Maske `512` (`0x008cf`) kein Drop (Abbruch `0x008df`). Bei `0x4aa0 == 1` (`0x00c3e`) kein generischer Boden-Drop, nur zwei Sonder-Trigger (`id == 9` auf `100`, `id == −15` auf `101`). |

- **Zielzelle (`0x008e3`–`0x009c8`):** Auf `map == 1` (`0x2d18 == 1`) die Frontzelle `(row + dr, col + dc)` nach `facing` (`1: col−1`, `2: row+1`, `3: col+1`, `4: row−1`); auf `map ≠ 1` die aktuelle Zelle `(row, col)`.

---

## (b) Sprite- und Hitbox-Herleitung aus `AFFOBJ.IO` + `OBJET.IO` (`known`)

1. **Projektion in `AFFOBJ.IO` (`L_003d7`, `0x00392`–`0x003d6`):**
   - `Y_raw = dist * 99` (auf `map == 1`) bzw. `(dist + 1) * 99` (auf `map ≠ 1`).
   - Entity-Position für `OBJET` (`clive 0x0004`):
     - `posX = lateral * xStep + trunc((dx * 10) / scaleX)`
     - `posY = Y_raw − 10`
     - `posZ = baseZ + trunc((dz * 10) / scaleZ)`
   - Bei `Y_raw = 99` (`depth = 0`): `xStep = 192`, `baseZ = −42`, `scaleX = 10`, `scaleZ = 10` (`L_00424`).
   - Bei `Y_raw = 198` (`depth = 1`): `xStep = 92`, `baseZ = −25`. Bei `Y_raw = 297` (`depth = 2`): `xStep = 60`, `baseZ = −12`.
2. **Sprite- und Form-Zuordnung in `OBJET.IO` (`L_00085`):**
   - `depth = trunc(posY / 100)` (`0x00085`, bei `Y_raw = 99` → `89 / 100 = 0`).
   - **Nur bei `depth == 0`** wird `cforme <formIndex>` aufgerufen (Hitbox aktiv, `material = 512 | id`, Maske `512` bei `SOURIS 0x00471`).
   - Für `9, 10, 16` gilt `depth < 3` (`0x0008f`); die Basis-Sprites und Form-Indizes aus `OBJET.IO` sind:

| Code | `OBJET`-Label | Sprite (`depth = 0, 1, 2`) | Form (`depth = 0`) | `material` | `origin [ox, oy, oz]` | `extent [ex, ey, ez]` | Hitbox bei `X = 0, Z = −42` (`[x..x+w−1]`, `[y..y+h−1]`) |
|---|---|---|---|---|---|---|---|
| **`9`** | `L_003ad` (`0x003b9`/`0x003cd`) | `115 + depth` (`115..117`) | `40` | `521` (`512\|9`) | `[-12, 0, -4]` | `[25, 1, 19]` | `x: 116..141` (`w = 26`), `y: 104..123` (`h = 20`) |
| **`10`** | `L_003db` (`0x003e7`/`0x003fb`) | `90 + depth` (`90..92`) | `16` | `522` (`512\|10`) | `[-6, 0, 0]` | `[13, 1, 18]` | `x: 122..135` (`w = 14`), `y: 101..119` (`h = 19`) |
| **`16`** | **`L_00529` (`0x00535`/`0x0054a`)** | **`241 + depth` (`241..243`)** | **`23`** | **`528` (`512\|16`)** | **`[-9, 0, 13]`** | **`[20, 1, -26]`** | **`x: 119..139` (`w = 21`), `y: 106..132` (`h = 27`)** |

*(Hinweis zu Code `16` außerhalb des Bodens: im Cursor-/Inventarmodus `dirb(0x0d) != 0` wählt `OBJET 0x00551`–`0x005bf` Sprite `254` falls `0x4c38 != 0 || 0x4c3a != 0`, sonst `241`.)*

---

## (c) Ausnahmen zur vereinfachten Hitbox-Formel (`known`)

Gegenüber der vereinfachten Formel `128 + ox .. 128 + ox + ex` / `77 − (Z + oz + ez) .. 77 − (Z + oz)` bestehen statisch **sechs konkrete Ausnahmen**:

1. **Negatives `ez` (bzw. `ex`) — betrifft direkt Code `16` (`Form 23: ez = −26`)** sowie weitere Boden-Forms (`46, 52, 53, 54, 59, 111`):
   - ALIS `ctstform` normalisiert je Achse `min(start, start + extent) .. max(start, start + extent)` (`original-alis-forms.ts:47–48`).
   - Ohne `min`/`max`-Normalisierung liefert die vereinfachte Formel für Code `16` ein invertiertes `y`-Intervall (`132..106`).
   - **Exakte allgemeine Formel:**
     - `x_min = 128 + X + min(ox, ox + ex)`, `x_max = 128 + X + max(ox, ox + ex)`, `width = |ex| + 1`
     - `y_min = 77 − (Z + max(oz, oz + ez))`, `y_max = 77 − (Z + min(oz, oz + ez))`, `height = |ez| + 1`
2. **Nicht-zentrale Position `X ≠ 0` und Spezial-Versätze (`AFFOBJ 0x002da`–`0x00392`):**
   - Bei `lateral ≠ 0` verschiebt sich `X` um `lateral * xStep`.
   - Spezial-`dz`/`dx` gelten für `17..22` auf `T0080 ∈ {78, 79}` (`dz = +44`), `7`/`23` (`dz = +70`) und `2..6` auf `map 4 (53, 44)` (`dx = −70 + 35k, dz = +47`). Für `8..16` (inkl. `9, 10, 16`) gilt `dx = 0, dz = 0`.
3. **Distanz/Tiefe & Kartenregel (`AFFOBJ L_003d7`, `OBJET 0x00085`):**
   - `cforme` wird ausschließlich bei `depth == 0` gesetzt (`depth ≥ 1` → keine Hitbox).
   - Auf `map == 1` entspricht `depth == 0` der Frontzelle (`dist = 1`); auf `map ≠ 1` der eigenen Zelle (`dist = 0`, weil `Y_raw = (dist + 1) * 99`).
4. **Blickrichtungs-Gate (`AFFOBJ 0x00287`, `L_004f7`):**
   - Auf `map == 1` ist `T50c8` für Sichtbarkeit/Hitbox irrelevant; auf `map ≠ 1` blendet `0x00287` Objekte mit `T50c8[id] != facing` aus.
5. **Klick-Gate & Sondermodus (`SOURIS.IO 0x0041c`, `0x0047d`):**
   - `0x0041c` akzeptiert Klicks nur für `x < 256 && y > 72` (und `0x2ab7 == 0 && 0x4fcf == 0`). Hitbox-Bereiche außerhalb sind nicht anklickbar.
   - Bei `0x4aa0 == 1` prüft `0x0047d` fest den Punkt `(128, 122)` (`cftstmov`) statt der Mauskoordinate.
6. **Priorität bei Überlappung (`AFFOBJ 0x00078`–`0x00284`, `original-entity-hit.ts:12–13`):**
   - `ctstform` liefert den ersten Treffer in verknüpfter Entity-Reihenfolge (Spawn-Reihenfolge `id = 0..110`), nicht nach Painter-Z-Sortierung.

---

## (d) Synthetische Testfälle für Codex (`known`)

Startbasis: `map = 1, row = 10, col = 20, facing = 2` (Frontzelle `(11, 20)`), alle Weltfelder für `id` zunächst `0`, `Save 10 = 123, Save 12 = 456`.

| Fall | Eingang | Erwartetes Ergebnis |
|---|---|---|
| **G1: Boden-Drop Code `16`** | Cursor `{id: 16}`, kein NPC-Treffer, kein Form-`512`-Treffer | Cursor `null`; Save `352 = 11`, `552 = 20`, `752 = 1`, `8055 = 2`; Save `10 = 123`, Save `12 = 456` unverändert. |
| **G2: Sprite & Hitbox Code `16` (`depth = 0`)** | `id = 16` auf Frontzelle `(11, 20)`, `X = 0, Z = −42` | Sprite `241` (Tiefe `1`: `242`, Tiefe `2`: `243`), `pickable = true`, Hitbox `{x: 119, y: 106, width: 21, height: 27}` (geschlossenes Intervall `x ∈ [119, 139], y ∈ [106, 132]`). |
| **G3: Bodenaufnahme Code `16`** | Klick in `[119, 139] × [106, 132]` (mit `y > 72`) | `SOURIS 0x004a6`–`0x004ba`: Save `352 = 0`, `552 = 0`, `752 = 0` (`8055` bleibt unverändert); Cursor `{id: 16}`; Save `10`/`12` unverändert. |
| **G4: Ablehnung negativer Code** | Cursor `{id: −50, quantity: 3}` (oder `{id: −89}`, `{id: −114}`) | Kein Welt-Write (`T2aba`/`T2b84`/`T2c4e`/`T50c8` und `T4bbc` unverändert); im Kit `dropOriginalGround` → `null`. |
| **G5: Tiefe `≥ 1` nicht aufhebbar** | `id = 16` auf `(12, 20)` (`dist = 2, depth = 1`) | Sprite `242`, `pickable = false`, `originalGroundPickupBounds` → `null`. |

---

## (e) Kurzer Abgleich mit `original-ground-runtime.ts` (Kit `f2a77b9`, `known`)

| Funktion (Datei:Zeile) | Ist-Stand `f2a77b9` | Abgleich gegen `SOURIS.IO` / `AFFOBJ.IO` / `OBJET.IO` |
|---|---|---|
| `originalGroundPickupBounds` (`:8–13`) | Nur `id === 9` (`116, 104, 26, 20`) und `id === 10` (`122, 101, 14, 19`) bei `x === 0, y === -42, pickable`. | Werte für `9` und `10` stimmen exakt. **Lücke:** `id === 16` fehlt (`{x: 119, y: 106, width: 21, height: 27}` aus Form `23` mit `min`/`max`-Normalisierung für `ez = −26`). |
| `originalGroundSprites` (`:18–27`) | Nur `map === 1`, nur `[9, 10]`, `index = (id===9?115:90)+depth`, `frames = [-42, -25, -12]`. | Projektion und Indizes für `9`/`10` stimmen exakt. **Lücke:** `id === 16` fehlt (`index = 241 + depth`). Z-Sortierung (`:26`) gilt nur für Rendering, nicht für `ctstform`-Priorität. |
| `pickOriginalGround` (`:28–34`) | Nullt `336+id`, `536+id`, `736+id` (lässt `8039+id` unberührt). | Stimmt exakt mit `SOURIS 0x004a6`–`0x004ba` überein; funktioniert sofort für `16`, sobald `originalGroundSprites` `16` liefert. |
| `dropOriginalGround` (`:39–49`) | Nur `[9, 10]`, `map === 1`, lehnt bereits belegte Weltfelder ab (`:43`). | Schreibt exakt `336/536/736/8039 + id`. **Lücke:** `16` fehlt in der Zulassungsliste `:40`. (Die Duplikat-Sperre `:43` ist eine sinnvolle konservative Absicherung.) |

**Umsetzungsempfehlung für Codex:** Für Code `16` auf `map === 1` reichen vier lokale Ergänzungen in `original-ground-runtime.ts` (Z. 12: `id === 16 → {x: 119, y: 106, width: 21, height: 27}`; Z. 22 & 25: `16` mit Basis-Sprite `241`; Z. 40: `16` zulassen). Für generische spätere Erweiterungen die `min`/`max`-Formel aus §(c).1 direkt aus `readDosAlisForms(OBJET.IO)` verwenden.

## Offene Punkte
- **Unteres Viewport-Clipping bei `y = 132` (`suspected`):** `SOURIS 0x0041c` prüft nur `y > 72`, ohne obere `y`-Grenze; ob die untere HUD-Leiste Klicks ab einer bestimmten `y`-Zeile (z. B. `y > 125`) vor `SOURIS` abfängt, wurde hier nicht nativ vermessen (`suspected`, dass `y ∈ [106, 125]` auf jeden Fall erreichbar ist).
- **Weitere positive Welt-IDs (`1..8, 11..15, 17..110`) auf `map ≠ 1`:** Spezial-Sprites/-Pickups (u. a. `11..15 → -58`, `25..29 → -57`, `30..34 → -51`, `SOURIS 0x004c4` für `151..160`) liegen außerhalb des aktuellen `9/10/16`-Slices (`known` im Listing, nicht im Kit).

Keine Original-SAV-Werte, Originalbytes, Dumps, Namen, Box- oder Backup-Pfade in diesem Bericht.
