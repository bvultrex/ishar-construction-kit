# Ishar 1 — Vertrag für Gebiets-/Zonenwechsel, Speichern/Laden und Neues Spiel (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`MAIN.IO` `27c5834de005`, `GERDEP.IO` `8b3f93c1acf8`, `DPLT.IO` `75182e25511b`, `PARAM.IO` `f42ea12ceffa`, `TELEP.IO` `c4f6ea8f4519`, `SOS.IO` `53ec26c819d0`, `SOSE.IO` `24c76aa0f070`, `SOSD.IO` `c3aa7a31d4d8`, `SOSI.IO` `a5aa37822fd0`).
- **Abnahmegrenze:** Rein statische Bytecode- und Dateimuster-Analyse. Strikte **Ishar-1-SAV-Schreibsperre**, kein Emulator, keine Karten- oder Startwerte aus Originaldaten, keine Originaltexte.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).

---

## 1. Gebiets- und Zonenwechsel (`MAIN.IO` `27c5834de005`, `GERDEP.IO` `8b3f93c1acf8`, `DPLT.IO` `75182e25511b`, `TELEP.IO` `c4f6ea8f4519`)

**Status:** `known`.

### 1.1 Adress-Klarstellung für Ishar 1
Die aus Ishar 2 bekannten Positions-Offsets `Save 3/5/7/9/19` gelten in Ishar 1 **nicht**. In Ishar 1 liegen alle relevanten Felder als `BE16`-Skalare im Header-Block:
- `Save 2..3` (`MAIN 0x137c`): Party-X,
- `Save 4..5` (`MAIN 0x137d`): Party-Y,
- `Save 6..7` (`MAIN 0x137e`): Blickrichtung,
- `Save 8..9` (`MAIN 0x1508`): Aktuelle Weltzone (`1..15`),
- `Save 24..25` (`MAIN 0x41e6`): Untergebiets-/Regions-ID (auch in `DPLT.IO`),
- `Save 32..33` (`MAIN 0x3eac`): Gebiets-/Szene-ID.

### 1.2 Auslöser und Write-Reihenfolge
1. **Kachel-Übergang (`GERDEP.IO 0x01174..0x011be`):** Tritt die Party auf eine Übergangskachel (z. B. Code `-82`), erfolgen die Writes in exakter Reihenfolge:
   1. `Save 32..33` (`0x3eac`) = Ziel-Gebiets-ID,
   2. `Save 2..3` (`0x137c`) = Ziel-X,
   3. `Save 4..5` (`0x137d`) = Ziel-Y,
   4. `Save 8..9` (`0x1508`) = Ziel-Zone,
   5. **`csend` Signal `14`** an Entität `0` (`MAIN.IO 0x00330 → L_0038c`) zum Nachladen der Zonen-Module und Kartengitter (`0x0080`/`0x234a`, `0x12fc` B, `MAIN.IO 0x044a2`/`0x044b3`),
   6. Neuberechnung der transienten globalen X-Position `0x3646`.
2. **Teilregions-Wechsel (`GERDEP.IO 0x0177f..0x01ae8`):** Aktualisiert `Save 24..25` (`0x41e6`) beim Betreten benannter Teilregionen.
3. **`TELEP.IO` (`c4f6ea8f4519`):** Ist **kein** allgemeiner Zonenwechsel-Mechanismus, sondern eine einmalige Sequenz-Entität (geladen von `MAIN.IO L_01976`/`L_01a93` bei `0x421e == 0`), die nur `0x421c` (`Save 26..27`) und `0x421d` (`Save 28..29 = 1`) setzt, worauf `MAIN.IO` `0x421e = 1` (`Save 30..31`) persistiert.
4. **Dynamischer NPC-Pool `60..69` (`DPLT.IO 0x00419..0x00485`):** Bei Änderung von `0x3eac != 0x422f`, `0x41e6 != 0x422e` (in Zone `12`/`15`) oder `0x1508 != 0x424e` (in Zone `13`/`14`) nullt `L_008f1` die Slots `60..69` und `L_00b7f` besiedelt sie neu (inkl. neuer Heimat `0x3d5a`/`0x3da2` und Zone `0x3910 = 0x1508`).

### 1.3 Zurückgesetzt vs. Beständig
- **Zurückgesetzt / neu geladen:** Aktive Karten-Arrays (`0x0080`/`0x234a`), Zonen-Entitäten (`MAIN.IO L_030b7`), dynamischer NPC-Pool `60..69`, transiente Vergleichs-/UI-Flags (`0x424e..0x4260`).
- **Bleibt bestehen:** Vollständiger Party-Zustand (HP, XP, Gold `0x154e`/`0x3770`, Inventar `0x1568`, Stapel `0x3e22`, Zauber `0x16de`, Beziehungen `0x377e`, Status-Timer, Alchemie-Flags `0x3eee..0x3f06`), **Bodentabelle** (`Save 34/162/290`: jeder der `128` Slots speichert seine eigene Zone `0x1486[i]`), tote feste NPCs `0..59` (`0x1b22 = 0`), Welt-/Türflags (`0x3b64`/`0x3b98`/`0x3f18`).

---

## 2. Speichern und Laden (`MAIN.IO` `27c5834de005`, `SOS*.IO` `53ec26c819d0`)

**Status:** `known`.

- **Slots & Dateinamenmuster (`SOS.IO 0x00ab6..0x00af6`):** Keine festen nummerierten Slots. Der Benutzer gibt einen freien DOS-Basisnamen mit **`1..8` Zeichen** (`dirb(0x19) ∈ 0..7`) ein; `SOS*.IO` schreibt diesen nach `MAIN 0x4220` und hängt `.SAV` an → Dateinamenmuster **`<1..8 Zeichen>.SAV`** (Dateigröße aller `.SAV`-Dateien im Profil: exakt `5216` Bytes).
- **Geschriebene Bytes & Reihenfolge (`MAIN.IO L_0480e`, `0x04816..0x04a1c`):**
  - `cfopen olocp(0x4220), 770` → exakt **`107` Einträge** = **`5216` Bytes** → `cfclose` (`0x71`):
    1. `17` `BE16`-Skalare (`0x75`, `Save 0..33`, 34 B),
    2. `90` Rohblöcke (`0x78`, `Save 34..5215`, 5182 B) in der Reihenfolge der konsolidierten Save-Map.
  - Der Lader `L_04a28` (`0x04a3c..0x04c49`) öffnet mit Modus `2` und liest exakt dieselben `107` Felder in identischer Reihenfolge (`0x74`/`0x77`).
- **Header / Version / Prüfsumme:** **Keine.** Weder Magic-Bytes noch Versionsnummer noch Prüfsumme.
- **Bedeutung von `Save 0..1` (`MAIN 0x421f`, 2 B, `BE16`):** Erster serialisierter Skalar (`0x04816`/`0x04a43`), wird aber von keinem der `98` Skripte gelesen oder beschrieben (`unknown/unbenutzt`, keine Versions- oder Prüfsummenfunktion).
- **Post-Load-Neuaufbau außerhalb des Saves (`MAIN.IO L_04a28..0x04c9c` → `L_030b7`):**
  1. *Vor `cfopen` (`0x04a28..0x04a3b`):* Beendet Live-Entitäten Typ `0x0004` und `0x0025` (`cblast`).
  2. *Direkt nach `cfclose` (`0x04c4a..0x04c99`):*
     - Synchronisiert die transienten Respawn-Vergleichscaches **`0x422e = 0x41e6`** und **`0x422f = 0x3eac`** (verhindert unerwünschten `DPLT`-Pool-Respawn unmittelbar nach dem Laden!).
     - Beendet `DPLT` (`0x0010`) und `0x000d`, weckt `SOS` (`0x0056`), ruft `L_046c3`, setzt `0x4266 = 1`.
  3. *`L_030b7` (`0x030b7..0x0313a`):* Stoppt Sound (`cdelsound`), beendet alle aktiven Entitäten (`cblast`-Schleife), lädt Kartengitter und zonenabhängige `.IO`-Module (`L_0146c`, `L_01d95`, `L_02548`) neu und setzt transiente Laufzeit-Flags (`0x424e..0x4250 = -1`, `0x4255..0x4260 = 0`) zurück.

---

## 3. Neues Spiel (`PARAM.IO` `f42ea12ceffa`)

**Status:** `known` (nur Initialisierungsregeln und -reihenfolge, keine Startwerte).

1. **Vor-Belegung Party-Grunddaten (L4–L139):** Formation `0x364c`, Namen `0x150c`, Porträt/Klassen (`0x3908`/`0x1664`), Start-Attribute, Start-Inventar `0x1568`, Stapel `0x3e22`, Start-Zauber `0x16de`.
2. **Systematische Nullung aller 5 Party-Slots (`0..4`, L145–L204):** Status-Timer (`0x15ec..0x1658`, `0x39a2`, `0x39ae`), XP `0x1536`, HP `0x1542`, Gold (`0x154e`/`0x3770`), Klassen/Attribute, vorbereiteter Zauber `0x3ee6`, Alchemie-Flags (`0x3eee..0x3f06`), Stapel `0x3e22[c][0..9]`, Zauber `0x16de[c][0..9]`, Status-Icons `0x3dec[c][0..9]`, Beziehungsmatrix `0x377e`, Formation `0x364c`, Kampf-Flags `0x3cee`, Inventar `0x1568`.
3. **Globale Skalare (L211–L216):** Nullung von `0x3e54`, `0x3e56`, `0x3f0c`, `0x3f0e`, `0x3ffe` und Setzen von `0x41e5`.
4. **Initialisierung Startfigur Slot `0` (L217–L243):** Formation, Name, Klasse, Stufe, Gold (`0x154e`/`0x3770`), Attribute, Start-Inventar.
5. **Statische Lookup- und Spieltabellen (ab L245):** Waffenprofile `0x366e`, Welt-/Stammdatentabellen (`0x3c00`/`0x3c34` ff.).

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Save-Dateiformat:** Ishar 1 schreibt roh `5216` Bytes (`107` Felder, kein Header, keine Prüfsumme) unter freiem DOS-8.3-Namen `<1..8 Zeichen>.SAV` (`SOS*.IO`), ohne feste Slot-Nummerierung.
2. **Positions-Header:** `Save 2..9` (`0x137c..0x137e`, `0x1508`) statt `Save 3/5/7/9/19`.
3. **Post-Load-Respawn-Guard:** `MAIN.IO` kopiert `0x41e6 → 0x422e` und `0x3eac → 0x422f` direkt nach `cfclose`, bevor `L_030b7` die Zone neu aufbaut.
4. **Bodentabelle über Zonenwechsel:** Bleibt unverändert persistent, da jeder der `128` festen Slots seine eigene Zone (`Save 290 + i`) trägt.

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur per `git show` geprüft; `HEAD` bleibt unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statisch; keine Builds, keine Tests, keine native Abnahme.

- **`src/lib/ishar/ishar1-save-layout.ts` vs. konsolidierte Save-Map:**
  - **100 % Übereinstimmung im Rohlayout:** Dekodiert `MAIN.IO 0x4816..0x4a1c` (Writer) und `0x4a43..0x4c49` (Reader) direkt aus dem Modul, verifiziert den SHA-256-Hash `27c5834de005…`, exakt `107` Felder, exakt `5216` Bytes, alle `17` Skalar-Felder als `be16` (2 Bytes) und alle `90` Block-Felder mit exakter Breite — **0 Abweichungen bei Offsets, Breiten oder Skalar-Endianness**.
  - **Konkrete Lücken auf Codec-/Laufzeit-Ebene:**
    1. Alle `90` Block-Felder sind nur als `storage: 'opaque'` modelliert; ein typisierter High-Level-Codec (analog zu `save-codec.ts` für Ishar 2), der `BE16`-Arrays (`0x1536`, `0x1542`, `0x154e`, `0x1568`, `0x1b22`, `0x3770` …) von `u8`/`s8`-Blöcken (`0x16de`, `0x3e22`, `0x377e`, `0x3eee..0x3f06`) unterscheidet, fehlt noch.
    2. Keine Ishar-1-Zonenwechsel-, `PARAM.IO`-Neuspiel- oder Post-Load-Rebuild-Laufzeit im Stand `d4fa015`.

---

## 6. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle im synthetischen `5216`-Byte-Save-Puffer (`MAIN.IO` `27c5834de005`, keine Original-Startwerte):

1. **TF-01 — Save/Load-Roundtrip (`5216` B, `MAIN L_0480e`/`L_04a28`):**
   - *Vorbedingung:* Synthetischer RAM-Zustand mit gesetzten `17` Skalaren (`BE16`) und `90` Blöcken.
   - *Erwartung:* Serialisierung erzeugt exakt `5216` Bytes ohne Header/Prüfsumme; Einlesen restauriert alle `107` Felder bitgenau, `Save 0..1` (`0x421f`) unverändert durchgereicht.
2. **TF-02 — Dateinamenmuster (`SOS.IO 0x00ab6..0x00af6`):**
   - *Vorbedingung:* Eingabe mit `1..8` Zeichen (z. B. `TEST01`).
   - *Erwartung:* `MAIN 0x4220` enthält `TEST01.SAV`; leere Eingabe (`len == 0`) wird abgewiesen (`0x00aa2`).
3. **TF-03 — Post-Load-Guard verhindert Sofort-Respawn (`MAIN 0x04c4a..0x04c57`):**
   - *Vorbedingung:* Save mit `Save 24..25 = 35` (`0x41e6`), `Save 32..33 = 7` (`0x3eac`), leerem Pool `60..69`.
   - *Erwartung:* Nach dem Laden gelten `0x422e == 35` und `0x422f == 7` → `DPLT.IO` löst beim ersten Tick **keinen** Pool-Respawn aus.
4. **TF-04 — Kachel-Zonenwechsel (`GERDEP 0x01180..0x011be`):**
   - *Vorbedingung:* Party betritt Übergangskachel `-82` aus Zone `1`; Bodenitem `i = 5` liegt in Zone `1` (`Save 295 = 1`).
   - *Erwartung:* Writes in Reihenfolge `0x3eac` → `0x137c` → `0x137d` → `0x1508 = 6` → Signal `14`; **`Save 295` bleibt `1`** (Bodentabelle bleibt über Zonenwechsel erhalten).
5. **TF-05 — Neues Spiel Nullungs-Reihenfolge (`PARAM.IO L145–L216`):**
   - *Vorbedingung:* Vorbelegter RAM mit Alt-Resten in Status-Timern, Beziehungen, Alchemie-Flags `0x3eee..0x3f06` und `0x3ffe`.
   - *Erwartung:* Nach Nullungsphase sind alle 5 Slots in `0x15ec..0x1658`, `0x39a2`, `0x39ae`, `0x3ee6`, `0x3eee..0x3f06`, `0x3e22[0..9]`, `0x16de[0..9]`, `0x3dec[0..9]`, `0x377e`, `0x3ffe` gleich `0`.
