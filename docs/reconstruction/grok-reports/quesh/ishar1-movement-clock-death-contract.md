# Ishar 1 — Vertrag für Bewegungsschritt, Uhr, Hunger, Gift, Status und Tod (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`MAIN.IO` `27c5834de005`, `GERDEP.IO` `8b3f93c1acf8`, `FRISE.IO` `3bd158963fda`, `DEAD.IO` `2f87c8f124cd`). Keine Aussage über andere Editionen oder Plattformen.
- **Abnahmegrenze:** Rein statische Bytecode- und Save-Layout-Analyse. Es gilt eine strikte **Ishar-1-SAV-Schreibsperre**; es wurden keine Spielstände geschrieben und keine native Laufzeit-Abnahme durchgeführt.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode und Save-Sequenz belegt), `suspected` (strukturell nahegelegt, nicht vollständig isoliert), `unknown` (nicht statisch belegt).
- **Wortformat im Save (`5216` Bytes):** 16-Bit-Wörter im Save sind Big-Endian (`BE16`); 1-Byte-`MAIN`-Skalare belegen als `BE16` zwei Save-Bytes (Nutzbyte am ungeraden Offset `off + 1`). Block-Arrays (`0x78`/`0x77`) sind 1:1 in `MAIN`-Reihenfolge abgelegt (Slot-Index `c ∈ {0..4}`).

---

## 1. Bewegung (`GERDEP.IO` `8b3f93c1acf8`, `MAIN.IO` `27c5834de005`)

**Status:** `known` (Save-Felder, Richtungsdeltas, Gates, Rollback, Hunger-Kopplung, Write-Reihenfolge).  
**Abnahmegrenze:** Rein statisch; Kartenkachel-Semantik spezieller Sondertiles (`-80`, Tür-/Gebäudetrigger) nur insoweit geprüft, wie sie `dirb(0x14)` auf `0` setzen oder die Position umschreiben.

### 1.1 Save-Felder und transiente Arbeitsvariablen

| Zweck | `MAIN`-Adresse | Save-Offset | Format / Umfang | Status |
|---|---|---|---|---|
| Party-X (pro Zone, `0..53`) | `0x137c` | `2..3` (Nutzbyte `3`) | `BE16` (1 Mem-Byte) | `known` |
| Party-Y (`0..89`) | `0x137d` | `4..5` (Nutzbyte `5`) | `BE16` (1 Mem-Byte) | `known` |
| Blickrichtung (`1` N, `2` O, `3` S, `4` W) | `0x137e` | `6..7` (Nutzbyte `7`) | `BE16` (1 Mem-Byte) | `known` |
| Zone | `0x1508` | `8..9` (Nutzbyte `9`) | `BE16` (1 Mem-Byte) | `known` |
| Gefahrenzonen-Flag (`-5 HP`-Tick) | `0x41e5` | `22..23` (Nutzbyte `23`) | `BE16` (1 Mem-Byte) | `known` |
| Gebiets-/Szene-Flag (Post-Step) | `0x41e6` | `24..25` (Nutzbyte `25`) | `BE16` (1 Mem-Byte) | `known` |
| Post-Step-Reset-Array (`3` Bytes) | `0x3d54[0..2]` | `4778..4780` | `3 × u8` | `known` |
| Globales X (`54 * ((Zone mod 10) - 1) + X`) | `0x3646` | nicht im Save | `u16` transient | `known` |
| Kandidaten-Koordinate `(X', Y')` | `0x3fd0` / `0x3fd1` | nicht im Save | `2 × u8` transient | `known` |

### 1.2 Bewegungsbefehle und Richtungsdeltas (`GERDEP.IO 0x004c7..0x00bdf`)

Eingaben (Tastaturkanal `MAIN 0x4267` `1..6` oder Navigationspfeile per Maus) setzen den lokalen Befehlscode `dirb(0x11)` und rufen `L_0049e`:

| `dirb(0x11)` | Befehl | Blickrichtung `1` (N) | `2` (O) | `3` (S) | `4` (W) | Kollisionsprüfung |
|---|---|---|---|---|---|---|
| `1` | Vorwärts | `Y - 1` (`Y > 0`) | `X + 1` (`L_00934`) | `Y + 1` (`Y < 89`) | `X - 1` (`L_00a8a`) | ja (`L_00c38`) |
| `2` | Rückwärts | `Y + 1` (`Y < 89`) | `X - 1` (`L_00a8a`) | `Y - 1` (`Y > 0`) | `X + 1` (`L_00934`) | ja (`L_00c38`) |
| `5` | Seitwärts links | `X - 1` (`L_00a8a`) | `Y - 1` (`Y > 0`) | `X + 1` (`L_00934`) | `Y + 1` (`Y < 89`) | ja (`L_00c38`) |
| `9` | Seitwärts rechts | `X + 1` (`L_00934`) | `Y + 1` (`Y < 89`) | `X - 1` (`L_00a8a`) | `Y - 1` (`Y > 0`) | ja (`L_00c38`) |
| `4` | Drehen links | `1 → 4` | `2 → 1` | `3 → 2` | `4 → 3` | nein (`L_0167b`) |
| `8` | Drehen rechts | `1 → 2` | `2 → 3` | `3 → 4` | `4 → 1` | nein (`L_0167b`) |

- **Zonen-Rollover entlang X:**
  - `L_00934` (`X + 1`, Grenze `0x3646 < 323`): erhöht `0x3646` vorab; bei `0x3646 mod 54 == 0` wird `Zone` (`0x1508`) um `+1` erhöht und `X` (`0x137c`) auf `-1` (sodass `X + 1 = 0`) gesetzt.
  - `L_00a8a` (`X - 1`, Grenze `0x3646 > 0`): verringert `0x3646` vorab; bei `0x3646 mod 54 == 53` wird `Zone` (`0x1508`) um `-1` verringert und `X` (`0x137c`) auf `54` (sodass `X - 1 = 53`) gesetzt.

### 1.3 Gates und Sperren

1. **Hauptschleifen-Gate (`GERDEP.IO 0x00038`, `0x00045`):** Läuft nur bei `MAIN 0x399e == 0` (kein Gebäude-/Sondermodus) und `MAIN 0x426b == 0`.
2. **Vor-Gate `L_0049e` (`0x0049e..0x004c6`):** Sofortiger `cret` (0 Positions-Writes), wenn **mindestens eine** Bedingung gilt:
   - `MAIN 0x137f == 1` (Charakterbogen offen),
   - `MAIN 0x1506 != 0` (Objekt am Cursor gehalten),
   - `MAIN 0x399e == 1` (Gebäude-/Sondermodus aktiv),
   - `MAIN 0x426e == 1` (globales Sperrflag).
3. **Kartengrenzen:** `Y > 0` (Nord), `Y < 89` (Süd), `0x3646 < 323` (Ost), `0x3646 > 0` (West).
4. **Kollisions-Gate `L_00c38` (`0x00c38..0x0167a`, setzt `dirb(0x14) = 0` bei Sperre):**
   - **Schlaf/Lähmung (`0x00c42..0x00c83`):** Mindestens **ein** lebender Slot (`0x3908[c] != -1 && 0x1542[c] > 0`) muss `0x15ec[c] == 0` haben; haben alle lebenden Mitglieder `0x15ec[c] != 0`, ist die Bewegung gesperrt (`dirb(0x14) = 0`).
   - **Kartenkachel / Wände / Gebäude (`0x00c84..0x011d4`):** Zielkachel `dirb(0x12)` aus `MAIN 0x234a` (gerade Zone) bzw. `MAIN 0x0080` (ungerade Zone). Jeder negative Kachelwert `< 0` blockiert (`dirb(0x14) = 0`; `-25..-1` kann zusätzlich Gebäudeeintritt per `csend 17` auslösen; `-80` Sonder-Teleporter).
   - **Richtungs-/Tür-Barrieren (`0x011d5..0x0139b`):** `switch` auf aktueller Kachel `dirb(0x13)` (`46..52` u. a.), prüft Wand-/Türdurchgang nach Richtung.
   - **Entitäten / Gegner (`0x01589..0x01628`):** Ein lebender Akteur (`0x1b22 > 0`) in derselben Zone (`0x3910 == Zone`) auf `(0x3fd0, 0x3fd1)` mit `0x3a48 == 0` und `0x22f2 < 0` blockiert, sobald mindestens ein aktives Gruppenmitglied (`0x1664[c] != -1`) `0x1604[c] == 0` hat.
   - **Türen-/Hindernis-Array (`0x01629..0x0167a`):** Falls `MAIN 0x41e7 != 1`, blockiert jeder der 50 Einträge `0..49` mit Koordinatenmatch (`0x3c00`/`0x3c34`) und Status `0x3b64 == 0`.

### 1.4 Blockierter Schritt: Positions-Writes vs. Hunger

- **Positions-Writes:** **0 persistente Writes (`known`).** Bei `L_00934` (`X + 1`) und `L_00a8a` (`X - 1`) wird ein vorab ausgelöster Zonen-Rollover im Fehlerzweig (`L_00a67` bzw. `L_00bbd`) exakt auf Ausgangs-`Zone`, Ausgangs-`X` und Ausgangs-`0x3646` zurückgerollt.
- **Zählt ein blockierter Schritt für Hunger? Ja (`known`).** In `GERDEP.IO 0x00212..0x002d4` wird der Hunger-Zähler direkt nach `L_0049e` für jedes `dirb(0x11) ∈ {1, 2, 5, 9}` ausgeführt, unabhängig davon, ob `L_0049e` am Vor-Gate abgebrochen oder in `L_00c38` blockiert wurde (`dirb(0x11)` wird erst bei `0x002cf` genullt). Drehungen (`4`, `8`) zählen **nicht**.

### 1.5 Write-Reihenfolge eines erfolgreichen Schritts (`known`)

1. **Translation Y (`0x0055e..0x00933`):** `0x137d` (`Save 4..5`) `± 1` → `L_0167b`.
2. **Translation X (`L_00934` / `L_00a8a`):** ggf. `0x1508` (`Save 8..9`) `± 1` und `0x137c` (`Save 2..3`) auf Randwert → `0x137c` `± 1` → `0x3646` (transient) → `L_0167b`.
3. **Drehung (`4` / `8`):** `0x137e` (`Save 6..7`) neu → `L_0167b` (ohne `L_00c38`).
4. **Post-Step `L_0167b` (`0x0167b..0x01bae`):** weckt Typ-33-Entitäten, setzt `0x3d54[0..2] = 0` (`Save 4778..4780`), aktualisiert bei bestimmten Koordinaten `0x41e6` (`Save 24..25`).
5. **Nach Rückkehr aus `L_0049e` (nur `{1, 2, 5, 9}`):** Hunger-/Verhungerns-Update auf `0x16bc[c]` (`Save 773+c`) bzw. `0x1542[c]` (`Save 468+2c`).
6. **Nächster `FRISE`-Loop-Durchlauf:** Bei geändertem `X` oder `Y` läuft `L_00a37` (Stufe-2-Tod-Aufräumen, siehe §4).

---

## 2. Uhr, Hunger, Mental und Regeneration (`GERDEP.IO` `8b3f93c1acf8`, `FRISE.IO` `3bd158963fda`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; keine native Frame-Timing-Messung unter DOS.

### 2.1 Spieluhr

- **Keine Spieluhr im Save (`known`):** Ishar 1 besitzt **keine** persistenten Uhr-, Stunden-, Tages- oder Tick-Felder im `5216`-Byte-Save (im Gegensatz zu Ishar 2 mit Tick/Stunde/Tag). Zeitabhängige Effekte laufen ausschließlich über:
  - schrittgezählte Zähler (`GERDEP.IO` Hunger `dirb(0x1b)`/`dirb(0x1c)`),
  - transiente Frame-Zähler (`FRISE.IO` Gift `locw(0x0106)`, `GERDEP.IO` Gefahrenzone `dirb(0x2d)`),
  - den periodischen ALIS-Interrupt in `FRISE.IO` (`0x07e42`, Status-Timer).

### 2.2 Hunger und Verhungern (`GERDEP.IO 0x00212..0x002d4`)

- **Save-Felder:** Sättigung `0x16bc[c]` (`Save 773 + c`, `u8`), Konstitution `0x168c[c]` (`Save 748 + c`, `u8`), Klasse `0x1664[c]` (`Save 728 + c`, `s8`), HP `0x1542[c]` (`Save 468 + 2c`, `BE16`).
- **Takt:** Jeder Versuch mit `dirb(0x11) ∈ {1, 2, 5, 9}` (inkl. blockierter Schritte, exkl. Drehungen) inkrementiert den transienten Zähler `dirb(0x1b)`. Bei `dirb(0x1b) == 5`:
  1. `dirb(0x1b) = 0`,
  2. `dirb(0x1c) += 1`; falls `dirb(0x1c) >= 30`, Reset `dirb(0x1c) = 0`,
  3. Schleife `c = 0..4`: wenn `0x1664[c] != -1` und `(dirb(0x1c) mod 0x168c[c]) == 0`:
     - falls `0x16bc[c] > 0`: `0x16bc[c] -= 1` (`Save 773 + c`),
     - sonst falls `0x1542[c] > 0`: `0x1542[c] -= 1` (`Save 468 + 2c`, Verhungern; Tod bei `0` greift im nächsten `FRISE`-Frame über `L_06c57`).

### 2.3 Mental (`0x16b4`, `Save 768 + c`) und passive Regeneration

- **Mental pro Schritt/Tick:** **Kein Drain und keine Regeneration (`known`).** Weder `GERDEP.IO` noch `FRISE.IO` verändern `0x16b4[c]` beim Gehen oder Warten; Änderungen erfolgen nur ereignisbasiert (z. B. Taverne, Zauber/Items).
- **Passive HP-/Mental-Regeneration:** **Nein (`known`).** Weder Schritte noch Ticks regenerieren HP oder Mental passiv. Einzige Ausnahme ist aktiver Unverwundbarkeits-Timer `0x39ae[c] != 0`, bei dem `FRISE.IO 0x06cb5` `0x1542[c]` auf `0x155a[c]` (`maxHP`) zurücksetzt.
- **Umgebungs-Schaden (`GERDEP.IO 0x00432..0x00497`):** Ist `MAIN 0x41e5 != 0` (`Save 22..23`), zählt `dirb(0x2d)` pro `GERDEP`-Frame hoch; bei `25` wird für jeden lebenden Slot (`0x3908[c] != -1 && 0x1542[c] > 0`) mit Schutzflag `0x3ef6[c] == 0` (`Save 5031 + c`) `0x1542[c] -= 5` abgezogen.

---

## 3. Gift und Status-Timer (`FRISE.IO` `3bd158963fda`)

**Status:** `known` (Gift-Tick, alle 8 persistenten Status-Timer, Löschung und Icon-IDs).  
**Abnahmegrenze:** Rein statisch; exakte Echtzeitdauer pro ALIS-Frame ist host-/DOS-taktabhängig.

### 3.1 Gift-Tick (`FRISE.IO 0x00958..0x009d1`)

- **Save-Felder:** Giftstärke `0x1658[c]` (`Save 718 + 2c`, `BE16`), HP `0x1542[c]` (`Save 468 + 2c`, `BE16`), NPC-ID `0x3908[c]` (`Save 4028 + c`, `s8`).
- **Takt:** Transiente Variable `locw(0x0106)` wird in der `FRISE`-Hauptschleife pro Frame um `-1` dekrementiert. Bei `0`:
  1. Für `c = 0..4`: wenn `0x3908[c] != -1` und `0x1658[c] != 0`:
     - **Schaden:** `0x1542[c] -= 0x1658[c]`,
     - **Unterlauf-Clamp & Löschung:** falls `0x1542[c] < 0`, setzt `FRISE` `0x1542[c] = 0` und `0x1658[c] = 0`.
  2. Reset `locw(0x0106) = 250`.
- **Icon:** Gift klingt nicht zeitbasiert ab, sondern nur durch Heilung (Item/Zauber) oder Tod (`L_06dbe` nullt `0x1658[c]` und räumt Status-Icons auf).

### 3.2 Status-Timer (`FRISE.IO 0x07e42..0x08043`, periodischer ALIS-Interrupt über `ret_offset`)

Der periodische Hintergrund-Handler läuft pro Slot `c = 0..4` in exakt dieser Write-Reihenfolge:

| Schritt | `MAIN`-Feld | Save-Offset | Dekrement-Regel | Wirkung bei `== 0` | Status |
|---|---|---|---|---|---|
| 1 | `dirtc(0x44)[c]` | transient | `-1` falls `!= 0` | `cerasen(8 + c)` | `known` |
| 2 | `0x161c[c]` | `668 + 2c` (`BE16`) | falls `mod 10000 != 0`: `-1`, sonst `= 0` | entfernt Icons `4`, `5`, `6` | `known` |
| 3 | `0x15ec[c]` | `628 + 2c` (`BE16`) | `-1` falls `!= 0` (Schlaf/Lähmung; sperrt Bewegung) | entfernt Icon `26` | `known` |
| 4 | `0x164c[c]` | `708 + 2c` (`BE16`) | `-1` falls `!= 0` (Blindheit; schwärzt Sicht falls alle blind) | entfernt Icon `22` | `known` |
| 5 | `0x15f8[c]` | `638 + 2c` (`BE16`) | `-1` falls `!= 0` | entfernt Icon `24` | `known` |
| 6 | `0x1604[c]` | `648 + 2c` (`BE16`) | `-1` falls `!= 0` (beeinflusst Entitäts-Durchgang) | entfernt Icon `12` | `known` |
| 7 | `0x1628[c]` | `678 + 2c` (`BE16`) | `-1` falls `!= 0` | entfernt Icon `27` | `known` |
| 8 | `0x1640[c]` | `698 + 2c` (`BE16`) | `-1` falls `!= 0` (Mentalschild) | entfernt Icon `28` | `known` |
| 9 | `0x39ae[c]` | `4183 + 2c` (`BE16`) | `-1` falls `!= 0` (Unverwundbarkeit / `HP = maxHP`) | entfernt Icon `30` | `known` |

---

## 4. Tod und Game Over (`FRISE.IO` `3bd158963fda`, `MAIN.IO` `27c5834de005`, `DEAD.IO` `2f87c8f124cd`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; Verhalten des `BUSTE`-Skripts nach Empfang von Signal `22` ist hier nicht über den Save-Vertrag hinaus dokumentiert.

### 4.1 Zweistufiger Tod (`L_06c57` → `L_00a37` / `L_00a76` / `L_06dbe`)

Der Tod ist in Ishar 1 **zweistufig**:

1. **Stufe 1 — Sofort-Tod (`FRISE.IO L_06c57`, `0x06ca2..0x06d7a`):**
   - **Bedingung & Takt:** Läuft in jedem `FRISE`-Frame, sobald sich `0x1542[c]` vom Cache unterscheidet und `0x1542[c] <= 0 && 0x1664[c] != -1`.
   - **Aktion (`L_06dbe`):**
     - Falls `0x3908[c] == 27`: `MAIN 0x41e4 = -1` (`Save 20..21`).
     - Nullt Hand-Panel-Caches (transient), Slot-Flags `0x3eee`/`0x3ef6`/`0x3efe`/`0x3f06` (`Save 5026/5031/5036/5041 + c`) und vorbereitete Rune `0x3ee6` (`Save 5021 + c`).
     - Nullt Status/Timer `0x1610` (`Save 658 + 2c`), `0x1658` (`Save 718 + 2c`), `0x15ec` (`Save 628 + 2c`), `0x164c` (`Save 708 + 2c`).
     - **Nullt XP:** `0x1536[c] = 0` (`Save 458 + 2c`).
     - Entfernt `c + 1` aus dem 5×5-Formationsraster `0x364c` (`Save 3758..3782`, Wert `0`).
     - Sendet Signal `22` an `BUSTE`.
   - **Bleibt in Stufe 1 erhalten:** `0x1664[c]` (Klasse), `0x3908[c]` (NPC-ID), Gold (`0x154e`/`0x3770`), Inventar (`0x1568`), Stapel (`0x3e22`).

2. **Stufe 2 — Verzögertes Slot-Aufräumen (`FRISE.IO L_00a37 → L_00a76`, `0x009d7..0x00af5`):**
   - **Bedingung & Takt:** Läuft in der `FRISE`-Hauptschleife, sobald sich `X` (`0x137c`) oder `Y` (`0x137d`) gegenüber dem Cache `dirb(0x8a/0x8b)` ändert **oder** `MAIN 0x399e == 1` (Gebäude-/Sondermodus). Für jeden Slot `c = 0..4` mit `0x1542[c] <= 0 && 0x1664[c] != -1`:
   - **Write-Reihenfolge (`L_00a76`):**
     1. `0x1542[c] = 0` (`Save 468 + 2c`, HP),
     2. `0x3908[c] = -1` (`Save 4028 + c`, NPC-ID),
     3. `0x1664[c] = -1` (`Save 728 + c`, Klasse),
     4. `0x154e[c] = 0` (`Save 478 + 2c`, Gold-k),
     5. `0x3770[c] = 0` (`Save 3993 + 2c`, Gold-u),
     6. erneuter Aufruf von `L_06dbe`.
   - **Bleibt auch nach Stufe 2 erhalten:** Inventar `0x1568` (`Save 498 + 26c + 2k`) und Stapel `0x3e22` (`Save 4971 + 10c + j`) werden **nicht** genullt.

### 4.2 Game Over (`FRISE.IO 0x06d4d..0x06d7a` → `MAIN.IO L_030b7` → `DEAD.IO`)

- **Prüfung:** Direkt nach `L_06dbe` in Stufe 1 prüft `FRISE`, ob mindestens ein Slot `c ∈ {0..4}` `0x1542[c] > 0` hat.
- **Auslösung:** Bei `0` lebenden Mitgliedern sendet `FRISE` `csend n=0, 0, 18` an `MAIN` und geht in `csleep`.
- **Ablauf in `MAIN L_030b7` (`0x030b7..0x0327a`):** Entlädt aktive Spielskripte, setzt transiente UI-Zustände zurück, startet `DEAD.IO` (`2f87c8f124cd`, Todesbildschirm, `0x00018..0x00023`), wartet auf Eingabe und springt danach zurück zu `L_00847` (Titel/Neustart).
- **Save-Writes beim Game Over:** **0 (`known`).**

---

## 5. Unterschiede zu Ishar 2 (`known`)

1. **Keine Spieluhr:** Ishar 1 hat keine persistenten Uhr-/Stunden-/Tages-/Tick-Save-Felder; Ishar 2 führt Tick/Stunde/Tag inkl. Rollover im Save.
2. **Kein schritt-/tickbasiertes Mental-Drain und keine passive Regeneration:** In Ishar 1 bleiben Mental (`Save 768 + c`) und HP beim Gehen/Warten unverändert (außer Verhungern, Gift, Gefahrenzone `0x41e5` oder Unverwundbarkeits-Timer `0x39ae`).
3. **Hunger-Takt:** Ishar 1 zählt 5 Übersetzungsversuche (`{1, 2, 5, 9}`, **inkl.** blockierter Schritte), inkrementiert einen 0..29-Zähler und prüft `counter mod Konstitution == 0`; Verhungern zieht `-1 HP`.
4. **Gift-Takt:** Ishar 1 nutzt einen transienten 250-Frame-Countdown in `FRISE.IO` (`locw(0x0106)`) statt Uhr-Ticks und löscht Gift erst bei `HP < 0` (Clamp auf `0`), Heilung oder Tod.
5. **Zweistufiger Tod — Feldunterschiede:** Wie Ishar 2 zweistufig (`L_06c57`/`L_06dbe` → `L_00a37`/`L_00a76` bei X/Y-Wechsel oder `0x399e == 1`), aber in Ishar 1 nullt bereits Stufe 1 die XP (`0x1536 = 0`) und Stufe 2 belässt Inventar (`0x1568`) und Stapel (`0x3e22`) unberührt.
6. **X-Zonenwechsel in `GERDEP.IO`:** Ishar 1 speichert Zonen-X (`0..53`) getrennt vom transienten Global-X (`0x3646`, `0..323`) und rollt bei blockiertem Zonenübergang `Zone` und `X` explizit zurück.

---

## 6. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show d4fa015:<pfad>` geprüft; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statische Inspektion; keine Builds, keine Tests, keine native Abnahme.

- **Vorhanden für Ishar 1:** `src/lib/ishar/ishar1-save-layout.ts` (leitet das `5216`-Byte-Save-Layout mit 107 Feldern direkt aus `MAIN.IO` `27c5834de005` ab und liest Skalare/Blöcke).
- **Fehlend für Ishar 1:** Keine Laufzeit-Abbildung für Ishar-1-Bewegung (`GERDEP.IO`), Hunger/Verhungern, Gift-Tick (`FRISE.IO`), Status-Timer (`0x07e42`), zweistufigen Tod (`L_06c57`/`L_00a37`/`L_00a76`/`L_06dbe`) oder Game Over (`MAIN L_030b7`). Die übrigen `original-*`-Laufzeitmodule im Kit bilden Ishar-2-Mechaniken und DOS-VM-Bausteine ab.

---

## 7. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle beziehen sich auf einen synthetischen `5216`-Byte-Save-Puffer im Layout von `MAIN.IO` `27c5834de005` (rein statische Spezifikation, keine Ausführung gegen Original-Saves):

1. **TF-01 — Erfolgreicher Vorwärtsschritt Nord (`dirb(0x11) = 1`, Blick `1`):**
   - *Vorbedingung:* `Save 3 = 10`, `Save 5 = 20`, `Save 7 = 1`, `Save 9 = 1`; freie Zielkachel `(10, 19)`; mindestens ein lebender Slot mit `Save 628+2c == 0`; `0x137f == 0`, `0x1506 == 0`, `0x399e == 0`, `0x426e == 0`.
   - *Erwartung:* `Save 5` wird `19`; `Save 4778..4780` wird `0, 0, 0`; `Save 3`, `Save 7`, `Save 9` unverändert.
2. **TF-02 — Ost-Zonenwechsel (`X = 53 → 0`, `Zone = 1 → 2`):**
   - *Vorbedingung:* `Save 3 = 53`, `Save 5 = 20`, `Save 7 = 2`, `Save 9 = 1`, `0x3646 = 53`, Zielkachel in Zone `2` `(0, 20)` begehbar.
   - *Erwartung:* `Save 9` wird `2`, `Save 3` wird `0`, `0x3646` wird `54`. Bei blockierter Zielkachel in Zone `2`: Rollback auf `Save 9 = 1`, `Save 3 = 53`, `0x3646 = 53` (0 Netto-Positions-Writes).
3. **TF-03 — Lähmungs-Gate (`0x15ec`) + Hunger-Zählung bei blockiertem Schritt:**
   - *Vorbedingung:* Alle lebenden Slots haben `Save 628+2c = 5`; `dirb(0x1b) = 4`, `dirb(0x1c) = 0`, Slot `0` aktiv mit `Save 748 = 1`, `Save 773 = 10`. Eingabe `dirb(0x11) = 1`.
   - *Erwartung:* `L_00c38` blockiert (`dirb(0x14) = 0`), 0 Positions-Writes; **trotzdem** greift der Hunger-Block: `dirb(0x1b)` wird `0`, `dirb(0x1c)` wird `1`, `Save 773` sinkt auf `9`.
4. **TF-04 — Drehung zählt nicht für Hunger:**
   - *Vorbedingung:* `Save 7 = 1`, `dirb(0x1b) = 4`, Eingabe `dirb(0x11) = 8` (Drehen rechts).
   - *Erwartung:* `Save 7` wird `2`; `dirb(0x1b)` bleibt `4`, `Save 773+c` unverändert.
5. **TF-05 — Verhungern (`Save 773+c == 0`) → HP-Verlust:**
   - *Vorbedingung:* Slot `0` aktiv, `Save 748 = 1`, `Save 773 = 0`, `Save 468..469 = 3`, `dirb(0x1b) = 4`. Eingabe `dirb(0x11) = 1`.
   - *Erwartung:* `Save 773` bleibt `0`, `Save 468..469` sinkt auf `2`; `Save 768` (Mental) unverändert.
6. **TF-06 — Gift-Tick mit Unterlauf-Clamp und Löschung:**
   - *Vorbedingung:* Slot `0` aktiv (`Save 4028 != -1`), `Save 468..469 = 4`, `Save 718..719 = 6`, `locw(0x0106) = 0`.
   - *Erwartung:* `Save 468..469` wird `0` (geclampt von `-2`), `Save 718..719` wird `0`, `locw(0x0106)` wird `250`.
7. **TF-07 — Zweistufiger Tod (Stufe 1 → Schritt → Stufe 2) mit Inventar-Erhalt:**
   - *Vorbedingung:* Slot `0` (lebend, `HP = 10`) und Slot `1` (`HP = 0`, `Save 729 != -1`, `Save 4029 != -1`, `Save 460..461 = 500` [XP], `Save 480..481 = 10` [Gold-k], `Save 3995..3996 = 5` [Gold-u], `Save 524..525 = 7` [Inventar], `Save 4981 = 3` [Stapel], Rasterwert `2` in `Save 3758..3782`).
   - *Erwartung Stufe 1 (`L_06c57`/`L_06dbe`):* `Save 460..461` (XP) wird `0`, Rasterwert `2` wird `0`, Flags/Timer (`5022/5027/5032/5037/5042`, `660/720/630/710`) werden `0`; `Save 729` (Klasse), `Save 4029` (NPC-ID), Gold, Inventar und Stapel bleiben erhalten.
   - *Erwartung Stufe 2 (nach `X`- oder `Y`-Schritt bzw. `0x399e = 1`):* `Save 470..471 = 0`, `Save 4029 = -1`, `Save 729 = -1`, `Save 480..481 = 0`, `Save 3995..3996 = 0`; **Inventar (`Save 524..525 = 7`) und Stapel (`Save 4981 = 3`) bleiben unverändert.**
8. **TF-08 — Game Over (0 Lebende):**
   - *Vorbedingung:* Nur Slot `0` aktiv, `HP` fällt auf `0`.
   - *Erwartung:* Nach `L_06dbe` erkennt `FRISE` `0` Slots mit `HP > 0`, sendet Signal `18` an `MAIN` (`L_030b7`), `DEAD.IO` startet; **0 Save-Writes**.
