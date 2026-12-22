# Ishar 2 – Statischer Vertrag: Porträt-Drop & Charakter-zu-Charakter Item-Transfer (`FRISE.IO L_03bef` gegen Kit `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `FRISE.IO` (`27117c124caf`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Alle Beispiel-, Slot-, Mengen- und Zustandswerte sind rein synthetisch. Keine Original-SAV-Werte, keine Originaltexte, keine Originalnamen.

---

## 1. Einstieg, Porträt-Dispatch & Guards (`FRISE.IO`, `known`)

Ein Charakter-zu-Charakter-Transfer erfolgt in Ishar 2 zweistufig:
1. Gegenstand per Klick aus Quell-Inventar (`L_02c0f`) oder aus der Welt (`SOURIS.IO`) auf den transienten Cursor (`MAIN 0x2d16`, bei Stapeln inkl. `T4bbc[id + 59]`) aufnehmen.
2. Linksklick (`MAIN 0x007a == 1`, `MAIN 0x2d16 != -6`, `0x00315`) auf das Ziel-Porträt `c = 0..4` (`x / 64`).

### 1.1 Exakter Porträt-Klick-Dispatch (`0x0032b`–`0x008c8`, `known`)
Die Zonen werden in strenger Reihenfolge ausgewertet:

| Reihenfolge | Bildschirmzone & Bedingung | PC | Wirkung / Zielroutine |
|---:|---|---|---|
| 1 | **`y < 75` UND `abs(0x2d16) == 10`** (Gold `+10`/`-10`) | `0x0032b` | `c = x / 64`. Gate `0x0034d`: `HP(c) > 0 && class(c) != -1`. Bucht Gold (`L_04825`, `Save 14/16` → `Save 1006+2c`/`1026+2c`), leert Cursor (`0x2d16 = 0`). **Umgeht `T4f0a[c]` (Handpanel) und `L_03bef` komplett.** |
| 2 | **`61 < y < 74` UND `0x4aa0 == 0`** (4 Mini-Icons unter Porträt) | `0x0037e` | `c = (x / 16) / 4`. Gate `0x003b2`: `HP(c) > 0 && class(c) != -1`. Schaltet Status-/Hand-/Zauberpanel (`T4f0a[c] = 2/1/3/0`) bzw. Dialog. Kein Item-Transfer. |
| 3 | **`y < 15`** (Kopf-/Namenszeile über Porträt) | `0x0066b` | `odirb(0x14) = x / 64`. Gate `0x00683`: nur `class != -1` (auch bei `HP <= 0`!). Öffnet/wechselt/schließt Charakterblatt (`MAIN 0x2ab7`). Kein Item-Transfer, **0 Save-Writes**. |
| 4 | **`15 <= y < 62`** (Porträt-Fläche) | `0x007b1` | `c = odirb(0x13) = x / 64`. **Zentrales Gate `0x007c9`:** `HP(c) > 0` (`Save 996+2c`) **UND** `class(c) != -1` (`Save 1276+c`). Bei Fehlschlag → `L_008c8` (**0 Save-Writes**, Cursor unverändert). |

Innerhalb von Zone 4 (`0x007e3`–`0x008c8`, nach bestandenem Gate `HP(c) > 0 && class(c) != -1`):
- **Porträt-Drop → `L_03bef` (`0x007e3` → `0x00804`):**
  Bedingung: **`(MAIN[0x2d16] < -14 || MAIN[0x2d16] > 0) && MAIN[0x4f0a + c] != 1`**.
  Einziger Aufrufer von `L_03bef` im gesamten Skript ist `0x00804`.
- **Geöffnetes Handpanel (`MAIN[0x4f0a + c] == 1`, `0x0080c`–`0x0089b`):**
  `0x007e3` ist `false`! Klicks in `y ∈ [18..44]` auf die linke (`14+64c < x < 39+64c`, Slot `9`) bzw. rechte Hand (`38+64c < x < 63+64c`, Slot `10`) rufen `L_0259c → L_02c0f → L_02e20` auf (direkte Hand-Ablage/Tausch, nicht `L_03bef`).
- **Leerer Cursor (`0x2d16 == 0`) oder Cursor-Code in `-14..-1`:**
  `0x007e3` ist `false` → kein `L_03bef`. Bei `T4f0a[c] == 1` Hand-Entnahme (`L_0259c`), bei `T4f0a[c] == 3` Zauberpanel-Wakeup (`0x0089f`), bei `T4f0a[c] ∈ {0, 2}` **No-Op (0 Save-Writes, kein Charakterwechsel)**.
- **Aktiver Charakter (`odirb(0x14)`) vs. anderer Charakter (`c = odirb(0x13)`):**
  Die Transfer- und Save-Logik in `L_03bef` ist für alle `c ∈ 0..4` identisch. Einziger Unterschied ist ein reiner UI-Refresh (`0x03c6a`: falls `MAIN[0x2ab7] == 1 && c == odirb(0x14)` → `L_03a6c` + `L_0365f`).
- **Weitere Gates:** Keine Klassen-, Rassen-, Level- oder Attribut-Gates. Ausrüstungs-Slots `11..14`, Rüstungswert (`Save 1336+c`) und Zweihand-Reservierung (`-125`) werden von `L_03bef` weder geprüft noch verändert (`L_03b98` und `L_03f22` werden nicht aufgerufen).

---

## 2. Ziel-Slot-Suche & Sonderfälle (`L_03bef..0x03cce` + `L_03580..0x0365e`, `known`)

### 2.1 Exakte Suchreihenfolge (`known`)
`L_03bef` setzt `odirb(0x5e) = c` (`0x03bef`) und arbeitet in maximal zwei Durchläufen:

1. **Pass 1 (`0x03bf4`–`0x03c3d`) – ausschließlich für Stapelcodes (`-59 <= held <= -49`):**
   - Durchsucht **`s = 0..10`** (**Rucksack `0..8` UND beide Hände `9..10`!**) nach `T2d8e[c][s] == held` (`Save 1036 + 30c + 2s`).
   - **Treffer:** Ruft `L_03580` (`0x03c24`) und `L_033b9` (`0x03c27`) auf und springt direkt zu `L_03c9b` (Cursor-Abschluss). Der Inventarslot `T2d8e[c][s]` wird dabei **nicht** erneut geschrieben.
   - **Kein Treffer in `0..10`:** Fällt weiter zu Pass 2.
2. **Pass 2 (`0x03c3f`–`0x03c9a`) – für alle Nicht-Stapel UND für Stapel ohne bestehenden Slot in `0..10`:**
   - Durchsucht **`s = 0..8`** (**ausschließlich Rucksack `0..8`, NICHT Hände `9..10`!**) nach dem ersten freien Slot `T2d8e[c][s] == 0`.
   - **Treffer:** Schreibt `T2d8e[c][s] = held` (`0x03c58`), ruft `L_03580` (`0x03c67`) auf (bei Nicht-Stapel sofort No-Op `0x03592 → cret`), führt ggf. UI-Refresh (`0x03c6a`) aus und springt zu `L_03c9b`.
   - **Kein freier Slot in `0..8` (Rucksack voll):** `0x03c9a cret` – **0 Save-Writes**, Cursor und `T4bbc` bleiben unverändert.
3. **Cursor-Abschluss (`L_03c9b`–`0x03cce`):**
   - Prüft alle 20 transienten Zähler `T4bbc[0..19]` (`0x03ca1`–`0x03cc1`).
   - **Nur wenn alle `T4bbc[0..19] == 0`:** setzt `MAIN[0x2d16] = 0`, `ckill 0x2fc0`, `cmouson` (`0x03cc3`–`0x03ccd`).
   - Ist mindestens ein `T4bbc[k] != 0` (z. B. Teil-Überlauf eines Stapels): `0x03cae → L_03cce`, **Cursor bleibt mit der Restmenge gehalten**.

### 2.2 Stapel-Merge, Cap & Teil-Überlauf (`L_03580`, `0x03580`–`0x0365e`, `known`)
Für `j = held + 59` (`0..10`), Zielzähler `dst = Save[7629 + 20c + j]` (`0x4bd4`), Cursor-Menge `q = T4bbc[j]` (`0x4bbc`):
- **Cap (`0x035a4`–`0x035d8`):** `limit = 20` für Code **`-49`**, sonst **`10`** (für `-59..-50`).
- **Kein Überlauf (`dst + q <= limit`, `0x035d8`–`0x03623`):**
  `Save[7629 + 20c + j] += q`; transient `T4bbc[j] = 0` → `L_03c9b` leert danach den Cursor.
- **Teil-Überlauf (`dst + q > limit`, `0x03627`–`0x0365e`):**
  `accepted = limit - dst` (`odirb(0x1a)`); transient `T4bbc[j] -= accepted`; `Save[7629 + 20c + j] = limit`.
  - **Rest bleibt am Cursor:** Da `T4bbc[j] = q - accepted > 0`, leert `L_03c9b` den Cursor **nicht**. Es wird **kein zweiter Slot** im Ziel-Inventar belegt und nichts verworfen.
  - **Sonderfall `dst == limit` (Stapel bereits voll):** `accepted = 0`, `T4bbc[j]` bleibt `q`, `Save[7629 + 20c + j]` wird mit demselben Wert `limit` überschrieben (effektiv 0 Byte-Änderungen), Cursor bleibt unverändert.

### 2.3 Code `16` (Alchemie-Flasche), Zweihand (`-125`) & sonstige Sonderfälle (`known`)
- **Code `16` am Cursor auf Porträt (`known`):** **Erlaubt!** `16 > 0` besteht `0x007e3`, `0x03bf4` ist `false` (kein Stapel) → Pass 2 legt `16` in den ersten freien Rucksack-Slot `0..8` (`Save 1036 + 30c + 2s = 16`), Cursor wird geleert. **`Save 10` (`0x4c38`) und `Save 12` (`0x4c3a`) bleiben unverändert.**
- **Stapel `-59..-51` am Cursor, Ziel trägt Code `16` im Inventar (`known`):** `L_03bef` vergleicht in Pass 1 nur auf `== held` (`-59..-51 != 16`) und in Pass 2 nur auf `== 0` (`16 != 0`). **Alchemie (`0x03046`–`0x03157`) wird über Porträt-Drop niemals ausgelöst.**
  - *(Engine-Randnotiz, `suspected`: `L_03580` prüft bei `0x03596` die lokale Variable `olocw(0x0100) == 16`, obwohl `L_03bef` `olocw(0x0100)` vor dem Aufruf nicht neu setzt. Nach normaler Stapel-Entnahme über `L_02c0f` steht dort der Stapelcode `!= 16`; nur nach einer fremden Aufnahme ohne vorheriges `L_02c0f` könnte ein veraltetes `olocw(0x0100) == 16` den Zähler-Write überspringen. Für die Ziel-Runtime ist das kein nachzubildendes Feature, sondern ein lokaler Nebenbefund.)*
- **Zweihandwaffe am Cursor / `-125` in Ziel-Hand (`known`):** Eine Zweihandwaffe (`-116..-90`) wird von `L_03bef` wie jeder andere Nicht-Stapel behandelt und schlicht in den ersten freien Rucksack-Slot `0..8` gelegt — **ohne** `-125`-Reservierung. Ein bestehendes `-125` in Hand `9`/`10` des Empfängers bleibt unberührt.
- **Volles Rucksack-Inventar (`0..8` alle `!= 0`):**
  - Nicht-Stapel (inkl. Code `16`): `0x03c9a cret` → **0 Save-Writes**, Cursor unverändert.
  - Stapel, wenn derselbe Code in `0..10` (auch Hand `9`/`10`!) liegt: Pass 1 greift **trotz vollem Rucksack `0..8`** und füllt den vorhandenen Stapel bis `limit` auf!
  - Stapel ohne passenden Slot in `0..10`: Pass 2 findet keinen freien Slot in `0..8` → **0 Save-Writes**, Cursor unverändert.

---

## 3. Exakte Save-Write-Reihenfolge & Ablehnungen (`known`)

### 3.1 Save-Write-Reihenfolge pro Pfad (`known`)
1. **Nicht-Stapel (`held < -59` oder `-48 <= held < -14` oder `held > 0`, `held != 10`, inkl. Code `16`):**
   - `Save[1036 + 30c + 2s] = held` (erster freier Slot `s ∈ 0..8`) → transient `0x2d16 = 0`. *(Keine Writes an `Save 1336+c`, `Save 7629+...`, `Save 10/12` oder Gegenhand.)*
2. **Stapel (`-59 <= held <= -49`) – Merge auf bestehenden Slot `s ∈ 0..10` (Pass 1):**
   - **Kein** Inventarslot-Write → `Save[7629 + 20c + (held + 59)] = min(limit, dst + q)` → transient `T4bbc[held + 59] = max(0, dst + q - limit)` → falls `T4bbc[0..19] == 0`: transient `0x2d16 = 0`.
3. **Stapel (`-59 <= held <= -49`) – neuer Slot `s ∈ 0..8` (Pass 2):**
   - `Save[1036 + 30c + 2s] = held` (`0x03c58`) → `Save[7629 + 20c + (held + 59)] = min(limit, dst + q)` (`0x03c67 L_03580`) → transient `T4bbc[held + 59] = max(0, dst + q - limit)` → falls `T4bbc[0..19] == 0`: transient `0x2d16 = 0`.

### 3.2 Ablehnungs-/No-Op-Pfade (exakt 0 Save-Writes, `known`)
- `HP(c) <= 0` oder `class(c) == -1` (`0x007c9`).
- Leerer Cursor (`0x2d16 == 0`) oder Cursor-Code in `-14..-1` (`0x007e3`).
- Handpanel des Empfängers offen (`T4f0a[c] == 1`) und Klick außerhalb Hand `9`/`10` (`0x007e3` / `0x0080c`).
- Rucksack `0..8` voll (`!= 0`) bei Nicht-Stapel oder bei Stapel ohne passenden Slot in `0..10` (`0x03c9a`).
- Bestehender Stapel in `0..10` bereits auf `limit` (`10` bzw. `20`): effektiv 0 Byte-Änderungen, Cursor bleibt voll erhalten.

---

## 4. Abgleich gegen Kit-Commit `f2a77b9` (`known`)

Geprüft im Read-Only-Klon gegen `f2a77b9`:

| Datei (`f2a77b9`) | Vergleich gegen `FRISE.IO L_03bef` | Status |
|---|---|---|
| `src/lib/ishar/original-inventory-runtime.ts` (`originalPortraitItemDestination`, Z. 12–15) | Gold (`10`) vor Handpanel (`T4f0a[c] == 1`) vor Rucksack (`0..8`) stimmt exakt. **Abweichung:** `transferableOriginalInventoryCode` liefert für **Code `16`** (und sonstige Originalcodes außerhalb `{9, -89..-60, -29..-25, -116..-90, -59..-49}`) `false` → `null` statt `'backpack'`/`'hand-panel'`. | **Abweichung (Code `16` + Whitelist)** |
| `src/lib/ishar/original-inventory-runtime.ts` (`placeOriginalInventoryItem`, Z. 39–57) | `person.present && person.hp > 0`, freie Suche `0..8`, keine Rüstungs-/`-125`-Änderung bei `handSlot === undefined` und `null` bei vollem Rucksack stimmen exakt. **Abweichung 1:** blockiert Code `16` (wegen `transferableOriginalInventoryCode(16) === false`). **Abweichung 2:** unterstützt keine Direktklick-Ablage/Tausch auf Rucksack-Slots `0..8` (nur `handSlot?: 9 \| 10`). | **Abweichung** |
| `src/lib/ishar/original-stack-runtime.ts` (`receiveOriginalStackItem`, Z. 20–30) | `person.present && person.hp > 0`, Pass 1 `0..10`, Pass 2 `0..8`, Caps `10`/`20`, Teil-Überlauf bleibt am Cursor (`remaining`), kein zweiter Slot: **stimmt exakt!** Einzige Kleinigkeit: bei Pass-1-Merge schreibt das Kit den ohnehin identischen Slotwert `id` redundant mit (`setInt16`), und lehnt `accepted === 0` (voller Stapel) explizit mit `null` ab (beides ergibt identische Save-Bytes). | **passt** |
| `src/routes/playtest.tsx` (Z. 976–991, 1308) | Blockiert Porträt-Drop korrekt bei offenem Handpanel (`T4f0a[c] == 1`), leitet Gold (`10`), Stapel und Nicht-Stapel getrennt weiter; erbt die Code-`16`-Sperre aus `original-inventory-runtime.ts`. | **erbt Code-`16`-Sperre** |

---

## 5. Synthetische Testfälle (T1–T6)

Alle Werte rein synthetisch (`class(c) = 1`, `HP(c) = 30`, `T4f0a[c] = 0` sofern nicht anders angegeben; Inventarslot `s` von `c`: `Save 1036 + 30c + 2s`, Stapelzähler `j = id + 59`: `Save 7629 + 20c + j`).

| # | Szenario | Synthetischer Startzustand (Empfänger `c = 1`) | Cursor | Erwarteter Endzustand & exakte Writes |
|---|---|---|---|---|
| **T1** | Nicht-Stapel Code `16` auf Porträt | `Slots[1][0..2] = [9, 0, 0]`, `Save 10 = 101`, `Save 12 = 2` | `{id: 16}` | `Save[1036 + 30 + 2] = 16` (`Slot[1][1] = 16`); `Save 10 = 101`, `Save 12 = 2` unverändert; Cursor `null`. |
| **T2** | Stapel-Merge in Hand-Slot `9` trotz vollem Rucksack `0..8` | `Slots[1][0..8]` alle `9` (voll), `Slot[1][9] = -57`, `Save[7629 + 20 + 2] = 6` | `{id: -57, q: 3}` | **Kein** Slot-Write; `Save[7629 + 20 + 2] = 9` (`6 + 3 <= 10`); Cursor `null` (`T4bbc[2] = 0`). |
| **T3** | Stapel-Teil-Überlauf (Cap `10` bzw. `20`) | `Slot[1][0] = -49`, `Slot[1][1] = 0`, `Save[7629 + 20 + 10] = 17` | `{id: -49, q: 5}` | **Kein** zweiter Slot (`Slot[1][1]` bleibt `0`!); `Save[7629 + 20 + 10] = 20` (Cap `20`); **Cursor bleibt `{id: -49, q: 2}`** (`T4bbc[10] = 2`). |
| **T4** | Stapel neu auf freien Rucksack-Slot (Empfänger trägt Code `16`) | `Slot[1][0] = 16`, `Slot[1][1] = 0`, `Save 10 = 0`, `Save 12 = 0`, `Save[7629 + 20 + 4] = 0` | `{id: -55, q: 2}` | Write-Reihenfolge: `Slot[1][1] = -55` (`Save[1068] = -55`) → `Save[7629 + 20 + 4] = 2`; **`Save 10/12` bleiben `0, 0`** (keine Alchemie!); Cursor `null`. |
| **T5** | Ablehnung Rucksack `0..8` voll (Nicht-Stapel) | `Slots[1][0..8]` alle `9`, `Slot[1][9] = 0`, `Slot[1][10] = 0` | `{id: -90}` | **0 Save-Writes** (Hände `9`/`10` werden in Pass 2 nicht durchsucht!); Cursor bleibt `{id: -90}`. |
| **T6** | Ablehnung `HP <= 0` oder `class == -1` | Fall A: `HP(1) = 0`, `class(1) = 1`, `Slot[1][0] = 0`; Fall B: `HP(1) = 30`, `class(1) = -1` | `{id: 9}` | **Jeweils 0 Save-Writes** (`0x007c9`), Cursor bleibt `{id: 9}`. |
