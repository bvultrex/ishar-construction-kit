# Ishar 1 — Vertrag für Dialoge und Quest-Flags (`TEXTIN.IO`, `MESSAGE.IO`, `GEREN.IO`, `INTMAIS.IO`, statisch)

- **Geltungsbereich:** Vollscan aller `99` entpackten Ishar-1-`.IO`-Listings des lokalen DOS-Profils. Keine Aussage über andere Editionen oder Plattformen.
- **Evidenzskala:** `known` (direkt aus entpacktem ALIS-Bytecode und Save-I/O belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Regeln & Abnahmegrenze:** Rein statische Analyse; strikte **Ishar-1-SAV-Schreibsperre**; keine Originaltexte, keine Namen, keine Stammdatenwerte — ausschließlich Adressen, NPC-ID-/Dialog-Konstanten und Save-Writes.

---

## 0. Architektur & Quellen (`known`)

Ishar 1 besitzt **zwei getrennte Dialog-Ausgabe-Skripte**:

| Skript | SHA-256 (≤12 Z.) | ALIS-ID | Aufrufer | Rolle |
|---|---|---|---|---|
| `TEXTIN.IO` | `d1f987bc6e74` | `0x002f` | `INTMAIS.IO`, `ITAVERNE.IO`, `MARCHAND.IO`, `STAGE.IO` | Innenraum-/Gebäude-Dialoge (`TEXTIND.IO` `5120c8885e52`, `TEXTINE.IO` `a1c22e5de16e`, `TEXTINI.IO` `fc00ad2340d2` identisch `0x002f`); einziger direkter Quest-Write `0x41e4 = 1` + Signal `24` (NPC `27`) |
| `MESSAGE.IO` | `38c1082c5901` | `0x000e` | `GEREN.IO`, `MAIN.IO` | 3D-Welt-NPC-Dialoge & Meldungen; direkte Item-Übergaben `-59` und `-61` auf den Maus-Zeiger (`0x1506`/`0x403a`) |
| `GEREN.IO` | `60405e4537ab` | — | `MAIN.IO` | Welt-NPC-Kontakt- & Geschenk-/Bestechungs-Dispatcher (`0x3728` / `0x22f2` → `MESSAGE.IO`) |
| `INTMAIS.IO` | `0bf4b5872c98` | — | `MAIN.IO` | Gebäude-Innenraum-Logik (`0x41e4`, NPC-`27`-Übergabe, Goldabzug `P_haus`, Giftfalle `0x3efe` → `0x1658 = 5`, `TEXTIN.IO`) |
| `FRISE.IO` | `3bd158963fda` | `0x0004` | `MAIN.IO` | Item-/Gold-Übergabe an Welt-NPC (`L_04151`/`L_05920`/`L_0596e` → `0x3728`), NPC-Rekrutierung (`L_0100d`, Bypass NPC `27`) |
| `SOURIS.IO` | `2bbc1362e2f8` | — | `MAIN.IO` | Welt-Übergabepfad Code `32` (`0x2339 == 1`, `0x22f2[n] == 23` → `-65`) & Code `31` → Signal `26` (`MORGU.IO` `aca38f9816d7`) |

Weitere belegte Referenzskripte: `MAIN.IO` (`27c5834de005`), `DPLT.IO` (`75182e25511b`), `GERDEP.IO` (`8b3f93c1acf8`), `ITAVERNE.IO` (`f3bed78c5fb9`), `MARCHAND.IO` (`77db63b52c23`), `STAGE.IO` (`1b5f4b5ce722`), `MONSTRE.IO` (`504436efd520`), `TELEP.IO` (`c4f6ea8f4519`), `PCAVE.IO` (`b190ee04ebc6`), `PARAM.IO` (`f42ea12ceffa`).

---

## 1. Dialog-Einstieg, Gates und Erstkontakt-Writes (`known`)

### 1.1 Welt-NPC-Dialog per Kontakt (`GEREN.IO` `60405e4537ab`, `0x00049..0x00384`)

- **Auslöser:** Automatischer **Kontakt** (kein Klick erforderlich), sobald die Party orthogonal angrenzend vor dem NPC steht und ihn ansieht.
- **Gates (alle erforderlich):**
  1. **Zone (`0x00049`):** `0x3910[n] == 0x1508` (`Save 4033 + n == Save 8..9`).
  2. **NPC-HP & Timer (`0x00059`):** `0x1b22[n] > 0` (`Save 1728 + 2n`), `0x1c3e[n] == 0` (`Save 2008 + 2n`), `0x1ccc[n] == 0` (`Save 2148 + 2n`).
  3. **Abstand (`0x00151..0x00197`):** `|dx| < 2 && |dy| < 2 && (dx == 0 || dy == 0)` (Manhattan-Distanz `1`).
  4. **Haltung (`0x0019b`, `0x001b7`):** `0x22f2[n] < 0` (`Save 3688 + n`) verzweigt in Kampf (`L_004eb`). Dialog erfordert **`0x22f2[n] > 0`** und transientes Abschluss-Flag `loctc(0x010a)[n] == 0`.
  5. **Blickrichtung (`0x001d1`):** Party blickt auf das NPC-Feld (`dx > 0 && dir == 2` oder `dx < 0 && dir == 4` oder `dy < 0 && dir == 1` oder `dy > 0 && dir == 3`).
  6. **Alarm `Save 4103 + n` (`0x3958`):** **Kein** Dialog-Gate (`GEREN.IO` liest `0x3958` nicht).
- **Writes beim Erstkontakt (`dirtc(0xc2)[n] == 0`, `0x00219..0x0024d`):**
  1. Spawnt `MESSAGE.IO` (`0x000e`) mit `dirb(0x0c) = 0x22f2[n]` (`Save 3688 + n`),
  2. setzt transient `dirtc(0xc2)[n] = 1` (wird bei Verlassen der Nachbarzelle in `0x00384` wieder auf `0` zurückgesetzt),
  3. schreibt **`Save 3923 + n` (`0x3728[n]`, `s8`) `= -1`**.

### 1.2 Innenraum- & Gebäude-Dialoge (`INTMAIS.IO`, `ITAVERNE.IO`, `MARCHAND.IO`, `STAGE.IO` → `TEXTIN.IO`)

- **Auslöser:** Gebäude-Eintritt aus `MAIN.IO` (automatischer `clive 0x002f`-Aufruf in `INTMAIS.IO 0x00357` für Haus-ID `dirb(0x0c) != 2`) bzw. Schaltflächen-Klick in Taverne/Händler/Training (`ITAVERNE.IO 0x0005d..0x008f3`, `MARCHAND.IO 0x00051..0x011e3`, `STAGE.IO 0x00080..0x0120c`).
- **Gates:** Keine Abstands- oder `0x22f2`-/`0x3958`-Gates; Steuerung rein über Gebäude-/Haus-ID `dirb(0x0c)` und spezifische Quest-/Gold-/Flag-Checks (siehe §2).

---

## 2. Dialog-Effekte: Writes, Gold-/Item-Übergaben, Haltungsänderungen & Signale (`known`)

| Auslöser / NPC- oder Dialog-Konstante | Skript & PC | Bedingung / Gate | Save-Writes, Übergaben & Signale (Konstanten) |
|---|---|---|---|
| **NPC `27`** (`TEXTIN` `dirb(0x0c) == 9`) | `TEXTIN.IO` `0x000a7..0x000e0` | `0x41e4 == 2 && dirb(0xe4) == 1` | **`Save 20..21` (`0x41e4`) `= 1`**; sendet **Signal `24` mit `n = 27`** an `FRISE.IO` (`0x0004`) → Bypass-Rekrutierung (ohne Vorschau/Voll-Gate/Abstimmung); danach Signal `1` an Aufrufer |
| **NPC `27`** (`INTMAIS` Haus-ID `8`) | `INTMAIS.IO` `0x001a6..0x00211` | `0x41e4 != 2 && 0x41e4 != -1`; wenn `0x41e4 == 1` | **`Save 20..21` (`0x41e4`) `= 0`**; sucht Party-Slot `s` mit `0x3908[s] == 27` → schreibt `Save 728+s` (`0x1664[s]`) `= 1`, `Save 468+2s` (`0x1542[s]`) `= 0`, `Save 4028+s` (`0x3908[s]`) `= -1`; sendet **Signal `22`** an `BUSTE.IO` (`0x0025`) |
| **Haus-ID `3` oder `4`** | `INTMAIS.IO` `0x003aa..0x00735` | Gesamtgold der Party `>= P_haus` (`0x3f12`/`0x3f10`) | Zieht **`P_haus`** anteilig von den Party-Slots (`Save 478+2s` `0x154e`, `Save 3993+2s` `0x3770`) ab; startet `TEXTIN.IO` (`dirb(0x0c) = 3`, danach `-28`). Bei `< P_haus`: `TEXTIN.IO` (`-21`), 0 Writes |
| **Haus-ID `11`** | `INTMAIS.IO` `0x0031c..0x00347` | Pro Party-Slot `s ∈ 0..4`: `Save 5036+s` (`0x3efe[s]`) `== 0` | Schreibt **`Save 718+2s` (`0x1658[s]`, `BE16`) `= 5`** (Gift) |
| **Welt-NPC mit `0x22f2[n] == 22`** | `MESSAGE.IO` `0x00138..0x0017e` | Erstkontakt `dirb(0x0c) == 22` | Spawnt `OBJET.IO` (`0x0006`): legt Item **`-59`** (`0x1506 = -59`, transient `0x403a[7] = 1`) auf den Maus-Zeiger |
| **Welt-NPC mit `0x22f2[n] == G_min`** | `GEREN.IO` `0x002dd..0x0030e` → `MESSAGE.IO` `0x01108..0x01157` | Goldgabe `0x3728[n] >= G_min` (`0 <= 0x3728[n] <= 10`) → `dirb(0x0d) = G_min` | Spawnt `OBJET.IO` (`0x0006`): legt Item **`-61`** (`0x1506 = -61`, transient `0x403a[5] = 1`) auf den Maus-Zeiger; `loctc(0x010a)[n] = 1` |
| **Welt-NPC mit `0x22f2[n] == 23`** | `SOURIS.IO` `0x006b1..0x00711` | Übergabemodus `0x2339 == 1`, gehaltener Code **`32`** | Wartet bis `FRISE.IO` `0x1506 = 0` setzt; spawnt `OBJET.IO` (`0x0006`): legt Item **`-65`** (`0x1506 = -65`, transient `0x403a[1] = 1`) auf den Maus-Zeiger |
| **Beliebiger Welt-NPC `n`** (Goldgabe) | `FRISE.IO` `L_0596e` (`0x0596e..0x05a51`) → `GEREN.IO` `0x002b4..0x0034b` | Übergabe `> 0` Gold von Akteur `dirb(0x11)` | Zieht Gold von Akteur (`0x154e`/`0x3770`) ab, addiert es auf NPC (`0x1bb0[n]`/`0x369a[n]`), schreibt **`Save 3923+n` (`0x3728[n]`) `= min(10, Summe)`**. In `GEREN.IO`: bei `0x22f2[n] <= 10 && 0x3728[n] < 0x22f2[n]` → `MESSAGE.IO` (`-1`) und **`0x3728[n] = -1`**; sonst `MESSAGE.IO` (`dirb(0x0d) = 0x22f2[n]`) + `loctc(0x010a)[n] = 1` |
| **Beliebiger Welt-NPC `n`** (Itemgabe) | `FRISE.IO` `L_04151` (`0x04151..0x0421c`) / `0x03bf2` → `GEREN.IO` `0x0034f..0x00380` | Übergabe über Zielwahl `L_05920` (`cmatent == 1`) | Schreibt **`Save 3923+n` (`0x3728[n]`) `= 20`**, legt Code in `0x20b8[n, 0]` (`Save 3128+3n`), leert Cursor/Slot. In `GEREN.IO`: wenn `0x3728[n] == 0x22f2[n]` (also `20`) → `MESSAGE.IO` (`dirb(0x0d) = 20`) + `loctc(0x010a)[n] = 1` |
| **NPC `29`** (Alchemie-Weltrezept) | `SOURIS.IO` `0x00780..0x007e7` → `MORGU.IO` `L_000a8` (`0x000ed..0x000f7`) | Code `31`, `Save 10/12 == (1011, 1000)`, `0x3a48[29] == 1` | Signal `26` → **`Save 4391..4392` (`0x3a48[29]`) `= 0`**, **`Save 3717` (`0x22f2[29]`) `= 100`** (macht NPC `29` rekrutierbar); `Save 10/12 = 0` |
| **NPC `39`** / **NPC `40`** (Haltung) | `DPLT.IO` `0x002c5` / `0x00103..0x00181` | Verfolgungsschritt (`39`) bzw. Item `-39` / `0x3ffe` (`40`) | NPC `39`: **`Save 3727` (`0x22f2[39]`) `= -41`**; NPC `40`: `0x3ffe == 1 →` `0x22f2[40] = -1, 0x3a48[40] = 0`, sonst `0x22f2[40] = -30, 0x3a48[40] = 1` |
| **Beliebiger Welt-NPC `n`** (Angriff/Provokation) | `FRISE.IO` `0x034d2..0x03538`, `0x065df` | Sichtlinien-Trigger bzw. Treffer auf NPC | `0x034d2..0x03538`: `0x22f2[n] = -10` (setzt ggf. `0x3a48[n] = 0` in `0x03438`); `0x065df`: `0x22f2[n] = -1` |

---

## 3. Quest- und Welt-Flag-Tabelle (`known`)

Alle Welt-/Quest-Flag-Adressen, die in der Save-Map bzw. im Codec nur grob oder noch ohne vollständige Setzer-/Leser-Zuordnung standen:

| Save-Offset | `MAIN` | Typ | Setzer (Skript, PC, geschriebene Werte) | Leser (Skript, PC, Wirkung) | Evidenz |
|---|---|---|---|---|---|
| **`18..19`** | `0x3ffe` | `BE16` (`u8`) | `PARAM.IO` `0x00839` (`0`); `FRISE.IO` `0x03ba4`/`0x03c0a` (`0`), `0x03d0d`/`0x03d9e` (`1` beim Anlegen von Item `-39`) | `DPLT.IO` `0x00117..0x0012a` (schaltet NPC `40` zwischen Position/Haltung A und B) | `known` |
| **`20..21`** | `0x41e4` | `BE16` (`s8`) | `MAIN.IO` `0x008ba` (`2`); `TEXTIN.IO` `0x000c8` (`1` bei `dirb(0x0c)==9`); `INTMAIS.IO` `0x001c9` (`0` nach NPC-`27`-Abgabe); `FRISE.IO` `0x0197a` (`2` bei Entlassung NPC `27`), `0x01a4a`/`0x06dcd` (`-1` bei Tod NPC `27`) | `TEXTIN.IO` `0x000b3`/`0x00bd3`/`0x00e62` (Dialogzweig & Rekrutierungs-Trigger NPC `27`); `INTMAIS.IO` `0x001a6`/`0x001bc`/`0x00250` (Haus-ID `8`/`9`-Zustand) | `known` |
| **`22..23`** | `0x41e5` | `BE16` (`u8`) | `PARAM.IO` `0x0083f` (`0`); `PCAVE.IO` `0x005f3`/`0x006a4` (`0`), `0x00625`/`0x00672` (`1`) | `GERDEP.IO` `0x00432` (aktiviert `-5`-HP-Umgebungsschaden wenn `0x3ef6[c]==0`); `ENCONT.IO` `0x00035` | `known` |
| **`26..27`** | `0x421c` | `BE16` (`u8`/`s8` offen) | `MONSTRE.IO` `0x003b8` (`odirw(0xdc)`); `TELEP.IO` `0x003ba` (`odirw(0xdc)`) | `MAIN.IO` `0x02446` (`< 3` als Abbruch-/Fortsetzungs-Gate nach Sequenz) | `known` |
| **`28..29`** | `0x421d` | `BE16` (`u8`) | `MAIN.IO` `0x017ff`/`0x019c0`/`0x01ab6` (`0`); `MONSTRE.IO` `0x00187`/`0x00198`/`0x00435` (`1`); `TELEP.IO` `0x0018a`/`0x0019b`/`0x00437` (`1`) | `MAIN.IO` `0x01806`/`0x019c7`/`0x01aed` (Synchronisations-Handshakes für `monstre.IO`/`telep.IO`) | `known` |
| **`30..31`** | `0x421e` | `BE16` (`u8`) | `MAIN.IO` `0x019da`/`0x01b00` (`1` nach `telep.IO`) | `MAIN.IO` `0x01982`/`0x01aa0` (`== 0` Einmal-Gate für `telep.IO`-Ereignis) | `known` |
| **`3923..3992`** | `0x3728[0..69]` | `70×s8` | `GEREN.IO` `0x00243`/`0x0027f`/`0x00320` (`-1`), `0x00297` (`0x22f2[n]`); `FRISE.IO` `0x03bf2`/`0x04175` (`20` bei Itemgabe), `0x05a46` (`min(10, Summe)` bei Goldgabe) | `GEREN.IO` `0x002b4..0x0035f` (Dialog-Fortschritt/Bestechungs- & Item-Abgabe-Auswertung je NPC) | `known` |
| **`4333..4472`** | `0x3a48[0..69]` | `70×BE16` | `DPLT.IO` `0x0010d`/`0x00181` (`1`), `0x00155` (`0`); `FRISE.IO` `0x03438` (`0`); `MORGU.IO` `0x000ed` (`0`) | `GERDEP.IO` `0x015b7` (`== 0` Kollision); `GEREN.IO` `0x00ef8`; `MORGU.IO` `0x00061`/`0x000a8`/`0x00102`; 16 Monster-Skripte (Aktiv-/Schlaf-Zustand) | `known` |

*(Permanente Alchemie-Schutzflags `Save 5026..5045` = `0x3eee`/`0x3ef6`/`0x3efe`/`0x3f06` sowie Tavernen-Pool `Save 5046..5165` = `0x3f18` und Tür-/Schalterflags `Save 4613..4712` = `0x3b64`/`0x3b98` sind bereits vollständig im Alchemie-, Party- und Welt-Item-Vertrag belegt.)*

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Zweigeteilte Dialog-Engine:** Ishar 1 trennt strikt zwischen Innenraum-Dialogen (`TEXTIN.IO`, `0x002f`) und 3D-Welt-NPC-Dialogen (`MESSAGE.IO`, `0x000e` über `GEREN.IO`), inklusive direkter Cursor-Item-Übergaben (`-59`, `-61`) innerhalb von `MESSAGE.IO`.
2. **Automatischer Kontakt statt Klick-Dialog:** Welt-NPC-Dialoge starten in `GEREN.IO` automatisch bei orthogonalem Abstand `1`, Blickrichtung auf den NPC und `0x22f2[n] > 0` (ohne Klick-Menü).
3. **Pro-NPC-Bestechungs-/Geschenk-Register `0x3728[n]` (`Save 3923+n`):** Zentraler Zustand für Erstkontakt (`-1`), Goldgaben (`0..10`) und Itemgaben (`20`), ausgewertet gegen `0x22f2[n]`.
4. **Kompaktere Quest-Flag-Landschaft:** Wenige dedizierte globale Quest-Skalare (`0x3ffe`, `0x41e4`, `0x41e5`, `0x421c..0x421e`) statt des umfangreichen Ishar-2-Questflag-Blocks.

---

## 5. Statischer Kit-Abgleich (`d4fa015`, `HEAD` bleibt `bb42748`) — `known`

Geprüft nach Fetch über `refs/heads/workbench/playable-slice:refs/remotes/origin/workbench/playable-slice` ausschließlich per `git show` gegen Commit **`d4fa015`**:
- `src/lib/ishar/ishar1-save-layout.ts` dekodiert alle genannten Save-Offsets (`18..31`, `3688..3757`, `3923..3992`, `4333..4472`) als generisches `5216`-Byte-Layout (**passt**).
- `src/lib/ishar/original-tavern-dialogue.ts` bildet ausschließlich **Ishar-2-`TAVERNE`/`TEXTIND`** (`message = 100 + t`, `t ∈ 0..10`) ab. Eine Ishar-1-Laufzeit für `TEXTIN.IO`, `MESSAGE.IO`, `GEREN.IO`-Kontakt/Bestechung (`0x3728`), `INTMAIS.IO` (`0x41e4`, Haus `3/4/8/11`) oder `0x421c..0x421e` existiert im Stand `d4fa015` nicht.

---

## 6. Synthetische Testfälle (`TF-01..TF-08`)

Alle Werte rein synthetisch im `5216`-Byte-Save-Puffer (`MAIN.IO` `27c5834de005`):

| Fall | Ausgangszustand | Aktion | Erwartetes Ergebnis |
|---|---|---|---|
| `TF-01` | Welt-NPC `n` in Party-Zone, `0x1b22[n] > 0`, `0x1c3e[n] = 0`, `0x1ccc[n] = 0`, `0x22f2[n] = 22`, orthogonal angrenzend, Party blickt auf NPC, `dirtc(0xc2)[n] = 0` | `GEREN.IO`-Tick | `MESSAGE.IO` (`dirb(0x0c) = 22`) → **`Save 3923+n = -1`** (`0x3728[n]`), Item **`-59`** (`0x403a[7] = 1`) auf Cursor |
| `TF-02` | Wie `TF-01`, aber Party blickt weg (nicht Richtung NPC) | `GEREN.IO`-Tick | **0 Save-Writes**, kein `MESSAGE.IO`-Spawn |
| `TF-03` | Welt-NPC `n` mit `0x22f2[n] = G_min`, `dirtc(0xc2)[n] = 1`, `loctc(0x010a)[n] = 0` | Goldgabe `g < G_min` über `FRISE L_0596e` → `GEREN`-Tick | `FRISE` schreibt `Save 3923+n = g`; `GEREN` (`g < G_min`) startet `MESSAGE.IO` (`-1`) und setzt **`Save 3923+n = -1`** |
| `TF-04` | Wie `TF-03`, aber Goldgabe `>= G_min` | Goldgabe `G_min` → `GEREN`-Tick | `FRISE` schreibt `Save 3923+n = G_min`; `GEREN` startet `MESSAGE.IO` (`dirb(0x0d) = G_min`) → Item **`-61`** (`0x403a[5] = 1`) auf Cursor, `loctc(0x010a)[n] = 1` |
| `TF-05` | Welt-NPC `n` mit `0x22f2[n] = 20`, `dirtc(0xc2)[n] = 1`, `loctc(0x010a)[n] = 0` | Itemgabe über `FRISE L_04151` → `GEREN`-Tick | `FRISE` schreibt **`Save 3923+n = 20`** und `0x20b8[n, 0] = Code`; `GEREN` (`20 == 20`) startet `MESSAGE.IO` (`dirb(0x0d) = 20`), `loctc(0x010a)[n] = 1` |
| `TF-06` | `TEXTIN.IO` mit `dirb(0x0c) == 9`, `Save 20..21` (`0x41e4`) `== 2`, `dirb(0xe4) == 1` | Abschluss von `TEXTIN.IO` | **`Save 20..21 = 1`**, Signal `24` (`n = 27`) an `FRISE.IO` (Bypass-Rekrutierung NPC `27`) |
| `TF-07` | `INTMAIS.IO` Haus-ID `8`, `Save 20..21` (`0x41e4`) `== 1`, NPC `27` in Party-Slot `s` | Eintritt in Haus `8` | **`Save 20..21 = 0`**, `Save 728+s = 1`, `Save 468+2s = 0`, `Save 4028+s = -1`, Signal `22` an `BUSTE.IO` |
| `TF-08` | `INTMAIS.IO` Haus-ID `11`, Slot `0` mit `Save 5036 = 0` (`0x3efe[0]`), Slot `1` mit `Save 5037 = 1` | Eintritt in Haus `11` | **`Save 718..719` (`0x1658[0]`) `= 5`**, `Save 720..721` (`0x1658[1]`) unverändert |
