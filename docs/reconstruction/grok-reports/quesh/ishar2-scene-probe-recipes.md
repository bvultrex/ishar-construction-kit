# Ishar 2 – Szenen-Proben-Rezepte (`P21 / PP3MN`, `P20 / RELICMAN`)

**Zweck:** Statische, deterministische Szenen-Proben-Rezepte für **`P21 / PP3MN`** (`mat 152` → Cursor `-15`) und **`P20 / RELICMAN`** (`mat 160` → Cursor `6`), analog zum nativ geprüften Muster `mat 159` (`N137` / `world-trigger-followup-native.md`) und aufbauend auf `ishar2-probe-derisk.md` (`N145`). Keine Doppelarbeit zu `ishar2-probe-patch-recipes.md` (`N142`).

**Status-Konvention:** Jede Aussage trägt exakt eines von `known` (direkt aus Listing/Decompilat belegt), `suspected` (statisch nahegelegt, nativ noch offen) oder `unknown` (statisch nicht abschließend bestimmbar). Hash-Präfixe sind auf ≤ 12 Zeichen begrenzt; keine Namen, keine Story-Texte, keine Originalwerte, Preise nur symbolisch. Keine SAV-Writes, kein Emulator-Start, keine Commits (`HEAD` bleibt `bb42748`).

---

## 0. Quellanker (`known`)

| Artefakt | Hash-Präfix (≤12) | Relevante Stellen | Status |
|---|---|---|---|
| `PP3MN.IO` | `942c7e11c924` | `0x0001c..0x00047` (`oscan == 10`, Einmal-Flag), `0x00074..0x000b4` (`odirb(0x0d) == -55`, `0x4fbd < 0` → `cforme 0`), Form-Tabelle `0x1e1b8` (`mat 152`, `0x0298`), `0x1e1c8` (`mat 158`, `0x029e`) | `known` |
| `RELICMAN.IO` | `95dc527a02ad` | `0x00024` (Signal `21`), `0x00050` (`MAIN 0x519d`), `L_00074..0x0009e` (HP-Gate, `0x519d = 1`, Distanz `0` → `cforme 6` = `mat 160`), `0x000a9..0x00106` (`oscan == 10` → `MAIN 0x449a[slot] = 0`, `WorldMap[6] = 0`, `cexit`) | `known` |
| `MAIN.IO` | `31582d0eb4a9` | `L_02d50..L_02e44` (Eingangs-Gate `B == -55` auf `map = 3`), `0x018c4 -> L_01a9a..0x01ab4` (`scene == 12` lädt `vhouse1.IO`, `ville.IO`, `relicman.IO`) | `known` |
| `SOURIS.IO` | `5b48c3e1aa7d` | `L_004c4..L_004f0` (`mat 152` → `csend 10`, `0x1a = -15`), `L_00547..L_00567` (`mat 160` → `csend 10`, `0x1a = 6`) | `known` |
| `OBJET.IO` | `15b383c70fb1` | `0x00148..0x0017b` (Cursor-Übernahme; `T4bbc`-Stapel-Write nur für `-59..-49`) | `known` |
| `IO.IO` | `9df7b9fb1a48` | `L_00a95..0x00b98` (Save-Offsets: `0x4ef2` → `18..19`, `0x4fbd` → `26..27`, `0x4fc5` → `42..43`, `0x519d` → `86..87`, `0x519f` → `90..91`, `0x2aba/0x2b84/0x2c4e` → `336/536/736`) | `known` |
| `CONT3.FIC` | `0340856a122e` | `map = 3`, Eingänge mit Ebene `A == -5`: `B == -55` (Ziel für `mat 152`) und `B == -56` (Zweitraum für `mat 158`) | `known` |

**Hinweis zu `IO.IO`-Skalarfeldern (`known`):** Jeder `cfwritev`-Eintrag ab `L_00a95` belegt 2 Bytes im Save (BE16-Slot; bei Byte-Variablen trägt das zweite Byte den Wert, negative signed8-Werte liegen als `0xffff` bzw. `0x00ff` vor — beim Patchen im BE16-Slot für `-1` konsistent `0xffff` schreiben).

---

## 1. Rezept `P21 / PP3MN` (`942c7e11c924`, `mat 152` → `-15`)

### 1.1 Ziel und Einstiegspfad (`known`)
- **Ziel:** Nachweis des Szenen-Spawns von **`mat 152`** (`cforme 0` in `PP3MN.IO`), der Klick-Übergabe über `SOURIS.IO L_004c4..L_004f0` → `OBJET.IO` auf Cursor **`-15`** ohne `T4bbc`-Stapel-Write sowie des Einmal-Save-Flags **`MAIN 0x4fbd` (`Save 26..27`)**.
- **Wichtige Abgrenzung `B == -55` vs. `B == -56` (`known`):**
  - `PP3MN.IO` enthält zwei Formen: `cforme 0` (`0x1e1b8`) = **`mat 152`** (`0x0298`) und `cforme 1` (`0x1e1c8`) = **`mat 158`** (`0x029e`).
  - Nur der Zweig **`odirb(0x0d) == -55`** (`0x00074..0x000b4`) spawnt `cforme 0` (`mat 152`). Der Zweig `B == -56` bedient `cforme 1` (`mat 158`) mit anderem Gate (`0x519f != 1`, `0x4fc5 == 0`, Ausrüstung `-32`/`-72`). Für `P21` ist daher zwingend die Zelle **`A == -5, B == -55`** auf **`map = 3`** zu betreten.

### 1.2 Basis-Save-Anforderungen (`known`)
- Außenkarten-Save auf **`map = 3`** (`CONT3.FIC`), Party positioniert direkt vor dem Eingangsfeld mit Ebene **`A == -5, B == -55`**.
- Mindestens ein lebendes Party-Mitglied (`c0`, `HP > 0`), freier Maus-Cursor (kein Item am Zeiger).
- Keine offenen Dialog- oder Kampf-Modals.

### 1.3 Synthetische Patch-Liste (`known`)

| # | Save-Offset (dez.) | Breite | Synthetischer Wert | ALIS-Feld | Zweck | Status |
|---:|---|---:|---|---|---|
| 1 | `26..27` | 2 B (BE16 / s8) | `-1` (`0xffff`) | `MAIN 0x4fbd` | Öffnet `PP3MN.IO 0x0009c` (`0x4fbd < 0` → `cforme 0` = `mat 152`) | `known` |
| 2 | `90..91` | 2 B (BE16) | `1` (`0x0001`) | `MAIN 0x519f` | Tagesphase ≠ `3` (nicht Nacht), erfüllt `MAIN.IO L_02d50` | `known` |
| 3 | `1036..1037` | 2 B (BE16) | `-16` (`0xfff0`) | `c0 bp[0]` | Schlüssel-Voraussetzung in `MAIN.IO 0x02d95` (`oegal(-16)`) für Eintritt bei `0x4fbd <= 0` | `known` |
| 4 | `488` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2aba[152]` | Prüft Nullsetzung `WorldRow[152] -> 0` durch `SOURIS.IO L_004f0` | `known` |
| 5 | `688` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2b84[152]` | Prüft Nullsetzung `WorldCol[152] -> 0` durch `SOURIS.IO L_004f0` | `known` |
| 6 | `888` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2c4e[152]` | Prüft Nullsetzung `WorldMap[152] -> 0` durch `SOURIS.IO L_004f0` | `known` |
| 7 | `8191` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x48f4[152]` *(falls im Bereich)* / Sentinel-Check | Prüft, ob `SOURIS.IO` `WorldMap/Aux` für Index `152` berührt *(Hinweis: `0x48f4` hat Länge `110`, daher bei `152` außerhalb `0x48f4` — Offset `8191` nur falls im bestehenden Diff-Harness genutzt; sonst weglassen und auf `488/688/888` beschränken)* | `suspected` |

*Präzisierung zu Zeile 7 (`known`):* In `IO.IO 0x00b75` haben `0x48f4` und `0x4964` jeweils Länge `0x006e` (`110`), während `0x2aba`/`0x2b84`/`0x2c4e` jeweils Länge `0x00c8` (`200`) haben. Für `mat 152` sind daher exakt **`488`, `688`, `888`** die relevanten World-Arrays; ein zusätzlicher Patch auf `8191` entfällt im Minimal-Patch (nur 6 Offsets: `26..27`, `90..91`, `1036..1037`, `488`, `688`, `888`).

### 1.4 Klickfolge (nur Beschreibung, `known`)
1. Gepatchtes Save laden; prüfen, dass die Party auf `map = 3` vor der Zelle `A == -5, B == -55` steht.
2. Einen Schritt vorwärts in die Zelle `A == -5, B == -55` gehen → Szenenwechsel in `PP3MN.IO` (`odirb(0x0d) == -55`), **`mat 152`** erscheint im Raum.
3. Einmal links auf das gespawnte Objekt (`mat 152`) klicken → Objekt verschwindet, Item-Symbol liegt am Cursor.
4. Ohne weitere Weltaktion (oder nach Ablage in einen freien Inventar-Slot für den Save-Dump) speichern und Save-Diff ziehen.

### 1.5 Erwartete Writes (`known` vs. gemessen)

| Ziel | Erwarteter Wert / Übergang | Status | Messung im Lauf |
|---|---|---|---|
| Cursor / `OBJET.IO` (`0x1a`) | **`-15`** (`0xfff1`) am Cursor | `known` | Visuell + nach Ablage im freien Inventar-Slot als `-15` im Save-Diff verifizieren |
| Stapel / Menge `T4bbc` | **Kein Write** (`-15 ∉ -59..-49`) | `known` | Save-Diff bestätigt unverändertes `T4bbc`-Segment |
| `Save 488, 688, 888` (`World[152]`) | `0x01 -> 0x00` (alle 3 Bytes) | `known` | Direkt im Save-Diff gemessen |
| **`Save 26..27` (`MAIN 0x4fbd`)** | **`-1 -> 0`** (`0xffff -> 0x0000`) | `known` | Direkt im Save-Diff gemessen (**Einmal-Gate**) |
| `Save 1036..1037` (`c0 bp[0]`) | Bleibt `-16` (Eintritt verbraucht `-16` statisch nicht in `L_02d50..L_02e44`) | `suspected` | Im Save-Diff messen, ob ein Folgeskript `-16` konsumiert |

### 1.6 Einmal-Gate (`known`)
- **Ja, der Spawn von `mat 152` ist eindeutig einmalig über ein Save-Flag gesperrt.**
- Mechanismus (`PP3MN.IO 942c7e11c924`):
  - Spawn-Bedingung (`0x0009c`): `omainb(0x4fbd) < 0` (`Save 26..27 < 0`).
  - Nach Klick sendet `SOURIS.IO L_004f0` `csend 10` an `PP3MN.IO`.
  - `PP3MN.IO 0x00041` schreibt bei `odirb(0x0d) == -55` sofort **`MAIN 0x4fbd = 0`** (`Save 26..27 = 0`).
  - Beim erneuten Betreten ist `0x4fbd < 0` falsch → `cforme 0` (`mat 152`) wird nicht wieder gespawnt.

### 1.7 Gegenprobe, Abnahmegrenzen und Abbruchkriterium (`known`)
- **Gegenprobe (2-teilig):**
  1. *Einmal-Gate:* Nach Schritt 4 Raum verlassen und mit demselben gespeicherten Stand (`Save 26..27 == 0`) erneut `B == -55` betreten → **`mat 152` darf nicht mehr erscheinen**.
  2. *Negativ-Gate (optional, nur bei Fehlschlag):* `Save 90..91 = 3` (Nacht) oder `c0 bp[0] != -16` → Eintritt wird abgewiesen (`MAIN.IO L_02d50..L_02dd0`).
- **Abnahmegrenzen (PASS):**
  - `mat 152` spawnt reproduzierbar im Zweig `B == -55`,
  - Klick liefert Cursor **`-15`** (kein `T4bbc`-Write),
  - Save-Diff zeigt `Save 488/688/888: 1 -> 0` und **`Save 26..27: -1 -> 0`**,
  - Gegenprobe bestätigt ausbleibenden Respawn bei `Save 26..27 == 0`.
- **Abbruchkriterium:**
  - Tritt der Eingang bei `Save 90..91 = 1` und `c0 bp[0] = -16` nicht in `PP3MN.IO` ein, oder erscheint kein klickbares Objekt innerhalb von 1 Szenen-Eintritt → Lauf nach 1 Kontrollprüfung abbrechen (kein Blind-Bruteforce auf `B == -56`).

---

## 2. Rezept `P20 / RELICMAN` (`95dc527a02ad`, `mat 160` → `6`)

### 2.1 Ziel und Einstiegspfad (`known` / `suspected`)
- **Ziel:** Nachweis des Szenen-Spawns von **`mat 160`** (`cforme 6` in `RELICMAN.IO`), der Klick-Übergabe über `SOURIS.IO L_00547..L_00567` → `OBJET.IO` auf Cursor **`6`** ohne `T4bbc`-Stapel-Write sowie der Einmal-Sperre (`MAIN 0x449a[slot] -> 0` und `Save 742 -> 0`).
- **Szenen- und Skript-Ladepfad (`known`):**
  - `MAIN.IO 0x018c4 -> L_01a9a..0x01ab4`: Exklusiv bei **`scene == 12`** (`Save 18..19 = 12`) lädt das Hauptprogramm die Kombination `vhouse1.IO` + `ville.IO` + **`relicman.IO`** (`0x0058`).
  - `RELICMAN.IO` prüft beim Start **`MAIN 0x519d`** (`Save 86..87`, `0x00050`):
    - Ist `0x519d == 0`, wartet das Skript auf internes Signal `21` (`0x00024`).
    - Ist **`0x519d != 0`** (z. B. `Save 86..87 = 1`), springt es direkt nach `L_00074`, prüft die Akteur-HP **`MAIN 0x43ba[slot] > 0`**, setzt `MAIN 0x519d = 1` und wartet auf **`odirb(0x0e) == 0`** (Party steht auf Distanz `0` direkt vor der `RELICMAN`-Entität).
    - Sobald Distanz `0` erreicht ist, ruft `0x00096` **`cforme 6`** (`mat 160`, `0x02a0`) auf und wartet in `L_0009d` auf `oscan == 10`.
- **Offener statischer Punkt zum Basis-Save (`suspected` / `unknown`):**
  - Der konkrete Akteur-Slot-Index `odirb(0x0d)` der `RELICMAN`-Entität innerhalb von `scene == 12` wird zur Laufzeit beim Szenen-Aufbau zugewiesen (`suspected`: durch den `ville.IO`/`vhouse1.IO`-Initialisierer aus den `scene == 12`-Akteursdaten). Deshalb muss das Basis-Save bereits ein unverbrauchtes `scene == 12`-Save (mit noch aktivem `RELICMAN`-Akteur, d. h. `0x43ba[slot] > 0` und `0x449a[slot] != 0`) sein, statt blind einen geratenen Akteur-Slot im Save zu überschreiben.

### 2.2 Basis-Save-Anforderungen (`known` / `suspected`)
- Save in **`scene == 12`** (`Save 18..19 = 12`, Stadt-/Innenraum-Kontext von `vhouse1.IO`/`ville.IO`), in dem der `RELICMAN`-Akteur noch nicht konsumiert wurde (`0x43ba[slot] > 0`, `0x449a[slot] != 0`, `known`).
- Party positioniert auf Sicht- bzw. Nachbarfeld der `RELICMAN`-Entität, sodass sie in 0–1 Schritt Distanz `0` (`odirb(0x0e) == 0`) erreicht (`known`).
- Freier Maus-Cursor, kein aktiver Kampf/Dialog (`known`).

### 2.3 Synthetische Patch-Liste (`known`)

| # | Save-Offset (dez.) | Breite | Synthetischer Wert | ALIS-Feld | Zweck | Status |
|---:|---|---:|---|---|---|
| 1 | `18..19` | 2 B (BE16) | `12` (`0x000c`) | `MAIN 0x4ef2` (`scene`) | Erzwingt / sichert `scene == 12` (`MAIN.IO L_01a9a` lädt `relicman.IO`) | `known` |
| 2 | `86..87` | 2 B (BE16) | `1` (`0x0001`) | `MAIN 0x519d` | Überspringt Signal-`21`-Warteschleife (`RELICMAN.IO 0x00050 -> L_00074`) | `known` |
| 3 | `496` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2aba[160]` | Prüft Nullsetzung `WorldRow[160] -> 0` durch `SOURIS.IO L_00567` | `known` |
| 4 | `696` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2b84[160]` | Prüft Nullsetzung `WorldCol[160] -> 0` durch `SOURIS.IO L_00567` | `known` |
| 5 | `896` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2c4e[160]` | Prüft Nullsetzung `WorldMap[160] -> 0` durch `SOURIS.IO L_00567` | `known` |
| 6 | `742` | 1 B | `0x01` *(Sentinel)* | `MAIN 0x2c4e[6]` | Prüft Nullsetzung `WorldMap[6] -> 0` durch `RELICMAN.IO 0x000fa` | `known` |

### 2.4 Klickfolge (nur Beschreibung, `known`)
1. Gepatchtes `scene == 12`-Save laden (`Save 86..87 = 1` aktiviert `RELICMAN.IO L_00074` direkt).
2. Falls nicht bereits auf Distanz `0`, bis direkt vor die `RELICMAN`-Entität vortreten (`odirb(0x0e) == 0`) → **`mat 160`** (`cforme 6`) wird eingeblendet.
3. Einmal links auf das gespawnte Objekt (`mat 160`) klicken → Objekt verschwindet, Item-Symbol liegt am Cursor, Abschluss-Animation/Ton läuft, Entität beendet sich (`cexit`).
4. Ohne weitere Weltaktion (oder nach Ablage in einen freien Inventar-Slot für den Save-Dump) speichern und Save-Diff ziehen.

### 2.5 Erwartete Writes (`known` vs. gemessen)

| Ziel | Erwarteter Wert / Übergang | Status | Messung im Lauf |
|---|---|---|---|
| Cursor / `OBJET.IO` (`0x1a`) | **`6`** (`0x0006`) am Cursor | `known` | Visuell + nach Ablage im freien Inventar-Slot als `6` im Save-Diff verifizieren |
| Stapel / Menge `T4bbc` | **Kein Write** (`6 ∉ -59..-49`) | `known` | Save-Diff bestätigt unverändertes `T4bbc`-Segment |
| `Save 496, 696, 896` (`World[160]`) | `0x01 -> 0x00` (alle 3 Bytes) | `known` | Direkt im Save-Diff gemessen |
| **`Save 742` (`WorldMap[6]`)** | **`0x01 -> 0x00`** | `known` | Direkt im Save-Diff gemessen (`RELICMAN.IO 0x000fa`) |
| **`MAIN 0x449a[slot]`** (Akteur-Tabelle im Save via `IO.IO 0x00d2e`) | **Non-Zero → `0`** | `known` (Feld) / `unknown` (exakter `slot`-Index vor Lauf) | Exakter Save-Offset des betroffenen `0x449a`-Slots wird aus dem Save-Diff nativ abgelesen (**Einmal-Gate**) |
| `Save 86..87` (`MAIN 0x519d`) | Bleibt `1` (`0x00084` schreibt `1`, `0x000a9` löscht es nicht) | `known` | Save-Diff bestätigt `Save 86..87 == 1` |

### 2.6 Einmal-Gate (`known`)
- **Ja, der Spawn von `mat 160` ist zweistufig einmalig gesperrt:**
  1. *Freigabe-Gate:* `MAIN 0x519d` (`Save 86..87`, gesetzt durch Signal `21` oder Patch `= 1`).
  2. *Verbrauchs-/Einmal-Gate:* Bei `oscan == 10` (`RELICMAN.IO 0x000a9..0x00106`) löscht das Skript **`MAIN 0x449a[slot] = 0`** (Akteur-Präsenz/Typ im persistenten Akteur-Block) und **`Save 742` (`WorldMap[6]`) = 0** und terminiert sich (`cexit`). Ein erneutes Laden des gespeicherten Standes findet den Akteur als gelöscht vor → kein zweiter Spawn von `mat 160`.

### 2.7 Gegenprobe, Abnahmegrenzen und Abbruchkriterium (`known`)
- **Gegenprobe:**
  - Den nach Schritt 4 gespeicherten Stand neu laden (oder Szene verlassen und wieder betreten) → weder `RELICMAN`-Entität noch `mat 160` dürfen erneut erscheinen; `Save 742` bleibt `0`.
- **Abnahmegrenzen (PASS):**
  - `mat 160` spawnt auf Distanz `0` in `scene == 12`,
  - Klick liefert Cursor **`6`** (kein `T4bbc`-Write),
  - Save-Diff zeigt `Save 496/696/896: 1 -> 0`, `Save 742: 1 -> 0` und genau einen gelöschten Akteur-Slot (`-> 0`) im `0x449a`-Save-Block,
  - Gegenprobe bestätigt ausbleibenden Respawn.
- **Abbruchkriterium:**
  - Steht im Basis-Save kein aktiver `RELICMAN`-Akteur (`0x43ba[slot] <= 0` oder `0x449a[slot] == 0`) bzw. erscheint `mat 160` auf Distanz `0` trotz `Save 86..87 = 1` nicht → Lauf sofort abbrechen und unverbrauchtes `scene == 12`-Basis-Save beschaffen (kein blindes Patchen unbekannter Akteur-Slots).

---

## 3. Bündelvorschlag (`P21` + `P20`) & Konfliktprüfung

### 3.1 Skriptgestützte Konfliktprüfung der Patch-Offsets (`known`)
Analog zu `N142` (`ishar2-probe-patch-recipes.md`) wurden alle Patch-Byte-Offsets beider Rezepte per Python-Skript auf paarweise Überschneidungen geprüft:

- **`P21` (`PP3MN`, 6 Patches, 9 Bytes):**
  `{26, 27, 90, 91, 488, 688, 888, 1036, 1037}`
- **`P20` (`RELICMAN`, 6 Patches, 8 Bytes):**
  `{18, 19, 86, 87, 496, 696, 742, 896}`
- **Schnittmenge `P21 ∩ P20`:** **`∅` (0 Konflikte / 0 Überschneidungen)** (`known`).

### 3.2 Szenenwechsel und Basis-Save-Kompatibilität (`known`)
Obwohl die Patch-Offsets zu 100 % disjunkt sind, **lassen sich `P21` und `P20` nicht auf demselben Basis-Save ohne Basis-Wechsel/Reset kombinieren**:
1. **Unterschiedliche Karten-/Szenen-Kontexte (`known`):**
   - `P21` startet auf der Außenkarte **`map = 3`** (`CONT3.FIC`) direkt vor der Eingangszelle `A == -5, B == -55` und triggert den Innenraum-Wechsel in `PP3MN.IO`.
   - `P20` benötigt **`scene == 12`** (`MAIN.IO L_01a9a`: `vhouse1.IO` + `ville.IO` + `relicman.IO`) samt dort intaktem `RELICMAN`-Akteur-Slot (`0x43ba[slot] > 0`, `0x449a[slot] != 0`).
2. **Kein risikoarmer Direkt-Sprung per Save-Patch (`suspected`):**
   - Ein bloßes Überschreiben von `Save 18..19 = 12` auf einem `map = 3`-Basis-Save erzeugt keinen gültigen `RELICMAN`-Akteur im `0x43ba`/`0x449a`-Block und keine passende Position auf Distanz `0`.

### 3.3 Empfohlener Bündelablauf (`Bündel S1` — 1 Sitzung mit Reset) (`known`)
- **Teil A (`P21 / PP3MN`):** Basis-Save A (`map = 3`, vor `A == -5, B == -55`) + `P21`-Patch → Betreten, Klick `mat 152`, Diff ziehen → Gegenprobe (erneutes Betreten, kein Respawn).
- **Hard-Reset / Wechsel auf Basis-Save B (`scene == 12`, unverbrauchter `RELICMAN`-Akteur).**
- **Teil B (`P20 / RELICMAN`):** Basis-Save B + `P20`-Patch → Distanz `0`, Klick `mat 160`, Diff ziehen → Gegenprobe (Reload, kein Respawn).

**Ergebnis:** Beide Proben sind **offset-konfliktfrei (`0` Überschneidungen)** und als kompaktes **2-Teile-Szenenbündel mit Basis-Reset (`Bündel S1`)** in einem gemeinsamen Testlauf ausführbar, aber **nicht** als Ein-Save-Kombi-Patch ohne Szenen-Reset.

---

## 4. Risiken (`known` / `suspected`)

1. **Unverbrauchtes `scene == 12`-Basis-Save für `P20` (`suspected`):** Ist der `RELICMAN`-Akteur im vorhandenen Save bereits konsumiert (`0x449a[slot] == 0`), spawnt `mat 160` trotz `Save 86..87 = 1` nicht. Abhilfe: Vor dem Lauf Akteur-Präsenz prüfen oder frisches `scene == 12`-Save verwenden.
2. **Verwechslung `B == -55` vs. `B == -56` bei `P21` (`known`):** Beide Zellen tragen Ebene `A == -5` auf `map = 3`; nur `B == -55` gehört zu `mat 152` (`cforme 0`), `B == -56` gehört zu `mat 158` (`cforme 1`).
3. **Verbrauch von `-16` nach Eintritt (`suspected`):** `MAIN.IO L_02d50..L_02e44` prüft `-16` lesend; ob ein Folgezweig `-16` konsumiert, wird im Save-Diff von `P21` mitgemessen.
4. **BE16-Vorzeichen-Kodierung bei `Save 26..27` (`known`):** `0x4fbd` ist ein 2-Byte-`cfwritev`-Slot in `IO.IO`; für `-1` konsistent `0xffff` (BE16 `-1`) schreiben, damit `MAIN.IO` und `PP3MN.IO` übereinstimmend `< 0` lesen.
