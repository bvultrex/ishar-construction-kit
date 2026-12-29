# Ishar 1 — Statische Schließung der 4 offenen Restpunkte

- **Geltungsbereich:** Vollscan aller `99` entpackten Ishar-1-`.IO`-Listings des lokalen DOS-Profils (`AFFOBJ.IO` `abe105fad328`, `SOURIS.IO` `2bbc1362e2f8`, `INTMAIS.IO` `0bf4b5872c98`, `TEXTIN.IO` `d1f987bc6e74`, `PARAM.IO` `f42ea12ceffa`, `PCAVE.IO` `b190ee04ebc6`, `MARCHAND.IO` `77db63b52c23`, `ITAVERNE.IO` `f3bed78c5fb9`, `STAGE.IO` `1b5f4b5ce722`, `FRISE.IO` `3bd158963fda`, `MAIN.IO` `27c5834de005`) sowie `original-alis-expression.ts` (Kit `d4fa015`, nur `git show`, `HEAD` bleibt `bb42748`).
- **Evidenzskala:** `known`, `suspected`, `unknown` (Hochstufung ausschließlich mit direktem Bytecode-Beleg).
- **Regeln:** Strikte **Ishar-1-SAV-Schreibsperre**; keine Originalwerte, keine Originaltexte, keine Namen, keine Stammdaten; Preise ausschließlich symbolisch (`P_ware`, `P_essen`, `P_rast`, `P_spruch`, `P_haus`); synthetische Testzahlen zulässig.

---

## 1. Boden-Indizes `111..127` und Code `20` abseits von Index `110` — `known`

### 1.1 Vollscan der Bodentabellen `0x1382` / `0x1404` / `0x1486` (`Save 34..417`)

- **3D-Bodenanzeige (`AFFOBJ.IO` `abe105fad328`):** Alle 4 Richtungsschleifen (`0x00110`, `0x0018e`, `0x00211`, `0x00294`) laufen strikt bis **`odirw(0x2c) <= 110`** (`oinfeg(110)`). Indizes `111..127` werden im 3D-Viewport **nie** gerendert.
- **Indizes `110..118` (`Save 400..408` in `0x1486`):** Werden **nicht** als 3D-Bodenobjekte, sondern als **Innenraum-Aufhebe-Flags** (`0x1486[idx] < 0` = noch vorhanden) in `INTMAIS.IO` (`0bf4b5872c98`) und `TEXTIN*.IO` (`d1f987bc6e74`) gelesen:
  - `110`: `INTMAIS 0x0015c` (Haus `2`, beim Aufheben über `SOURIS 0x00546` → Code `20`, `(0x3f0c, 0x3f0e) = G_code20`),
  - `111`: `INTMAIS 0x00185`, `TEXTIN*` (Haus `7`),
  - `112`: `INTMAIS 0x0022f`, `TEXTIN*` (Haus `8`),
  - `113..117`: `INTMAIS 0x00036`/`0x0028b`, `TEXTIN*` (Haus `10`, Schleife `113 + e`, `e = 0..4`),
  - `118`: `INTMAIS 0x002ff` (Haus `11`).
- **Indizes `119..127` (`Save 153..161` / `281..289` / `409..417`):** **0 Lese- und Schreibzugriffe** in allen `99` Skripten außerhalb `MAIN.IO`-Save-I/O und der `PARAM.IO`-Init-Schleife (`0x010ae`, bis `<= 126`; Index `127` wird nicht einmal dort geschrieben). Reine Tabellen-Reserve (`known`).

### 1.2 Verhalten von Code `20` abseits von Index `110` (`known`)

- Ein Vollscan nach `0x3f0c` und `0x3f0e` (`Save 14..17`) zeigt exakt 4 Skripte (`FRISE.IO`, `SOURIS.IO`, `PARAM.IO`, `MAIN.IO`).
- **`SOURIS.IO 0x00546..0x0055d`** (Aufheben von Index `110`) ist die **einzige** Stelle, die für Code `20` eine Vormerkung schreibt (`(0x3f0c, 0x3f0e) = G_code20`).
- Beim Porträt-Klick mit Code `20` (`FRISE.IO 0x0027d..0x002f6`) entfallen die `41..71`-Zuweisungen (`0x3f0c = 3, 0x3f0e = Code * 7`), und `L_05a52` addiert den **aktuell in `(0x3f0c, 0x3f0e)` stehenden Wert** (z. B. `0, 0` nach Spielstart/vorheriger Gutschrift oder Rest-Beutegold aus `FRISE 0x068ed`/`0x068f4`), nullt danach `0x3f0e = 0, 0x3f0c = 0` und löscht den Cursor (`0x1506 = 0`).

---

## 2. Fehlende Wandprüfung beim Drop (`SOURIS.IO` `2bbc1362e2f8`, `AFFOBJ.IO` `abe105fad328`)

- **Drop in eine Wandzelle (`known`):** `SOURIS.IO 0x00841..0x008e5` berechnet `(tx, ty)` als Nachbarzelle `1` Schritt vor der Party gemäß `0x137e` und schreibt **ohne Kartenprüfung (`0x234a`/`0x0080`)** `0x1486[code] = 0x1508`, `0x1382[code] = tx`, `0x1404[code] = ty`, dann `0x1506 = 0`. Ein Drop in eine Wandzelle ist statisch **möglich**.
- **Drop auf eine belegte Zelle (`known`):** `SOURIS.IO 0x007eb` prüft nur über **`ctstform(128, 0)`**, ob der geklickte **Bildschirmpixel** ein bereits dargestelltes Boden-Sprite trifft (dann Abbruch, `0` Writes). Klickt der Spieler im Viewport neben das Sprite eines anderen Codes auf derselben Zelle, schreibt `SOURIS.IO` denselben `(zone, tx, ty)`-Tripel in `0x1486/0x1382/0x1404[code]`; beide verschiedenen Codes **teilen sich dieselbe Zelle** (kein Überschreiben fremder Indizes).
- **Rendern & Aufheben einer Wand- oder doppelt belegten Zelle:**
  - `AFFOBJ.IO L_0029f` (`0x0029f..0x00360`) liest zwar die Kartenkachel (`0x234a`/`0x0080`) nach `dirb(0x21)`, besitzt dort aber **kein Abbruch-Gate** auf Wandkacheln (`dirb(0x21) < 0`) und spawnt alle passenden Indizes `0..110` im Sichtkegel (`1 <= depth < 7`, `|lat| <= depth`) (`known`).
  - Bei doppelt belegter freier Zelle spawnt `AFFOBJ.IO` beide Entitäten; `SOURIS.IO` hebt per `ctstform(128)` die jeweils getroffene Entität auf und nullt nur deren `code`-Index (`known`).
  - Ob eine solide Wand-Geometrie ein in der Wandzelle gespawntes Objekt im nativen ALIS-Renderer vollständig verdeckt und dadurch `ctstform(128)` blockiert, bleibt **`suspected`** (nur nativ beobachtbar).

---

## 3. Vollständige `PCAVE.IO`-Schaltermatrix (`b190ee04ebc6`, `L_00213..L_006be`) — `known`

### 3.1 Hebel-Umschaltung (`L_00213..L_002f7`, Signal `20` mit Parameter `arg = dirb(0x16)`, Schalterindex `s = dirb(0x15)`)

- `0x3b98[s] == 2 && arg == 0` (`0x00215`): `cret` (**gesperrt**, `0` Writes).
- `arg == 1 && s == 13` (`0x00231`, schlüsselloses Öffnen `0x3d08 == 1`): schreibt `0x3b64[23] = 0`, `0x3b64[22] = 1`, `0x3b64[21] = 1` und springt direkt nach `L_006be` (umgeht `L_002f8`).
- `0x3b98[s] == 0` (`0x0026b`): schreibt `0x3b98[13] = 2` (für `s == 13`), sonst `0x3b98[s] = 1` (`Save 4663 + s`).
- `0x3b98[s] != 0` und `s != 13` (`0x002c2`): schreibt `0x3b98[s] = 0` (`Save 4663 + s`).

### 3.2 Vollständige Kopplungstabelle (`L_002f8..L_006be`, `0x3b98[s]` = `Save 4663 + s` → `0x3b64[d]` = `Save 4613 + d`)

| # | PC | Bedingung auf `0x3b98` (`Save 4663 + s`) | Writes wenn **wahr** | Writes wenn **falsch** |
|---:|---|---|---|---|
| 1 | `0x002f8` | `0x3b98[1] == 1` | `0x3b64[17] = 1` | `0x3b64[17] = 0` |
| 2 | `0x0031f` | `0x3b98[2] == 1 && 0x3b98[3] == 0 && 0x3b98[4] == 1` | `0x3b64[16] = 1` | `0x3b64[16] = 0` |
| 3 | `0x0035c` | `0x3b98[5] == 0 && 0x3b98[6] == 0 && 0x3b98[7] == 1` | `0x3b64[18] = 1` | `0x3b64[18] = 0` |
| 4 | `0x00399` | `0x3b98[8] == 1 && 0x3b98[9] == 0` | `0x3b64[19] = 1` | `0x3b64[19] = 0` |
| 5 | `0x003cb` | `0x3b98[10] == 0 && 0x3b98[11] == 1` | `0x3b64[20] = 1` | `0x3b64[20] = 0` |
| 6 | `0x003fd` | `0x3b98[13] == 2 \|\| 0x3b98[13] == 1 \|\| 0x3b98[12] == 0` | `0x3b64[23]=1, [22]=0, [21]=0` | `0x3b64[23]=0, [22]=1, [21]=1` |
| 7 | `0x00462` | `0x3b98[14] == 0` | `0x3b64[28]=1, [29]=0` | `0x3b64[28]=0, [29]=1` |
| 8 | `0x0049d` | `0x3b98[15] == 0` | `0x3b64[26]=0, [27]=1` | `0x3b64[26]=1, [27]=0` |
| 9 | `0x004d8` | `0x3b98[16] == 0` | `0x3b64[32]=0, [33]=1` | `0x3b64[32]=1, [33]=0` |
| 10 | `0x00513` | `0x3b98[17] == 0` | `0x3b64[30]=1, [31]=0` | `0x3b64[30]=0, [31]=1` |
| 11 | `0x0054e` | `0x3b98[18] == 0` | `0x3b64[35]=0, [34]=1` | `0x3b64[35]=1, [34]=0` |
| 12 | `0x00589` | `0x3b98[19] == 0` | `0x3b64[24]=0, [25]=1` | `0x3b64[24]=1, [25]=0` |
| 13a | `0x005c4` | nur `s == 20`: `0x3b98[20] == 0` | `0x3b64[36]=1, [37]=0`, **`0x41e5=0`**, `cwakeup(0x000a)` | `0x3b64[36]=0, [37]=1`, **`0x41e5=1`**, `cwakeup(0x000a)` |
| 13b | `0x00643` | nur `s == 21`: `0x3b98[21] == 0` | `0x3b64[38]=1, [39]=0`, **`0x41e5=1`**, `cwakeup(0x000a)` | `0x3b64[38]=0, [39]=1`, **`0x41e5=0`**, `cwakeup(0x000a)` |

*(Hinweis: `0x41e5` = `Save 22..23` steuert den Umgebungsschaden in `GERDEP.IO 0x00432`.)*

---

## 4. Borg-Division über die Tausendergrenze — `known`

Alle 5 Gold-Abbuchungsroutinen (`MARCHAND.IO L_0062f`, `ITAVERNE.IO L_00ade`, `INTMAIS.IO L_00766`, `STAGE.IO L_009cf`, `FRISE.IO L_07530`) sind **instruktionsidentisch**. Zusammen mit `original-alis-expression.ts` (Kit `d4fa015`, Zeilen 53–54) ist die Semantik vollständig belegt (`known`, zuvor `suspected`):

- **ALIS-`odiv`/`omod`-Rundung (`known`):** `odiv` rundet per **Truncation gegen `0`** (`trunc(d6 / d7)`), `omod` liefert den Rest mit Vorzeichen des Dividenden (`d6 % d7`, entsprechend x86 `IDIV`).
- **Formel für `Gold(T, E) − P(P_T, P_E)`** (`T = 0x154e` = `Save 478 + 2c`, `E = 0x3770` = `Save 3993 + 2c`, symbolischer Preis `P ∈ {P_ware, P_essen, P_rast, P_spruch, P_haus}` zerlegt in `(P_T, P_E)`):
  1. **Deckungs-Gate:** Zahlung zulässig gdw. `T > P_T` **oder** (`T == P_T && E >= P_E`); sonst Fehlerflag `= 1`, **0 Gold-Writes**.
  2. **Roh-Subtraktion:** `E' = E − P_E`, `T' = T − P_T`.
  3. **Borg-Zweig (`E' < 0`):**
     - `T'' = T' + trunc(E' / 1000)`
     - `E'' = 1000 − |E' % 1000|`
     - Falls `E'' == 1000`: **`E_out = 0`, `T_out = T''`** (verhindert Doppel-Borg bei exaktem Vielfachen von `-1000`).
     - Sonst (`E'' < 1000`): **`E_out = E''`, `T_out = T'' − 1`** (1-Tausender-Borg).
- **Write-Reihenfolge:**
  - `MARCHAND.IO` (`0x005e2`/`0x005ec`), `ITAVERNE.IO`, `INTMAIS.IO` (`0x0061c`/`0x00626`), `STAGE.IO`: zuerst **`Save 478 + 2c`** (`0x154e`, Tausender), danach **`Save 3993 + 2c`** (`0x3770`, Einer).
  - `FRISE.IO L_0596e` (`0x059d0`/`0x059db`, NPC-Goldgabe): zuerst **`Save 3993 + 2c`** (`0x3770`, Einer), danach **`Save 478 + 2c`** (`0x154e`, Tausender).
- **Synthetisches Rechenbeispiel (symbolisch `P_ware`):**
  - Ausgangsgold `(T, E) = (3, 250)`; synthetischer Testwert für `P_ware`: `(P_T, P_E) = (1, 700)`.
  - `3 > 1` (Gate erfüllt) → `E' = 250 − 700 = −450`, `T' = 3 − 1 = 2`.
  - Borg (`E' < 0`): `trunc(−450 / 1000) = 0` → `T'' = 2`; `E'' = 1000 − |−450 % 1000| = 550`; `550 != 1000` → **`T_out = 1`, `E_out = 550`** (`Save 478+2c = 1`, `Save 3993+2c = 550`).

---

## 5. Synthetische Testfälle (`TF-01..TF-08`)

| Fall | Ausgangszustand | Aktion | Erwartetes Ergebnis |
|---|---|---|---|
| `TF-01` | `Save 14..17` (`0x3f0c`/`0x3f0e`) `= (0, 0)`, Cursor `= 20` (nicht über Index `110`) | Porträt-Klick auf lebende Figur `c` | `L_05a52` addiert `(0, 0)`, nullt `Save 14..17`, Cursor `0` |
| `TF-02` | `Save 400` (`0x1486[110]`) `= -1` | Aufheben Index `110` (`SOURIS 0x00546`) → Porträt-Klick `c` | `(Save 14..15, Save 16..17) = G_code20`, danach `Gold(c) += G_code20`, `Save 14..17 = 0`, Cursor `0` |
| `TF-03` | Cursor `= 5`, Frontzelle `(tx, ty)` ist Wandkachel (`< 0`) | Viewport-Drop (`SOURIS 0x00841`) | `Save 295 = zone`, `Save 39 = tx`, `Save 167 = ty`, Cursor `0` (kein Wand-Reject) |
| `TF-04` | Code `4` liegt auf `(z, tx, ty)`, Cursor `= 5`, Klick trifft kein `ctstform(128)` | Viewport-Drop (`SOURIS 0x00841`) | Code `5` schreibt ebenfalls `(z, tx, ty)` in `Save 295/39/167`; Code `4` (`Save 294/38/166`) bleibt unverändert |
| `TF-05` | `0x3b98[2]=1, [3]=0, [4]=0` | Signal `20` (`arg=0`) auf Schalter `s = 4` (`PCAVE`) | `Save 4667` (`0x3b98[4]`) `= 1`, **`Save 4629` (`0x3b64[16]`) `= 1`** |
| `TF-06` | `0x3b98[20] = 0`, `Save 22..23` (`0x41e5`) `= 0` | Signal `20` (`arg=0`) auf Schalter `s = 20` | `Save 4683 = 1`, `Save 4649` (`0x3b64[36]`) `= 0`, `Save 4650` (`0x3b64[37]`) `= 1`, **`Save 22..23 = 1`** |
| `TF-07` | Figur `c`: `(T, E) = (3, 250)`, synthetischer Testwert `P_ware = (1, 700)` | Kauf in `MARCHAND.IO` (`L_0062f`) | Write 1: `Save 478+2c = 1`, Write 2: `Save 3993+2c = 550` |
| `TF-08` | Figur `c`: `(T, E) = (1, 200)`, synthetischer Testwert `P_ware = (1, 500)` | Kauf in `MARCHAND.IO` (`L_0062f`) | `dirb(0x15) = 1` (Deckungs-Gate verfehlt), **0 Gold-Writes** |
