# Ishar 2 – Statischer Vertrag: Übernachten / Ausruhen in `TAVERNE.IO` (gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `TAVERNE.IO` (`ea315973f218`, 458 Instruktionen, 99,6 % Codebytes) und `MAIN.IO` (`bfab5e917593`, Uhr-Tick `0x03faa`–`0x03fe3`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Originaltexte.

---

## 1. Einstieg, Preisformel & Zahler-Regel (`known`)

### 1.1 Menü-Einstieg (`0x0006b`–`0x0017f`)
- Im Tavernen-Hauptmenü (`L_0006b`, Meldungs-ID `-10`) wählt ein Linksklick (`MAIN[0x007a] == 1`, leerer Cursor `0x2d16 == 0`, Inventar geschlossen `0x2ab7 == 0`) bei `y ∈ [63..71]` über `odirb(0x12) = trunc(x / 80) + 1` eine von 4 Aktionen (`cswitch2` bei `0x00131`):
  - `1` = Gerücht (`L_00150`), `2` = Essen (`L_0016f`), **`3` = Übernachten / Ausruhen (`L_0016f → L_00182`)**, `4` = Rekrutieren (`L_00177`), `-1` = Verlassen (`L_00c22`).
- Es gibt genau **eine** Übernachten-/Zimmer-Variante (`odirb(0x12) == 3`); sie teilt sich den gesamten Preis-, Bestätigungs- und Zahlungscode (`L_00182`–`0x0062b`) mit Essen (`odirb(0x12) == 2`).
- **Keine Tageszeit-Sperre:** `0x4fc6` (Stunde) wird vor dem Übernachten nicht geprüft.

### 1.2 Preisformel (`0x0018d`–`0x001ea`)
- Mit Tavernenparameter `t = odirb(0x0c)` (wie bei Essen `0..14`):
  - **Übernachten (`odirb(0x12) == 3`, `0x00199`):** `price = 900 + 80 * t` (zum Vergleich Essen: `500 + 40 * t`).
  - **Normalisierung in `(0x4c9a, 0x4c98)` (`0x001bf`–`0x001e9`):**
    - Wenn `price > 1000`: `0x4c9a = 1`, `0x4c98 = price - 1000`; sonst `0x4c9a = 0`, `0x4c98 = price`.
    - **Grenzwert-Quirk (`known`, `0x001cd`):** Da `1000` nur **einmal** subtrahiert wird, ist das Paar für `t ∈ 0..13` (`900..1940`) kanonisch, erzeugt aber bei `t = 14` (`price = 2020`) das nicht-kanonische Paar `(1, 1020)`.

### 1.3 Zahler-Regel (`0x001ea`–`0x00257`, `L_00499`–`0x0062b`)
- Identisch zur bereits dokumentierten Tavernen-Mahlzeit (`L_00499`–`0x0062b`, Hilfsroutinen `L_00b41`, `L_00b6f`, `L_00bff`):
  - **Teilnehmer-Gate:** alle Slots `c ∈ 0..4` mit **`class(c) != -1`** (`MAIN 0x2e9e`, Save `1276+c`). **Kein `HP > 0`-Gate** – auch tote besetzte Slots werden in die Gesamtsumme einbezogen und zahlen mit.
  - **Zwei-Pass-Abzug:**
    - Pass 1 (`L_004bd`–`0x00576`): Jeder besetzte Slot zahlt `share = trunc(price / N)` (`L_00bff`); wer weniger hat, gibt sein gesamtes Gold (`0.000`), die Restschuld `(0x4c9a, 0x4c98)` sinkt jeweils über `L_00b6f` (inkl. Borrow).
    - Pass 2 (`L_00581`–`0x0062a`): Verbleibende Restschuld (Divisionsrest + Defizite) wird in Slot-Reihenfolge `c = 0..4` von den verbleibenden Guthaben abgebucht, bis die Schuld beglichen ist (`cjmp24 L_0062b`).

---

## 2. Zeit-/Tagesfortschritt & Party-Effekte (`known`)

### 2.1 Uhrzeit & Tageswechsel (`0x0040c`–`0x00412` + `MAIN.IO 0x03faa`–`0x03fe3`)
- **Sofort bei `OK`-Bestätigung (`odirb(0x0f) == 1`, `0x0040c`–`0x00412`):**
  1. `Save 44` (`MAIN 0x4fc6`, Stunde, BE16) `+= 7`.
  2. `Save 48` (`MAIN 0x4fca`, Tick, BE16) `= MAIN[0x4fcc] - 1` (DOS: `1000 - 1 = 999`).
  3. **Kein** direkter Überlauf/Tageswechsel in `TAVERNE.IO` selbst.
- **Beim nächsten unpausierten `MAIN.IO`-Tick (`0x03faa`–`0x03fe3`):**
  1. `Save 48` `+= 1` → `>= 1000` → `Save 48 = 0`, `Save 44 += 1` (effektiv **`+8` Stunden** insgesamt!).
  2. Falls `Save 44 >= 24`: `Save 46` (`MAIN 0x4fc8`, Tag, BE16) `+= 1`, `Save 44 -= 24`.

### 2.2 Deterministische Party-Regeneration (`L_006a1`–`0x00741`)
Läuft nach der Zahlung über alle Slots `c = 0..4`, **nur wenn `HP(c) > 0`** (`MAIN 0x2d5c`, Save `996+2c`; kein `class != -1`-Check; tote Figuren mit `HP <= 0` bleiben komplett unberührt):
1. **Food (`Save 1326 + c`, `0x2ef6`, `0x006b5`–`0x006d7`):** `Food(c) += 15`; falls `Food(c) > 100` → `100`.
2. **Energie-/Ausdauer-Balken (`Save 1321 + c`, `0x2eee`, `0x006d8`–`0x00717`):** falls `val > 50` → `100`, sonst `val += 50` (mit redundantem Cap `> 100 → 100`).
3. **HP-Regeneration (`Save 996 + 2c`, `0x2d5c`, `0x00718`–`0x00731`):**
   `HP(c) += trunc((MaxHP(c) - HP(c)) / 5)` (mit `MaxHP(c)` aus `Save 1016 + 2c`, `0x2d74`).
   - Hinweis: Bei `MaxHP - HP ∈ 0..4` ergibt die Ganzzahldivision `0` (kein HP-Gewinn).
   - Andere Felder (Mana/Zauberpunkte, Status-Icons `0x4b88`, Pending-Schaden `0x2e92`, Timer `0x2e62`/`0x2e26`) werden von `TAVERNE.IO` **nicht** verändert.

### 2.3 Nachgelagertes Nacht-Ereignis: Desertion / Diebstahl (`0x00742`–`0x0091d`, `known`)
Nur im Übernachten-Pfad (`odirb(0x12) == 3`; Essen springt bei `0x0069d` direkt zu `L_00817 cret`) prüft `TAVERNE.IO` nach der Regeneration zwei Auslöser:
- **Auslöser A (zufällig, `0x00742`–`0x0079b`):** Wenn `rnd(3) == 0` (1/3-Chance), wird der erste Slot `c ∈ 0..4` mit Charakter-ID `Save 1476 + c` (`0x2fa2`) `∈ {21, 28, 15, 10}` gewählt (`L_00818`).
- **Auslöser B (deterministisch über Affinität, `0x0079c`–`0x00816`):** Greift A nicht, wird der erste besetzte Slot `e` (`Save 1476 + e != -1`) gewählt, bei dem **kein** anderer besetzter Slot `f != e` eine Affinität `Save 7356 + 5e + f` (`0x4a86`) `> -2` hat (alle anderen `<= -2`).
- **Ausführung (`L_00818`–`0x0091d`, nur wenn mindestens ein weiterer besetzter Slot existiert):**
  1. Für jeden anderen besetzten Slot `e != d`: löscht den ersten Rucksack-Slot `s ∈ 0..8` mit Item-Code `-56 <= code <= -20` (`Save 1036 + 30e + 2s = 0`).
  2. Entfernt Deserteur `d`: `Save 1276 + d (0x2e9e) = 1`, `Save 996 + 2d (0x2d5c) = 0`, `Save 1476 + d (0x2fa2) = -1`.
  3. Sendet Signal `22` an `0x0013` und zeigt Meldungs-ID `-29` (`TEXTIN.IO`, `0x0d = alte ID`).

---

## 3. Ablehnungsfälle & exakte Save-Write-Reihenfolge (`known`)

### Ablehnungen & Meldungs-IDs (`TEXTIN.IO`, `clive 0x0035`, `0x09 = 37`)
- **Zu wenig Party-Gold (`0x00239`–`0x0026e`):** Zeigt Meldungs-ID **`-21`**, wartet auf Schließen, `cret`. **0 Save-Writes.**
- **Bestätigungsdialog (`0x0026f`–`0x003de`):** Zeigt Meldungs-ID **`-24`** (`-20 - (3 - 2) * 4`).
  - Klick auf `exit` (`odirb(0x0f) == 2`), Rechtsklick (`0x00365`) oder Verlassen (`-1`): **0 Save-Writes.**
- **Nach `OK` (`0x00455`–`0x00477`):** Zeigt Bestätigungs-Meldungs-ID **`-26`** (`-22 - (3 - 2) * 4`) und wartet (`csleep`) auf Schließen; erst **danach** erfolgen Zahlung und Regeneration.

### Exakte persistente Save-Write-Reihenfolge
1. **Bei `OK` (`0x0040c`–`0x00412`):** `Save 44` (`+7`) → `Save 48` (`0x4fcc - 1`).
2. **Nach Schließen von Meldung `-26` – Zahlung (`L_00499`–`0x0062b`):**
   - Pass 1 (`c = 0..4`, `class != -1`): jeweils `Save 1006+2c` (`0x2d68`), dann `Save 1026+2c` (`0x2d80`).
   - Pass 2 (`c = 0..4`, `class != -1`, falls Restschuld `> 0`): jeweils `Save 1006+2c`, dann `Save 1026+2c`.
3. **Regeneration (`L_006a1`–`0x00741`, `c = 0..4`, `HP > 0`):**
   - Pro Slot in fester Reihenfolge: `Save 1326+c` (Food) → `Save 1321+c` (`0x2eee`) → `Save 996+2c` (HP).
4. **Optionales Nacht-Ereignis (`0x00742`–`0x0091d`, falls Auslöser A oder B aktiv):**
   - Rucksack-Diebstahl `Save 1036+30e+2s = 0` (`e = 0..4, e != d`) → `Save 1276+d = 1` → `Save 996+2d = 0` → `Save 1476+d = -1`.
5. **Erster unpausierter `MAIN.IO`-Tick (`0x03faa`–`0x03fe3`):**
   - `Save 48 = 0`, `Save 44 += 1`; falls `>= 24`: `Save 46 += 1`, `Save 44 -= 24`.

---

## 4. Synthetische Testfälle (6 eindeutige Start-/Endzustände)

Alle Werte rein synthetisch; in T1–T5 keine Auslöser-A-IDs (`21/28/15/10`) und Affinität `> -2` (kein Nacht-Ereignis).

| # | Szenario | Startzustand | Aktion | Erwarteter Endzustand (inkl. 1 `MAIN`-Tick) |
|---|---|---|---|---|
| **T1** | Standard-Übernachten (`t=0`, ohne Tageswechsel) | `t=0` (Preis `900`), `Save 44=10, Save 46=3, Save 48=120`; `c0(HP=20/40, Food=50, 2eee=30, Gold=1.000)`, `c1..c4` leer | Übernachten (`OK` + Abschluss) | `Save 44=18, Save 46=3, Save 48=0`; `c0`: `Gold=0.100`, `Food=65`, `2eee=80`, `HP=24` (`20 + trunc(20/5)`) |
| **T2** | Tageswechsel über Mitternacht (`t=2`, Preis `> 1000`) | `t=2` (Preis `1060`), `Save 44=20, Save 46=5, Save 48=0`; `c0(HP=30/30, Food=90, 2eee=60, Gold=2.000)` | Übernachten | `Save 44=4` (`20+8-24`), `Save 46=6`, `Save 48=0`; `c0`: `Gold=0.940`, `Food=100` (Cap), `2eee=100` (Cap), `HP=30` |
| **T3** | Zwei-Pass-Zahlung inkl. toter Figur (`HP=0`) | `t=0` (Preis `900`); `c0(HP=10/35, Food=40, 2eee=20, Gold=0.100)`, `c1(HP=0/30, Food=10, 2eee=10, Gold=0.500, besetzt)`, `c2(HP=27/30, Food=80, 2eee=50, Gold=1.000)` | Übernachten | `N=3`, `share=300`. Zahlung: `c0=0.000` (zahlt 100), `c1=0.000` (zahlt 300+200!), `c2=0.700` (zahlt 300). Regeneration: `c0(HP=15, Food=55, 2eee=70)`, **`c1` unverändert (`HP=0, Food=10, 2eee=10`)**, `c2(HP=27` da `trunc(3/5)=0`, `Food=95, 2eee=100)` |
| **T4** | Ablehnung: zu wenig Gold | `t=1` (Preis `980`), `Save 44=12, Save 46=1, Save 48=50`; `c0(HP=20/40, Gold=0.979)` | Übernachten | Meldungs-ID `-21`, **0 Save-Writes** (Zeit, Gold, HP, Food, `2eee` unverändert) |
| **T5** | Abbruch im Bestätigungsdialog (`exit`) | `t=0` (Preis `900`), `Save 44=12, Save 46=1, Save 48=50`; `c0(HP=20/40, Gold=2.000)` | Dialog `-24` → `exit` | **0 Save-Writes** |
| **T6** | Deterministisches Nacht-Ereignis (Auslöser B) | `t=0`, `c0(ID=1, Gold=1.000, Slot 0=-30)`, `c1(ID=2, Gold=0.000, Affinität zu c0 = -2)` | Übernachten | Nach Zahlung & Regeneration: `c0` verliert `Slot 0` (`Save 1036=0`); `c1` entfernt (`Save 1277=1`, `Save 998=0`, `Save 1477=-1`), Meldungs-ID `-29` |

---

## 5. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden in `src/lib/ishar/original-tavern.ts`:**
  - `originalTavernMealPrice(t)` (`500 + 40 * t`), `payOriginalTavernMeal`, `feedOriginalTavernParty` (`+40` Food), `beginOriginalTavernMeal` (`hour + 1`, `ticks = 999`), `finishOriginalTavernMeal` (Zahlung + Essen + 1 `MAIN`-Tick inkl. Tageswechsel `>= 24`).
  - Alle benötigten Save-Offsets (`44, 46, 48, 996, 1006, 1016, 1026, 1036, 1276, 1321, 1326, 1476, 7356`) sind über `ishar2-save-layout.ts` abgedeckt.
- **Konkrete Lücken / Abweichungen gegen `f2a77b9`:**
  1. **Kein Übernachten-Pfad vorhanden:** `original-tavern.ts` implementiert nur Essen (`odirb(0x12) == 2`), nicht Übernachten (`odirb(0x12) == 3`).
  2. **Fehlende Preisformel & Zeitdelta:** Für Übernachten werden `900 + 80 * t` (inkl. Prüfung des `t = 14`-Quirks `0x001cd` bzw. Bereichsgrenze `t ∈ 0..13`) und `hour + 7` (statt `+ 1`) bei `begin...` benötigt.
  3. **Fehlende Regenerations-Funktion (`L_006a1`–`0x00741`):** Food `+15` (Cap `100`), `Save 1321+c` (`0x2eee`) `+50` (Cap `100`) und `HP += trunc((MaxHP - HP) / 5)` fehlen komplett.
  4. **Fehlende Abgrenzung des Nacht-Ereignisses (`0x00742`–`0x0091d`):** Auslöser A (`rnd(3) == 0` bei IDs `21/28/15/10`) und Auslöser B (`Save 7356`, Affinität `<= -2`) sind noch nicht modelliert.
  5. **Offener Punkt (`suspected`):** `SAUB.IO` (`clive 0x0031` mit `0x0d = 1` bei `0x003f7` und `0x0d = 3` bei `0x00484`) steuert die Audio-/Szenen-Untermalung beim Einschlafen/Aufwachen; statisch ist zu prüfen, dass `SAUB.IO` keine weiteren persistenten Save-Felder schreibt (bislang `known` frei von Gold-/Inventar-Zugriffen aus Welle-7-Scan).
