# Ishar 2 – Statischer Vertrag: Begleiter-Rekrutierung in `TAVERNE.IO` & `FRISE.IO` (gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `TAVERNE.IO` (`ea315973f218`, `L_0091e`–`0x00b40`) und `FRISE.IO` (`27117c124caf`, Signal `24` → `L_01240`–`0x01a93`, `L_02151`–`0x0259a`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Original-Charakterwerte, keine Originaltexte.

---

## 1. Einstieg, Kandidaten-Pool, Platz-Prüfung & Kosten (`known`)

### 1.1 Menü-Einstieg & Kandidaten-Auswahl (`TAVERNE.IO L_0091e`–`0x00b40`)
- Im Tavernen-Hauptmenü (`0x00131`) ruft Aktion **`odirb(0x12) == 4`** (`0x00177`) `L_0091e` auf (Meldungs-ID `-31` bei `0x00963`, Porträts über `BUSTE.IO` `0x0013` / `BUSTE2.IO` `0x0090`).
- **Kandidaten-Pool:** `MAIN 0x4ca0` (**Save `8239`**, 120 Bytes = 15 Tavernen × 8 Slots, 1 Byte/Slot, `-1`/`0xff` = leer).
- Ein Linksklick auf einen belegten Pool-Slot `p ∈ 0..7` (`Save 8239 + 8*t + p != -1`) sendet **`csend n=1, 0x0006 (FRISE.IO), 24, cand`** (`0x00aa9`, mit `cand = MAIN[0x4ca0 + 8*t + p]`), setzt zuvor `MAIN[0x4c3d] = 0` (`0x009cb`) und wartet (`csleep`).

### 1.2 Kosten (`known`)
- **Komplett kostenlos:** Weder `TAVERNE.IO:L_0091e` noch `FRISE.IO:L_01240..L_02151` belasten Party-Gold. Im Gegenteil übernimmt der aufgenommene Begleiter sein eigenes NPC-Gold (`0x378a`/`0x3868`) in den Ziel-Slot.

### 1.3 Party-Platz-Prüfung & Ziel-Slot-Wahl (`known`)
- **Voll-Prüfung in `FRISE.IO` (`0x01450`, `0x014f7`):** Zählt `live_count` (`odirb(0x44)`) = Anzahl der Slots `c ∈ 0..4` mit **`class(c) != -1 && HP(c) > 0`**. Bei `live_count >= 5` → Party-voll-Ablehnung (`L_017c7`, Meldung `-10`).
- **Ziel-Slot-Suche in `FRISE.IO` (`0x01530`–`0x0155b`):** Wählt den **ersten** Slot `s ∈ 0..4` mit **`HP(s) == 0`** (`Save 996 + 2s`) – **nicht** `class(s) == -1`! Ein toter, noch besetzter Slot (`HP == 0, class != -1`) zählt nicht zu `live_count` und wird bei Aufnahme überschrieben.
- **Schleifenende in `TAVERNE.IO` (`0x00ae5`–`0x00b18`):** Nach Rückkehr aus `FRISE.IO` prüft `TAVERNE.IO`, ob noch mindestens ein Slot `c ∈ 0..4` mit `class(c) == -1` existiert; falls nein, verlässt `L_0091e` den Auswahlbildschirm.
- **Sonder-Guard Kandidat `52` (`FRISE.IO 0x01240`–`0x01291`):** Ist `cand == 52`, muss ein lebender Slot (`HP(c) > 0`) mit `Save 1476 + c == 51` in der Party sein; sonst Meldung `13` (`0x01285`) und Abbruch (`L_017d9`).

---

## 2. Abstimmungs- & Affinitäts-Regel (`FRISE.IO 0x01446`–`0x0152f`, `L_019ec`, `known`)

- **Abstimmungsberechtigt (`0x01450`, `0x019fb`):** Alle Slots `b ∈ 0..4` mit **`class(b) != -1 && HP(b) > 0`** (tote und leere Slots stimmen nicht ab).
- **Stimmwert `score(b)` (`odirtc(0x4a)`, `0x0146f`–`0x014d7`):**
  - `base = MAIN[0x4c42][race(b) - 1][race(cand) - 1]` (statische Rassen-Affinitätsmatrix `0x4c42` im RAM, nicht im Save; `race(b) = Save 1281 + b`, `race(cand) = MAIN[0x3d2e + cand]`).
  - `score(b) = base - 3 * abs(align(b) - align(cand))` (`align(b) = Save 1331 + b`, `align(cand) = MAIN[0x3fce + cand]`).
  - **Sonderregel (`0x014b9`–`0x014d7`):** Für `cand == 51` oder `cand == 52` wird `score(b)` für alle Abstimmenden fest auf **`+10`** gesetzt.
- **Zählung (`L_019ec`, `0x019ec`–`0x01a93`):**
  - `score(b) > 0` → **Ja** (`yes += 1`, Meldung `-15`),
  - `score(b) == 0` → **Enthaltung** (weder Ja noch Nein, Meldung `-14`),
  - `score(b) < 0` → **Nein** (`no += 1`, Meldung `-13`).
- **Mehrheitsregel (`0x0150c`):** **`yes >= no`** → Abstimmung **bestanden**!
  - **Unentschieden (`yes == no`)** – inkl. `0 == 0` (z. B. Alleingänger oder reine Enthaltungen) – **gilt als Zustimmung**.
  - Nur **`yes < no`** scheitert (`L_0178e`, Meldung `-11`).
- **Spieler-Bestätigung (`0x01518`–`0x0152f`):** Nach bestandener Abstimmung zeigt `L_06ee3` Meldung `-12`; bei Ablehnung durch den Spieler (`odirb(0x85) < 0`) Sprung zu `L_017d9` (0 Save-Writes).

---

## 3. Exakte Save-Writes & Ausführungsreihenfolge bei Aufnahme (`known`)

Erst nach positiver Abstimmung **und** Spieler-Bestätigung werden folgende persistente Save-Bereiche in dieser Reihenfolge beschrieben (Ziel-Slot `s ∈ 0..4`):

1. **Charakter-Kopie (`FRISE.IO L_02151`–`0x0259a`):**
   - Überträgt aus den NPC-Tabellen (`cand`) in Slot `s`: Name (`Save 936 + 10s`, 10 B), Rasse (`1281 + s`), Klasse (`1276 + s`), Level (`1291 + s`), HP (`996 + 2s`), 5 Attribute (`1296 + s`, `1301 + s`, `1306 + s`, `1311 + s`, `1316 + s`), Alignment (`1331 + s`), Gold-Tausender (`1006 + 2s`), Gold-Einer (`1026 + 2s`), Rüstung (`1336 + s`), MaxHP (`1016 + 2s`), Flag `0x4fd4` (`111 + s` = `1` falls `MAIN[0x4f4c + cand] == 2` sonst `0`), Food (`1326 + s` = `100`), Energie (`1321 + s` = `100`).
   - Nullt alle 15 Inventar-Slots `0..14` (`Save 1036 + 30s + 2i = 0`) sowie beide 27-Byte-Blöcke `0x2f18` (`Save 1341 + 27s + i = 0`) und `0x4fde` (`Save 7899 + 27s + i = 0`).
   - Schreibt die 7 klassenabhängigen Talent-Bytes (`0x4b58, 0x4c76, 0x4b68, 0x4b38, 0x4b40, 0x4b48, 0x4b50`, `0x022eb`–`0x0259a`).
2. **Charakter-ID & NPC-Pool-Deaktivierung (`0x01570`, `0x0158b`):**
   - `Save 1476 + s` (`0x2fa2`) `= cand`.
   - `Save 3261 + 2*cand` (`0x36ac`, NPC-HP) `= 0`.
3. **Abstimmungs-Malus zwischen Gegenstimmen und Befürwortern (`L_0194b`, `0x0194b`–`0x019eb`):**
   - Für jedes Paar `(a, b)` mit `score(a) < 0` und `score(b) > 0`: reduziert `Save 7356 + 5a + b` und `Save 7356 + 5b + a` (`0x4a86`) um jeweils `10`, geklemmt auf `>= 0`.
4. **Symmetrische Affinität des Neuzugangs (`0x0159a`–`0x01636`):**
   - Für jeden lebenden, besetzten Slot `a ∈ 0..4` (`class(a) != -1 && HP(a) > 0`, inkl. `a == s`):
     `aff = MAIN[0x4c42][race(a)-1][race(s)-1] - 3 * abs(align(a) - align(s))` → geschrieben in `Save 7356 + 5a + s` **und** `Save 7356 + 5s + a`.
5. **Formations-Gitter (`0x0169f`–`0x016ee`):**
   - Durchsucht `Save 7111` (`0x49e6`, 5×5 Bytes) rückwärts (`row = 4..0`, `col = 0..4`), trägt in die erste `0` den Wert `s + 1` ein.
6. **Entfernung aus Tavernen-Pool (`0x01720` → `TAVERNE.IO 0x00ad8`):**
   - `FRISE.IO` setzt `MAIN[0x4c3d] = 1` und weckt `TAVERNE.IO`; `TAVERNE.IO` schreibt **`Save 8239 + 8*t + p = -1` (`0xff`)**.

---

## 4. Ablehnungsfälle & 0-Write-Verhalten (`known`)

| Fall | Ort | Meldungs-ID | Persistente Save-Writes |
|---|---|---|---|
| Leerer Tavernen-Slot (`Save 8239 + 8t + p == -1`) | `TAVERNE 0x00a56` | keine (ignoriert) | **0** |
| Abbruch (`exit` oder Rechtsklick) | `TAVERNE 0x00a8b` | keine | **0** |
| Kandidat `52` ohne lebenden `51` in Party | `FRISE 0x01240` | `13` (`0x0012`) | **0** |
| Party voll (`live_count >= 5`) | `FRISE 0x014f7` | `-10` (`L_06f01`) | **0** |
| Abstimmung gescheitert (`yes < no`) | `FRISE 0x0150c` | `-11` (`L_06ef2`) | **0** (auch kein `L_0194b`-Malus) |
| Spieler lehnt Bestätigung ab (`odirb(0x85) < 0`) | `FRISE 0x01520` | `-12` (zuvor) | **0** |

---

## 5. Synthetische Testfälle (6 eindeutige Start-/Endzustände)

Alle Werte rein synthetisch (Beispiel-Rassenaffinität `base` als vorgegebener Eingabeparameter).

| # | Szenario | Startzustand | Eingabe | Erwarteter Endzustand |
|---|---|---|---|---|
| **T1** | Aufnahme mit 1 Figur & Gleichstand (`0 == 0`) | `c0(HP=30, align=5)`, `c1..c4` leer (`HP=0`); `cand=7` in `Save 8239+8t+0`, `base(c0,cand)=3`, `align(cand)=6` → `score(c0)=0` | Wahl Slot `p=0`, Spieler `OK` | `yes=0 >= no=0` → Aufnahme in **`s=1`**: `Save 1477=7`, `Save 3261+14=0`, `Save 1327=100`, `Save 1322=100`, `Save 7356+0*5+1=0`, `Save 7356+1*5+0=0`, `Save 7111` erhält `2`, `Save 8239+8t+0=-1` |
| **T2** | Mehrheit mit Gegenstimme → `L_0194b`-Malus | `c0(score=+6)`, `c1(score=-3)`, `c2(score=+4)`, `c3..c4` leer; `aff(c0,c1)=15`, `aff(c2,c1)=5` | Wahl `cand=8`, Spieler `OK` | `yes=2 >= no=1` → Aufnahme in `s=3`; `L_0194b`: `aff(c0,c1)=aff(c1,c0)=5` (`15-10`), `aff(c2,c1)=aff(c1,c2)=0` (`5-10` geklemmt) |
| **T3** | Toter besetzter Slot wird überschrieben | `c0(HP=20)`, `c1(HP=0, class=3)`, `c2..c4(HP=20)` → `live_count=4` | Wahl `cand=9` (`yes>=no`), Spieler `OK` | `live_count=4 < 5` → Ziel-Slot **`s=1`** (erster Slot mit `HP==0`!), `c1` wird vollständig durch `cand=9` ersetzt |
| **T4** | Ablehnung: Abstimmung gescheitert (`yes < no`) | `c0(score=+3)`, `c1(score=-2)`, `c2(score=-5)`, `c3..c4` leer | Wahl `cand=10` | `yes=1 < no=2` → Meldung `-11`, **0 Save-Writes** (weder `L_0194b`-Malus noch `Save 8239` geändert) |
| **T5** | Ablehnung: Party voll (`live_count == 5`) | `c0..c4` alle `class != -1 && HP > 0` | Wahl `cand=11` | Meldung `-10`, **0 Save-Writes** |
| **T6** | Sonderregel `cand=52` (ohne vs. mit lebendem `51`) | Party ohne lebenden `51` (bzw. mit `51` bei `HP=0`) vs. mit lebendem `51` (`HP>0`) | Wahl `cand=52` | Ohne lebenden `51`: Meldung `13`, **0 Save-Writes**. Mit lebendem `51`: alle Stimmen fest `+10`, Aufnahme bei freiem Slot & `OK` |

---

## 6. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden:**
  - `src/lib/ishar/ishar2-save-layout.ts`: deckt sämtliche benötigten Save-Offsets (`111, 936, 996, 1006, 1016, 1026, 1036, 1276..1341, 1476, 3261, 7111, 7356, 7899, 8239` sowie die Talent-Arrays) ab.
- **Konkrete Lücken gegen `f2a77b9`:**
  1. **Kein Rekrutierungs- oder Abstimmungsmodul vorhanden:** Weder `original-tavern.ts` noch ein anderes Modul in `f2a77b9` implementiert `TAVERNE L_0091e`, `FRISE` Signal `24`, die Abstimmung (`0x01446`–`0x0152f`, `L_019ec`), `L_0194b`, `L_02151` oder die Pool-Entfernung in `Save 8239`.
  2. **Statische Tabellen-Abhängigkeit (`suspected`):** Die Rassen-Affinitätsmatrix `MAIN 0x4c42` sowie die NPC-Stammdaten-Quellen (`0x2fc4`, `0x3cbe`–`0x41fc`, `0x4f4c`) liegen nicht alle im SAV, sondern werden beim Spielstart in `PARAM.IO` (`d06a65de1362`) initialisiert; ein Kit-Adapter muss diese entweder aus dem geladenen `PARAM.IO`-Modul ableiten oder als explizite Eingabe (Profil) entgegennehmen.
  3. **Zu beachtende Original-Details bei Umsetzung:** `yes >= no` (Unentschieden gewinnt), Ziel-Slot-Suche über `HP == 0` (nicht `class == -1`), `L_0194b`-Malus `-10` geklemmt auf `>= 0` nur bei erfolgreicher Aufnahme, und Sonderbehandlung für `cand ∈ {51, 52}`.
