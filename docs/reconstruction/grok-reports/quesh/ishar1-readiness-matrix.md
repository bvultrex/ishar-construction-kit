# Ishar 1 — Laufzeit-Bereitschaftsmatrix (Konsolidierung v2, statisch)

- **Stand & Grundlage:** Konsolidierung aller statischen Ishar-1-Verträge (`N103`, `N106..N112`, `N114..N117`, `N119..N122`, `N124..N126`, `N128`, inkl. `ishar1-typed-codec-spec.json` v1 und `ishar1-typed-codec-spec.v2.json`). Keine neue Forschung.
- **Kit-Referenz:** `d4fa015` (Read-Only per `git show`, `HEAD` unverändert auf `bb42748`).
- **Regeln:** Keine Originalwerte, keine Originaltexte, keine Namen, keine Stammdaten. Preis-Gates und Preiskonstanten werden durchgehend nur symbolisch geführt (`P_ware`, `P_essen`, `P_rast`, `P_spruch`, `P_haus`). Strikte **Ishar-1-SAV-Schreibsperre**; bestehende `suspected`/`unknown`-Labels wurden unverändert übernommen und nicht hochgestuft.

---

## 0. Zuordnung der Nachträge (`N103`, `N106..N128`)

| Nachtrag | Thema / Dokument | Status für Ishar 1 |
|---|---|---|
| `N103` | Inventar, Ausrüstung & Zweihand (`ishar1-inventory-contract.md`) | Ishar 1 |
| `N106` | Bodenablage & Aufheben (`ishar1-ground-drop-pickup-contract.md`) | Ishar 1 |
| `N107` | Item-Nutzung & Verbrauch (`ishar1-item-use-contract.md`) | Ishar 1 |
| `N108` | Porträt-Transfer & Stapel (`ishar1-transfer-stack-contract.md`) | Ishar 1 |
| `N109` | Händler & Handel (`ishar1-merchant-contract.md`) | Ishar 1 |
| `N110` | Taverne (`ishar1-tavern-contract.md`) | Ishar 1 |
| `N111` | Bewegung, Uhr, Hunger, Gift, Status & Tod (`ishar1-movement-clock-death-contract.md`) | Ishar 1 |
| `N112` | Welt-Item-Interaktionen, Türen & Schlüssel (`ishar1-world-item-use-contract.md`) | Ishar 1 |
| `N113` | Native Welt-Item-Proben (Ishar 2) | **fremd** (Ishar 2) |
| `N114` | Party-Aufnahme, Entlassung, Abstimmung & Wiederkehr (`ishar1-party-recruit-contract.md`) | Ishar 1 |
| `N115` | Beziehungsmatrix (`ishar1-relations-contract.md`) | Ishar 1 |
| `N116` | Zauber (`ishar1-spells-contract.md`) | Ishar 1 |
| `N117` | Kampf & Beute (`ishar1-combat-loot-contract.md`) | Ishar 1 |
| `N118` | Native Tavernen-Export-Hash-Prüfung (Ishar 2) | **fremd** (Ishar 2) |
| `N119` | Konsolidierte Save-Map & W-01..W-07 (`ishar1-save-map-consolidated.md`) | Ishar 1 |
| `N120` | Aufklärung der 13 `unknown`-Bereiche & Zauberbuch-Padding (`ishar1-unknown-regions.md`) | Ishar 1 |
| `N121` | Welt-NPC (`DPLT.IO`, `ishar1-world-npc-contract.md`) | Ishar 1 |
| `N122` | Gebietswechsel, Speichern/Laden & Neues Spiel (`ishar1-area-saveload-contract.md`) | Ishar 1 |
| `N123` | Native Zweihand-/Schild-/U11-Proben (Ishar 2) | **fremd** (Ishar 2) |
| `N124` | Typisierter Save-Codec & JSON-Spec v1 (`ishar1-typed-codec-contract.md`, `.json`) | Ishar 1 |
| `N125` | Vorzeichen-Klärung & JSON-Spec v2 (`ishar1-sign-resolution.md`, `.v2.json`) | Ishar 1 |
| `N126` | Alchemie Code `31` & `Save 10/12` (`ishar1-alchemy-contract.md`) | Ishar 1 |
| `N127` | Native `OBJET.IO`-Pickup-Proben 61..80 (Ishar 2) | **fremd** (Ishar 2) |
| `N128` | Dialoge & Quest-Flags (`ishar1-dialog-quest-contract.md`) | Ishar 1 |

---

## 1. Bereitschaftsmatrix pro Laufzeitmodul (13 Module)

### 1.1 Kompakte Übersicht

| # | Modul | Quellen | Writes / Gates / Reihenfolge | Verbleibende `suspected`/`unknown` | Abhängigkeiten | Statisch implementierbar? | Fehlende native Proben |
|---:|---|---|---|---|---|---|---|
| 1 | **Save-Codec (`5216` B)** | `N119`, `N120`, `N124`, `N125` | vollständig (`107` Felder, `13/13` TV) | `4` unbenutzte Bereiche + Padding `k=10..19` (`unknown`); `2` Vorzeichen (`0x421c`, `0x16d4` `uncertain`) | — | **ja** (v2-Spec bit-identisch geprüft) | Real-Save-Roundtrip an Original-Profil |
| 2 | **Inventar / Ausrüstung / Stapel** | `N103`, `N108`, `N119`, `N125` | vollständig (`0..12`, `-125`, Caps `5/20/10`) | `row=3` Pixelkante, Tod bei offenem Bogen, Altinhalt Slot `12` & `0x3e22` nach Neuaufnahme, `0x16d4`-Underflow (`suspected`/`uncertain`) | M1 | **ja** (Kernlogik komplett; UI-Randpixel & Altinhalt dokumentiert) | Klickkanten, Zweihand/Schild-Rüstung, Save/Reload |
| 3 | **Boden / Aufheben / Item-Nutzung** | `N106`, `N107`, `N119` | vollständig (`0x1382..0x1486`, `L_050a7`, Porträt-Gold) | Boden-Indizes `111..127`, fehlende Wand-/Belegungsprüfung beim Drop, Code-`20`-Vormerkung abseits Index `110` (`suspected`) | M1, M2 | **ja** | Drop auf belegte/Wand-Zelle, Index `110` Gold-Vormerkung |
| 4 | **Bewegung / Hunger / Gift / Status / Tod** | `N111`, `N119`, `N120` | vollständig (inkl. zweistufigem Tod & Game Over) | keine offenen Kern-Writes (Umgebungsflag `0x41e5` & Schutzflags `0x3eee..0x3f06` in `N120` geschlossen) | M1, M2 | **ja** | 250-Frame-Gift-Takt, Stufe-1→2-Übergang im Lauf |
| 5 | **Welt / Türen / Schlüssel** | `N112`, `N119` | vollständig (`0x3b64`, `0x3b98`, `PCAVE` Formen `0..16`, `door_id=40`) | vollständige Schalter-Kombinationsmatrix in `PCAVE L_002f8..L_004c4` nur über Ziel-Arrays abstrahiert | M1, M3, M4 | **ja** (Schlüssel-/Hebel-Kern komplett; Einzelkombi-Matrix bei Bedarf nachziehbar) | Tür-Animation & Signal `19`/`20`-Timing |
| 6 | **Party / Beziehungen** | `N114`, `N115`, `N119`, `N128` | vollständig (3 Einstiege, Abstimmung, Entlassung, `0x377e`, NPC-`27`-Bypass) | Quirk Slot `12` & `0x3e22` nach Neuaufnahme (`suspected` Spielwirkung) | M1, M2 | **ja** | Abstimmungs-Grenzfälle (`yes==no`), NPC-`27`-Bypass |
| 7 | **Handel / Taverne** | `N109`, `N110`, `N119` | vollständig (Kauf, Zwei-Pass-Zahlung mit symbolischem `P_ware`/`P_essen`/`P_rast`, Desertion, Pool `0x3f18`) | fehlender Ortstabellen-Treffer (`0x3fd6`/`0x3f94`), Divisionsrichtung beim Borgen, 1-px-Gitterversatz (`suspected`); `taverne.IO` im Profil fehlend (`unknown`) | M1, M2, M6 | **ja** (unter symbolischen Preisen; Borg-Division nativ zu verifizieren) | Borg-Division bei Restschuld, Gitter-Klickkanten |
| 8 | **Zauber** | `N116`, `N119`, `N120` | vollständig (`FRISE` Wirken + `STAGE` Lernen mit `P_spruch`, Stride `+k`) | Padding `k=10..19` unbenutzt (`unknown/unbenutzt`) | M1, M4, M6 | **ja** | Lernprobe + Vorab-Abzug `P_spruch`, Timer-Abbau |
| 9 | **Kampf / Beute** | `N117`, `N119`, `N125` | vollständig (`FRISE` Party-Angriff, `GEREN` Gegner-Angriff, Munition, XP, Beute, synchroner HP-Clamp) | keine offenen Kern-Writes (`party_hp`/`npc_hp` in `N125` als `s16` geklärt) | M1, M2, M4, M8 | **ja** | Treffer-/Schadens-RNG-Verteilung, Munitions-Verbrauch |
| 10 | **Welt-NPC (`DPLT`)** | `N120`, `N121` | vollständig (5er-Batch `28..`, Heimat-Leine, `0x3958`, Item-`-39`-Versetzung NPC `40`, Respawn-Pool `60..69`) | keine offenen Kern-Writes (`0x3958`, `0x3d5a`, `0x3da2`, `0x3ffe` in `N120` geschlossen) | M1, M4, M9 | **ja** | 5er-Batch-Takt & Frontfeld-Reihenfolge `1→0→2` |
| 11 | **Gebiet / Speichern / Laden** | `N120`, `N122`, `N124` | vollständig (Zonenwechsel, `MAIN` Save/Load `5216` B, Neues Spiel `PARAM`) | `Save 0..1` (`0x421f`) unbenutzt (`unknown`); Diskmenü als einziger Speicherweg (`suspected`) | M1 | **ja** | Real-Save-Laden & Zonenwechsel-Persistenz |
| 12 | **Dialog / Quest** | `N114`, `N120`, `N128` | vollständig (`TEXTIN` + `MESSAGE` + `GEREN` + `INTMAIS` inkl. `P_haus`, `0x3728`, `0x41e4`, `0x421c..0x421e`) | `0x421c` voller Wertebereich von `odirw(0xdc)` (`uncertain`) | M1, M2, M6, M10 | **ja** (Kern-Dialog- & Quest-Fluss komplett; `0x421c`-Grenze nativ prüfbar) | `GEREN`-Erstkontakt, Bestechung `0x3728`, NPC-`27`-Abgabe |
| 13 | **Alchemie (Code `31`)** | `N107`, `N112`, `N125`, `N126` | vollständig (Befüllen `-66..-59`, `7` Trink- + `1` Weltrezept, Zweistufen-Wegwerfen, `Save 5026..5045`) | fachliche Bezeichnung „Mischbehälter“ (`suspected`) | M1, M2, M3, M4, M5 | **ja** | Sprite-Wechsel `243`/`142`, Weltrezept-Fallthrough auf Boden |

### 1.2 Modul-Details (Kurzfassung der Abhängigkeiten & Grenzen)

- **Stufe 1 (Fundament — M1, M11):** `Save-Codec` (`ishar1-typed-codec-spec.v2.json`, `5216` B, `107` Felder, `13/13` Testvektoren) und `Gebiet/Speichern/Laden` (`N122`) bilden die abhängigkeitsfreie Basis. Alle nicht-opaken Felder sind typisiert; nur `0x421c` und `0x16d4` bleiben vorzeichenseitig `uncertain`, und `4` Reservebereiche (`0x421f`, `0x1634`, `0x39a2`, `0x41ea`) + Zauberbuch-Padding `k=10..19` sind belegt unbenutzt.
- **Stufe 2 (Item- & Welt-Kern — M2, M3, M4, M5, M13):** Inventar (`N103`/`N108`), Boden/Item-Nutzung (`N106`/`N107`), Bewegung/Status/Tod (`N111`), Türen/Schlüssel (`N112`) und Alchemie (`N126`) sind vollständig spezifiziert. Alle Preis- und Verbrauchsregeln greifen sauber ineinander; einzig UI-Randpixel (`row=3`, Klickkanten) und Randfälle bei inkonsistenten Saves (`0x16d4`-Underflow, Altinhalt Slot `12`) bleiben `suspected`/`uncertain`.
- **Stufe 3 (Party, Handel & Magie — M6, M7, M8):** Party/Beziehungen (`N114`/`N115`), Handel/Taverne (`N109`/`N110`, mit symbolischen Preisparametern `P_ware`, `P_essen`, `P_rast`) und Zauber (`N116`, mit `P_spruch`) sind statisch implementierbar. Bei Handel/Taverne ist die Rundungs-/Divisionsrichtung beim Borgen über `1000` (`suspected`) nativ gegenzuprüfen.
- **Stufe 4 (Kampf, Welt-NPC & Dialog/Quest — M9, M10, M12):** Kampf/Beute (`N117`), Welt-NPC `DPLT` (`N121`) und Dialog/Quest (`N128`, mit symbolischem `P_haus`) schließen die Laufzeit ab. Alle drei Module sind statisch implementierbar; für `0x421c` (`uncertain`) bleibt der exakte Wertebereich von `odirw(0xdc)` in `MONSTRE`/`TELEP` nativ zu beobachten.

---

## 2. Querverweise und Korrekturen (frühere Nachträge → aktueller Stand)

Damit keine veralteten Adressen, Strides oder Typen in die Implementierung gelangen, gelten verbindlich folgende Korrekturen:

1. **Zauber-Stride `+2k → +k` (`N114` → `N116`, `N119` W-01, `N120`):** `Save 788` (`0x16de`) ist `Save 788 + 20s + k` (`u8`, 1 Byte pro Slot, `k = 0..9` genutzt; `k = 10..19` reines Stride-Padding), **nicht** `+2k`.
2. **Beziehungsmatrix `0x166c → 0x377e` (`N115`, `N119` W-02):** `Save 733 + c` (`0x166c`) ist Rasse/Volk (`5 × u8`); die `5 × 5`-Beziehungsmatrix liegt bei **`Save 4003 + 5a + b` (`0x377e`, `25 × s8`)**.
3. **Gold-Doppeladresse (`N119` W-03):** `Save 478 + 2c` (`0x154e`) = Tausender, `Save 3993 + 2c` (`0x3770`) = Einer (`0..999`); `Save 14..17` (`0x3f0c`/`0x3f0e`) ist der separate Goldbeute-Akkumulator.
4. **Stapelbasis `Save 4971` (`0x3e22`) (`N103`, `N108`, `N119` W-04):** Ist der persistente Stapelzähler `Save 4971 + 10c + (Code + 66)` (Caps `5/20/10`), **nicht** eine Händler-Tabelle.
5. **Attribut `Save 773 + c` (`0x16bc`) (`N110`, `N111`, `N119` W-05):** Ist Nahrung/Sättigung (`0..100`), **nicht** „Kondition“.
6. **Inventar-Stride `Save 498` (`0x1568`) (`N103`, `N119` W-06):** `Save 498 + 26c + 2k` (`5 × 13 × BE16`), **nicht** Ishar-2-Stride `30`.
7. **Positions-Header (`N122`):** Liegt in Ishar 1 kompakt bei **`Save 2..9`** (`0x137c`, `0x137d`, `0x137e`, `0x1508`), **nicht** bei `Save 3/5/7/9/19`.
8. **Tavernen-Korrekturen (`N110`):**
   - Menü-Klick-Mapping `dirb 0x18` liegt direkt in `ITAVERNE.IO` (`0x0006f..0x000f9`), nicht „in another entity“.
   - Rasten rückt **keine** Uhr vor (`ITAVERNE.IO` und `MAIN L_03a12` lassen Uhr unverändert).
   - Desertion `0x1664 = 1` triggert `FRISE L_00a37 → L_00a76` (Slot-Räumung).
   - Rekrutierungs-Link Signal `24` läuft über `FRISE L_00080 → L_0100d → L_01148 → L_011d6 → L_0133b`.
   - Entlassen-Abstimmung präzisiert: `rel[j][t] < 0` stimmt mit **Ja**.
9. **Aufklärung der 13 `unknown`-Save-Bereiche (`N119` → `N120`):** `9` Bereiche sind nun `known` (`0x3ffe`, `0x421e`, `0x3958`, `0x3d5a`, `0x3da2`, `0x3eee`, `0x3ef6`, `0x3efe`, `0x3f06`); `4` Bereiche (`0x421f`, `0x1634`, `0x39a2`, `0x41ea`) + Zauberbuch-Padding `k=10..19` sind belegt unbenutzt.
10. **Vorzeichen-Änderungen (`N124` v1 → `N125` v2):** Von `24` `uncertain`-Feldern wurden `8` auf `signed` hochgestuft (**`s8`**: `0x3728`, `0x3f18`; **`s16`**: `0x1542`, `0x1b22`, `0x3f0c`, `0x3f0e`, `0x1bb0`, `0x369a`), `14` als `unsigned` bestätigt und nur `2` (`0x421c`, `0x16d4`) auf `uncertain` belassen.
11. **Alchemie-Wegwerfen & Weltrezept-Fallthrough (`N107`/`N112` → `N126`):** Code `31` besitzt zweistufiges Wegwerfen (`FRISE L_04dee`, `0x04e1e`: erst `Save 10/12 = 0`, dann verwerfen); ein verfehltes Weltrezept `(1011, 1000)` fällt in `SOURIS.IO` nach `L_007eb` bis zum Boden-Drop durch (anders als Ishar 2).
12. **Dialog-Engine & `0x3728` (`N119` `suspected` → `N128` `known`):** `0x3728[0..69]` (`Save 3923..3992`, `s8`) ist das Pro-NPC-Geschenk-/Bestechungsregister (`-1` Erstkontakt, `0..10` Goldgabe, `20` Itemgabe); `TEXTIN.IO` deckt nur Innenräume ab, 3D-Welt-NPC-Dialoge laufen über `GEREN.IO` → `MESSAGE.IO`.

---

## 3. Priorisierte Native-Probenliste (nur Vorschlag — nichts durchgeführt)

Alle Punkte betreffen Verhalten, das sich statisch nicht abschließend belegen lässt. **Unter der Ishar-1-SAV-Schreibsperre** gilt: Proben ohne Save-Write erfolgen als **reine Beobachtung** (Read-Only-Start einer unveränderten Kopie ohne Speichern); Proben, die einen Save-Write oder Save/Reload erfordern, sind **nur in einem isolierten Wegwerf-Ordner auf einer Dateikopie und erst nach ausdrücklicher Freigabe durch den Besitzer** zulässig.

| Prio | Punkt / Modul | Was zu beobachten ist | Warum statisch nicht klärbar | Machbarkeit unter SAV-Schreibsperre |
|---:|---|---|---|---|
| **1** | **Save-Roundtrip & Byte-Reihenfolge** (M1, M11) | Bit-identischer Vergleich von `ishar1-typed-codec-spec.v2.json` (inkl. `BE16`, `s8`/`s16`-Vorzeichen, `Save 2..9`) gegen einen real geschriebenen Spielstand | Bytecode-Writer und Real-DOS-I/O wurden bislang nicht an einer neu geschriebenen Ishar-1-Datei gegengeprüft | Isolierte Kopie im Wegwerf-Ordner **nur nach Freigabe** |
| **2** | **Borg-Division bei Gold-Zahlung** (M7 — Händler & Taverne) | Exaktes Restgold nach Zahlung von `P_ware` / `P_essen` / `P_rast` über die `1000`-Grenze hinweg (`L_0062f` / `L_00ade`) | Vorzeichen-/Rundungsrichtung der ALIS-Division bei negativen Zwischeneinheiten (`suspected`) | Reine Beobachtung im RAM/Bildschirm (ohne Speichern) möglich |
| **3** | **UI-Klickkanten & `row = 3` im Inventar-/Händler-Gitter** (M2, M7) | Inklusive/exklusive Pixelkanten (`row = 3` im Bogenraster, 1-px-Gitterversatz im Händler) sowie Tod der Figur bei offenem Bogen | Hängt vom realen DOS-Maus-Clipping und der Rendering-Ausrichtung ab (`suspected`) | Reine Beobachtung ohne Speichern möglich |
| **4** | **Slot-`12`- & `0x3e22`-Altinhalt nach Neuaufnahme + `0x16d4`-Underflow** (M2, M6) | Ob nach Tod/Entlassung und Neuaufnahme auf demselben Slot Altwerte in Slot `12` / `0x3e22` wirksam werden und wie `0x16d4` bei wiederholtem `csub` reagiert | Fehlende Nullungs-Writes sind `known`, tatsächliche Spielwirkung & Underflow-Verhalten bleiben `suspected`/`uncertain` | Reine Beobachtung (ohne Speichern) oder Wegwerf-Kopie **nach Freigabe** |
| **5** | **`0x421c`-Wertebereich (`MONSTRE`/`TELEP`) & Boden-Drop-Grenzfälle** (M3, M12, M13) | Tatsächliche Werte von `odirw(0xdc) → 0x421c` (`uncertain`), Boden-Drop auf Wand-/belegte Zelle (`N106`) und Code-`31`-Weltrezept-Fallthrough (`N126`) | Dynamischer Zustand von `odirw(0xdc)` und 3D-Kollisionswirkung beim Boden-Drop sind statisch nicht geschlossen | Reine Beobachtung ohne Speichern möglich |
