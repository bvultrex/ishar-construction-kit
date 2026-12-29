# Ishar 2 – Statische Klärung `P18`/`P19` (IDs `81..110`) & `P11`-Hitbox (ID `30`)

**Zweck:** Gezielter statischer Abgleich zu Hoths **N154** (`hoth/objet-bundle-3a.md`, Commit **`202dc5a`** auf `origin/grok/reports-2026-10-18`; `HEAD` unverändert): Klärung der Abweichung bei **`P18` (`id = 81`)** und **`P19` (`id = 110`)** sowie der Hitbox-Geometrie von **`P11` (`id = 30`)**.

**Quellanker (`known`, SHA-256 ≤ 12 Zeichen):**
- `OBJET.IO` (`51ec1fdf24be`): Code `0x00018..0x00a78`, Form-Tabelle `@0x100b8` (`112` Formen)
- `SOURIS.IO` (`78df7c73f880`): Pickup `0x00464..0x0066b` (`ctstform 512`, `cmatent`, Bodenlöschung `0x004a6..0x004ba`, Cursor-Spawn `0x0062e..0x0066a`)
- `AFFOBJ.IO` (`40b882fbadff`): Blickrichtungs-Schleifen `0x00078..0x00286` (`0..110`), Spawn `L_00287..0x003d6`
- `MAIN.IO` (`31582d0eb4a9`) & `PARAM.IO` (`0x017c5..0x01f60`): Welt-Item-Initialisierung `0x2c4e`

**Regeln (`known`):** Jede Aussage trägt `known`/`suspected`/`unknown`; keine Originalwerte, Namen, Texte oder internen Pfade; keine Commits; keine Änderungen an früheren Berichten (notwendige Korrekturen ausschließlich als Delta-Liste in Abschnitt 6).

---

## 1. Pfad für Welt-IDs `81..110` (`known`)

1. **`AFFOBJ.IO` (`40b882fbadff`):**
   - Alle vier Blickrichtungs-Schleifen (`0x000ec`, `0x0016e`, `0x001f5`, `0x0027c`) iterieren `odirw(0x32)` über **`0..110`** (`oinfeg(oimmb(110))`).
   - Ist `WorldMap[id] == map` (`Save 736 + id`) auf einer sichtbaren Zelle, ruft `AFFOBJ.IO` `L_00287` auf: `0x002da` (`cswitch2`) hat keinen Sonder-Offset für `81..110` → `L_00392` spawnt **`OBJET.IO` (`clive 0x0004`)** mit `odirb(0x0c) = id` (`81` bzw. `110`), `odirb(0x0d) = 0`, `x = 0`, `y = -42`, `z = 89`.
2. **`OBJET.IO` (`51ec1fdf24be`):**
   - `0x0001f` verzweigt über `odirb(0x0d) == 0` nach `L_00038` (`clinking 0x0005`) → `L_00085` (`odirb(0x0e) = 89 / 100 = 0 < 3`).
   - **Keine einzige Verzweigung in `OBJET.IO` deckt `81..110` ab (`known`):**
     - `0x0009b`: `cswitch2` deckt nur `-89..34` ab → Miss → `L_005e5`
     - `0x005e5`: `-116..-90` → Miss → `L_0060c`
     - `0x0060c`: **`61..80`** (`osup(60) && oinf(81)`) → Miss für `81..110` → `L_00698`
     - `0x006a4`: `7`, `17..22`, `23` → Miss → `L_007d9`
     - `0x007d9`: `35..60` (`osup(34) && oinf(61)`) → Miss → `L_00834`
     - `0x0084c` / `0x00918`: `2..6` → Miss → `L_009bf`
     - `0x009cb`: `1` → Miss → `L_00a16`
     - `0x00a16`: `odirb(0x0d) == 1`? Nein (`0`) → **`0x00a74: csleep`!**
   - **Form-Tabelle `@0x100b8` (`112` Formen, `known`):** Sämtliche Pickup-Formen mit Bit `9` (`0x0200 | id`) decken exakt **`1..7` und `9..80`** ab. Es existiert **keine einzige Form** mit `mat & 511 ∈ {8, 81..110}`.
   - **`PARAM.IO` (`0x017c5..0x01f60`, `known`):** Initialisiert Welt-Items in `0x2c4e` nur bis Index **`74`** (plus die Szenen-Sonder-IDs `154, 155, 159`) — niemals `81..110`.
3. **`SOURIS.IO` (`78df7c73f880`):**
   - `0x00471` (`ctstform 512, 0`) erkennt nur Formen mit Bit `9` (`0x0200`).
   - `0x00498` liest `cmatent -> 0x1a`, maskiert `0x1a & 511` (`0x0049b`) und nullt **`Save 736+0x1a`, `336+0x1a`, `536+0x1a`** (`0x004a6..0x004ba`).
   - `0x004c4` (`cswitch2`) behandelt Sonder-IDs `151..160`; alle anderen fallen nach `L_00576` (`ohimb(entity, 0x000c) -> 0x1a`, `ckill`) und `L_0062e` (`clive 0x0004` mit `odirb(0x0d) = 1`, `MAIN 0x2d16 = 0x1a`, `cmousoff`).

---

## 2. Warum wird der Bodeneintrag (`Save 336/536/736/8039+id`) nicht geräumt? (`known` / `suspected`)

1. **Hauptursache (`known`):** Weil `OBJET.IO` (`51ec1fdf24be`) für `id ∈ 81..110` **weder `cput` noch `cforme`** aufruft und keine Form `0x0200 | 81` bzw. `0x0200 | 110` existiert, kann `SOURIS.IO 0x00498` (`cmatent & 511`) die Indizes `81` oder `110` über `OBJET.IO` **niemals** liefern. Die Bodenlöschung `0x004a6..0x004ba` erreicht `Save 417/617/817` (`81`) bzw. `Save 446/646/846` (`110`) daher nicht (`Save 8039+id` wird beim Pickup ohnehin nie gelöscht).
2. **Einordnung des beobachteten hoch gezeichneten, über Reload klebenden Cursor-Sprites in `SW-OBJ43`/`44` (`known` / `suspected`):**
   - **Gesichert (`known`):** Selbst im Cursor-Modus (`odirb(0x0d) == 1`) hat `OBJET.IO` für `81..110` kein `cput`; und `FRISE.IO` lehnt positive Codes `> 22` bei Porträt-/Inventar-Ablage ab. Außerdem serialisiert `IO.IO` weder `MAIN 0x2d16` noch aktive Cursor-Entitäten.
   - **Erklärung des Artefakts (`suspected`):** Eine `OBJET.IO`-Entität, die `0x00a74: csleep` ohne eigenes `cput`/`cforme` erreicht (oder ein beim `clive` recycelter Entitäts-Slot ohne Initialisierung), übernimmt ein verwaistes/Rest-Sprite bzw. eine Rest-Form-ID (`cmatent & 511 != 81/110`), oder der Klick traf ein anderweitiges Szenen-Objekt mit fremdem `cmatent`. Dadurch wird der gepatchte Bodeneintrag `81`/`110` nicht gelöscht, `FRISE.IO` verweigert die Ablage des positiven Codes, und ohne Kaltstart-Reset überlebt die laufende Cursor-Entität das Slot-Neuladen.

---

## 3. Originalverhalten vs. Patch-Artefakt & Korrekturbedarf an `DEV-N01` (`known`)

- **Es ist KEIN fehlendes Kontext-, Szenen- oder Map-Gate (`known`).**
- **Es ist reguläres Originalverhalten (`known`):** `AFFOBJ.IO` (`40b882fbadff`) iteriert zwar bis `110`, aber **`OBJET.IO` (`51ec1fdf24be`) deckt als aufhebbare Boden-IDs ausschließlich `1..7` und `9..80` ab** (`8` und `81..110` sind in `OBJET.IO` unimplementiert und werden auch von `PARAM.IO` nie als Welt-Items angelegt).
- **Ausdrückliche Korrektur früherer Erwartungen (`known`):**
  - Die frühere statische Erwartung **„`1..110` aufhebbar“** (in `DEV-N01`, `objet-pickup-test-contract.md` N132 `P18`/`P19` und `ishar2-probe-patch-recipes.md` N142) war für **`81..110` zu weit gefasst** und **muss auf `1..7, 9..80` korrigiert werden**!
  - Die `AFFOBJ.IO`-Schleifenobergrenze `110` bedeutet nur, dass `AFFOBJ.IO` bis `110` `OBJET.IO`-Instanzen spawnt — **nicht**, dass `OBJET.IO` für `81..110` gültige Sprites, Hitboxen oder Pickup-Verhalten bereitstellt.

---

## 4. Korrigierte Probe für `P18` (`81`) & `P19` (`110`) (`known`)

- **Zweck:** Sauberer Negativ-/Oberkanten-Nachweis (Grenze `80` aufhebbar vs. `81`/`110` ohne `OBJET.IO`-Handler).
- **Basis-Save:** Frischer DOSBox-X-Kaltstart (verhindert recycelte `OBJET.IO`-Slots), `map = 1`, leere Frontzelle `(r_f, c_f)` ohne fremde Entitäten, lebender `c0`, leeres Inventar `c0`.
- **Patches (synthetisch, je Einzellauf für `id = 81` bzw. `id = 110`):**
  - `Save 336+id = r_f` (1 B), `Save 536+id = c_f` (1 B), `Save 736+id = 1` (1 B), `Save 8039+id = 3` (1 B), `Save 1036..1055 = 0`, `Save 7629..7648 = 0`.
- **Aktion:** Linksklick auf Frontzelle `(r_f, c_f)` → speichern (`N`) → Kaltstart-Reload (`R`).
- **Erwartete Writes (`known`):** **0 Fachwrites** (`Save 336+id`, `536+id`, `736+id`, `8039+id` bleiben unverändert, `Inv[c0]` bleibt `0`, kein regulärer Pickup).
- **Gegenprobe (`known`):** Direkt auf derselben Frontzelle `id = 80` (`Save 416/616/816/8119`, letzte implementierte ID in `OBJET.IO 0x0060c`) patchen → `cput 264` + `cforme 109` erscheinen regulär, Klick löscht `416/616/816 -> 0` und konvertiert zu `-90` oder `-49`.

---

## 5. `P11` (Boden-ID `30`) — Sprite- & Hitbox-Analyse (`known` / `suspected`)

- **Code-Anker (`OBJET.IO` `51ec1fdf24be`, `L_004db`, `0x004e7..0x004fc`, `known`):**
  - Boden-Sprite: `cput 232` (Tiefe `0`, bodennah; `AFFOBJ.IO` `x = 0`, `y = -42`, `z = 89` → Bildschirm-Anker `(128, 119)` im Viewport `cscreen 0x000e`).
  - Hitbox-Form: **`cforme 59`** (`0x004fc`, Form-Record `@0x10396`):
    - Rohbytes (`10 B`): `00 00 1e 02 f8 00 0a 11 01 ed`
    - Dekodiert (`known`, kalibriert an `id = 9` Form `40` `{116, 104, 26, 20}` und `id = 10` Form `16` `{122, 101, 14, 19}`):
      - `mat = 0x021e` (`512 | 30`)
      - `x_off = -8`, `dx = 17` → **`x ∈ [120, 137]`** (`Breite = 18 px`)
      - `z_off = +10`, `dz = -19` → **`y ∈ [109, 128]`** (`Höhe = 20 px`: `119 - 10 = 109` bis `119 - (10 - 19) = 128`)
- **Liegt die Mitte der Frontzelle außerhalb der Hitbox? (`known` / `suspected`):**
  - **Nein (`known`):** Die nominale Frontzellenmitte **`(128, 118)`** liegt exakt mittig **innerhalb** von `[120, 137] × [109, 128]` (≥ `8 px` Abstand zu jedem Rand). Auch Hoths erfolgreicher Klick **`(122, 112)`** liegt innerhalb dieser Box (nahe der oberen linken Ecke).
  - Der Fehlschlag der ersten Klicks in `SW-OBJ34` beruht daher nicht auf einer außerhalb liegenden Frontzellenmitte (anders als bei den erhöhten Sprites `id = 7/23`), sondern auf einer nicht registrierten Eingabe oder einer leicht versetzten Startkoordinate (`suspected`).
- **Empfohlener Klickpunkt (`known`):** **`(128, 118)`** (sicherer Zielbereich **`x ∈ [123, 134]`, `y ∈ [112, 124]`** mit ≥ `3 px` Randabstand).

---

## 6. Erforderliche Korrekturen an früheren Berichten (nur Delta-Liste, alte Dateien unverändert) (`known`)

| Betroffener Bericht | Stelle | Alte Aussage | Erforderliche Korrektur (Delta) | Status |
|---|---|---|---|---|
| `ishar2-kit-deviation-register.md` (N144) & `ishar2-kit-acceptance-spec.md` (N148) | **`DEV-N01`** | Boden-Pickup für `1..110` öffnen | Zielbereich auf **`1..7, 9..80`** korrigieren (`8` und `81..110` haben in `OBJET.IO` keinen Handler; `AFFOBJ.IO` iteriert bis `110` ohne `OBJET.IO`-Gegenstück) | `known` |
| `objet-pickup-test-contract.md` (N132) & `ishar2-probe-patch-recipes.md` (N142) | **`P18` (`81`), `P19` (`110`)** | Unverändert aufhebbar (`81 -> 81`, `110 -> 110`), Bodenlöschung | Umstellen auf **Negativ-/Grenzprobe** (0 Fachwrites, keine Bodenlöschung, keine Ablage; Gegenprobe auf Nachbar-ID `80`) | `known` |
| `ishar2-coverage-update.md` (N150) | **`G01` (`3a`, `3b`)** | `P6, P9, P11, P13, P18, P19, P26` als `pending` | Nach N154: **`P6, P9, P11, P13, P26`** (`5`) regulär `pending -> nativ`; **`P18, P19`** (`2`) nach Erwartungskorrektur als Negativ-/Grenzprobe `nativ` (oder bei strenger Alt-Erwartung `korrigiert/nativ`) | `known` |
