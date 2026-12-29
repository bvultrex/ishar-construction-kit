# Codex-Handoff 2026-11-14: Grok-Helferberichte (Quesh, Alderaan, Hoth)

Stand: 2026-11-14, Europe/Berlin. **Die Arbeit ruht seit 2026-11-03.** Seit der Pause gibt es keine neuen Commits auf den unten genannten Branches (geprüft am 2026-11-14).

**Kontext (Stand 2026-12-29, Europe/Berlin):** Arbeitsbranch `workbench/playable-slice` steht mindestens auf `d4fa015` (neuer als `78326d8`, davor `da466ac` → `6e4ee7c`; D1/D2 von Codex behoben). Nachträge bis 49 sind integriert; die Nachträge 50–160 (§5.4r–§5.4dx) warten auf Codex. **Welle 18–21 & Welle 24–25 Hoth (`3a/3b` komplett inkl. N156; `6a` & `B7-T7` nativ) abgeschlossen; Welle 22–29 (`D10/D11/E15/E16`, `C13-B/A13-B/A8-neg/T8/T3-UI`, `S1`, `4A/4B`, `5a`, `6b`, `6d/K6`, `W24-B`, `P13`-Zwischenstand) für Alderaan abgeschlossen.** Native Ishar-1-Proben warten auf Entscheidung des Projektinhabers.

Dieses Dokument fasst alle Nachträge, die Fixtures, die Kit-Lücken und die offenen Punkte zusammen. **Nichts davon ist im Kit integriert** (Stand 2026-11-14; den späteren Stand nennt der Kontext oben). Codex prüft und entscheidet über jede Integration.

## 1. Zweck und Regeln

- **Audit first, edit second.** Zuerst gegen Bericht und Fixture prüfen, dann den Code ändern.
- **Keine Originaldaten committen:** keine Originaldateien, Kartenbytes, Bilder, Saves oder Speicherdumps.
- **Evidenzlabels** gelten pro Aussage:
  - `known`: im Original gemessen oder im Code kausal belegt.
  - `suspected`: aus dem Code abgeleitet, aber nicht im Lauf bestätigt.
  - `unknown`: offen.
- **User-Maps nie ohne Opt-in umschreiben.**
- **Im Zweifel originalgetreu:** Bei Abweichungen gewinnt das Originalverhalten.
- **Save-Patches** gibt es nur auf Kopien unter `private/`. Jedes Byte steht in `save_patches.md`. Ergebnisse aus solchen Läufen sind als „mit Patch“ markiert.

**Public/Private-Grenze**

- Öffentlich erlaubt:
  - Offsets, Code-Formeln und Zustandsänderungen, die aus dem Code folgen
  - IDs und CONT-Zellen
  - Koordinaten eigener Patches (markiert „mit Patch“)
  - Save-Dateinamen und UI-Klickpunkte aus dem Spielinterface
  - Code-Konstanten, z. B. XP-Grenze 31000, angezeigter Preis 580 po, Speichergebühr 1000
  - Bot-Namen
  - Commit- und Hash-Präfixe mit 7 oder 12 Zeichen
  - synthetische Testwerte
- Nur privat (auf der Box unter `/workspace/ishar/codex-support/*/private`, im Repo als Verweis `SW-…`):
  - echte Save-Werte (HP, Gold, XP, MENTAL, Level, Psi)
  - Charakternamen und Party-Positionen aus Saves
  - Hashes über 12 Zeichen
  - Personennamen
  - Rohdumps

## 2. Branch-Tips (Stand 2026-11-14)

| Branch | Tip | Inhalt |
|---|---|---|
| `grok/reports-2026-10-18` | `ece3adf` (Nachtrag 26), danach dieser Handoff | Berichte unter `docs/reconstruction/grok-reports/` (Index: `README.md`, Unterordner `quesh/`, `hoth/`, `alderaan/`) |
| `grok/hoth-contract-fixtures` | `fd5beb6` | 250 synthetische Vektoren, Stand Hoth-Commit `ff50403` |
| `workbench/playable-slice` | `c786e0f` | Quesh' `HANDOFF_2026-11-03.md` im Repo-Root. Davor kommt der letzte Codex-Commit `155b22d` vom 2026-10-18. |

- Die Basis der Berichte ist `workbench/playable-slice` @ `bb42748` (Code-Stand `319819c`).
- Quesh' Handoff ist **verifiziert**. Commit `c786e0f` fügt `HANDOFF_2026-11-03.md` hinzu (208 Zeilen, Datei im Repo-Root). Dieser Handoff hier ersetzt ihn nicht, sondern fasst den späteren Stand bis Nachtrag 26 zusammen.
- Die gelöschte Fixtures-README bleibt auf dem Remote gelöscht.
- `check-output.txt` und `probe-output.txt` werden nie gepusht.

## 3. Übersicht der Nachträge

Der Index mit Links zu jeder Datei steht in `docs/reconstruction/grok-reports/README.md`. Die Labels gelten pauschal, die Details stehen im jeweiligen Bericht.

| Nachtrag | Dateien | Inhalt | Label |
|---|---|---|---|
| Grundstock, 1–3 | `quesh/README`, `dataflow-ishar1/2`, `pickup-contract-ishar2`, `combat-contract-ishar2`, `hebel-tuer-trigger-ishar2`, `tableau-editor`, `zeit-ishar2`; `alderaan/REFERENCES`; Hoth `ABNAHME_2026-10-18`, `DIAGNOSE_ROTE_PRUEFER`, `XP_GOLD`, `CONT_WRITEBACK(_2)`, `HEBEL_TUER(_2)`, `TUER8`, `TUER28_ZEIT`, `ACTOR69`, `FIXTURES_2026-10-18` | Datenfluss NPC/Monster/Item, Pickup-, Kampf- und Hebel/Tür-Verträge Ishar 2, Zeit und Speichersperre, TABLEAU-Editor. Dazu Hoth-Abnahmen für XP/Gold, CONT-Writeback, Türen 5/8/28, Actor 69 und der erste Fixtures-Branch. | Pickup confirmed/known; TABLEAU statisch; sonst gemischt |
| 4 | `combat-contract-ishar1`, `magic-contract-ishar2`, `party-contract-ishar2` | Kampf Ishar 1 mit Level-up, Magie und Party Ishar 2 | gemischt known/suspected |
| 5 | `HOTH_ABNAHME_2026-10-18_STEP_RESET` | Tür 5 ist gleich Original. Tür 6 (Hebel) hat keinen Reset. GERDEP `L_013af` setzt die Türen 5/9/17 zurück, leert die Kontaktliste `0x4b80[0..2]` und weckt Entities mit `0x0c=33`. | Tür 5/6 known; 9/17 suspected; Kit-Lücke suspected |
| 6 | `magic-contract-ishar1` | Magie Ishar 1: Zauberliste, Lernen beim Trainer, Kosten, Timer | suspected (statisch) |
| 7 | `party-contract-ishar1/2`, `dialog-text-contract-ishar2`, `quest-flags-contract-ishar2`, `flagcheck-ishar2.py`, `shop-tavern-contract-ishar1`, `npc-dialog-contract-ishar1`, `HOTH_FIXTURES_ISHAR1_MAGIE` | Party-, Dialog-, Quest-Flag-, Shop/Taverne- und NPC-Dialog-Verträge, Magie-Fixtures. Das Flag-Skript liest nur Offsets. | statisch, known/suspected je Punkt |
| 8 | `HOTH_ABNAHME_2026-11-03_ISHAR1_SAVE` und Updates | Abnahme des Ishar-1-Saves | known/suspected je Punkt |
| 9 | `HOTH_FIXTURES_ISHAR1_SHOP_PARTY` | Fixtures für Shop, Taverne und Party in Ishar 1 | gemischt |
| 10 | `save-map-ishar1` | Vollständige Save-Map Ishar 1 (5216 Bytes), soll `ISHAR1_SAVE` in `save-maps.ts` ersetzen | known/suspected je Feld |
| 11 | `tuer-hebel-trigger-ishar1`, `monster-ki-ishar1/2`, `HOTH_FIXTURES_ISHAR1_SAVEMAP` | Tür/Hebel-Trigger Ishar 1, Monster-KI Ishar 1/2, Abnahme der Save-Map. Quesh-Verträge rückwirkend bereinigt. | gemischt |
| 12 | `alderaan/REFERENCES`, Hoth `STEP_RESET`, `TUER9_ZONE`, `SAVEMAP`, `SHOP_PARTY`, `HOTH_FIXTURES_MONSTER_KI` | Bereinigte Fassungen; Monster-KI-Fixtures MK01–MK10 und MK21–MK28 | gemischt |
| 13 | `tuer-hebel-trigger-ishar1` (Korrektur der T4-Türkante), `dungeon-karten-ishar1`, `MONSTER_KI` bereinigt | Dungeon-Karten Ishar 1: Zellwerte, Zonen, Laufregeln | known/suspected |
| 14 | `dungeon-karten-ishar1` | Zellwerte → Renderer/Trigger, 21 Wertklassen, Tests R1–R5 | known/suspected |
| 15 | `HOTH_GESAMTBILD_KIT_ABWEICHUNGEN` | Kit-Abweichungen nach Priorität: Save-Map, Shop/Party, Monster-KI | gemischt |
| 16 | Hoth-Bereinigungen, `SAVEMAP` (Rasse `733+c` kausal), `save-map-ishar1` (Gold Tausender/Rest), `dungeon-karten-ishar1` (Außenrenderer, Sprites, Außenmodule) | Rasse per Patch belegt; Außenmodule je Zone | Rasse known (mit Patch); Renderer suspected |
| 17 | `io-komposit-format` | ALIS-.IO-Ressourcen Ishar 1: Tabelle, Bitmap, Komposit `0xFF` | known (Struktur) |
| 18 | Quesh-Bereinigungen, `save-map` (`0x1c3e` = Countdown), `monster-ki-ishar2` (Tabelle `0x4d88`, 114 Einträge), `dungeon-karten` (MCAVE-Sprite-Indizes) | Bereinigung und Ergänzungen | gemischt |
| 19 | Quesh-Bereinigungen, `hebel-tuer-trigger-ishar2` Teil 3 (Zone an Tür 9) | Hashes ≤ 12 Zeichen, Werte nur privat | gemischt |
| 20 | Hoth-Bereinigungen; Fixtures `02ad7a4` | KEYPOS synthetisch | – |
| 21 | Hoth-Bereinigungen (Klickpunkte aus dem Code) | – | – |
| 22 | `HOTH_DIAGNOSE_2026-10-18_ROTE_PRUEFER` bereinigt | – | – |
| 23 | `alderaan/REFERENCES` bereinigt | Patch-Ergebnisse sind als „mit Patch“ markiert | gemischt |
| 24 | `shop-tavern-contract-ishar1`, `save-map-ishar1`, `tuer-hebel-trigger-ishar1`, `SHOP_PARTY`, `MONSTER_KI`; Fixtures `2666fe4` | Speichergebühr 1000 Gold (SOS.IO), Hebelstand, T5c/Hebel 14; 248 Vektoren | Speichergebühr known |
| 25 | `SHOP_PARTY`, `MONSTER_KI`; Fixtures `42d010e` | Verteilung der Gebühr bestätigt (SG03/SG05 known). In Ishar 2 kostet Speichern kein Gold. 249 Vektoren. | known |
| 26 | `SHOP_PARTY`, `MONSTER_KI`, `shop-tavern-contract-ishar1`; Fixtures `ff50403` | n=3 und n=4 per Patch-Lauf bestätigt (SG04 known, SG06 neu). Belegung über Klassenbyte ≠ `0xFF`. Die Bytes ab 4741 sind ein Artefakt des `0xFF`-Patches. | known (mit Patch) |

Insgesamt gibt es **26 Nachträge** zuzüglich Grundstock und diesem Handoff.

## 4. Fixtures und Kit-Probe

- Branch `grok/hoth-contract-fixtures` @ `fd5beb6` enthält **250 Vektoren**, alle synthetisch (Hoth `ff50403`).
- Die Kit-Probe lief zuletzt über den IO.IO-Pfad: **70/248 Vektoren bestehen** (Stand vor SG06, Hoth 2666fe4 / 42d010e).
  - Codex sollte die Probe gegen 250 neu laufen lassen.
- Die fehlenden Vektoren gehen fast vollständig auf die Lücken in Abschnitt 5 zurück.

## 5. Kit-Lücken, in empfohlener Integrationsreihenfolge

### 5.1 Ishar-1-Speichergebühr (known)

- Jedes Speichern kostet **1000 Gold** (SOS.IO `L_00b5e`/`L_00cf8`). Der Abzug erfolgt vor dem Schreiben.
- `n` ist die Zahl der Slots, deren Klassenbyte `728+c` ≠ 255 ist. Jeder Charakter zahlt `1000 div n`.
- Rest und Fehlbetrag übernimmt der erste zahlungsfähige Charakter in Slot-Reihenfolge.
  - Bei n=4 zahlt jeder 250.
  - Bei n=3 ist die Aufteilung 334/333/333.
- Unter 1000 Gold gesamt erscheint Meldung **−21 „SIE HABEN KEIN GOLD MEHR.“**, und es wird nicht gespeichert.
- **Ishar 2:** Speichern kostet kein Gold.
- Fixtures: SG01–SG06.

### 5.2 Ishar-1-Tür- und Hebel-Layout (known/suspected je Punkt)

- Zellwerte:
  - 46–65 und 82–85 sind Türen.
  - 66–69 sind Hebel.
  - −80..−82 sind Übergänge.
  - −1..−25 und −40..−43 sind Spezialwände (Meldung 17 mit k; k=2 ist der Händler).
- **Kantenregel aus `value mod 4`:** 66 → Blickrichtung 4, 67 → 2, 68 → 1, 69 → 3. Man steht auf der Hebelzelle selbst.
- Hebel:
  - Hebel 2 auf (25,52), Blick 2, Byte 4665.
  - Hebel 13 auf (23,32), Blick 4, Byte 4676 (mit Patch belegt).
  - Hebel 14 auf (35,11), Blick 1, Byte 4677, mit den Türen 4641/4642 (T28/T29) (mit Patch belegt).
- Byte 2117 ist ein Halte-Countdown.
- Dazu gehören der STEP_RESET-Pfad (GERDEP `L_013af`, Kontaktliste, Typ-33-Wecken; suspected) und die Fixtures LV01–LV03.

### 5.3 Monster-KI und Respawn (gemischt)

- Monster-KI Ishar 1 und 2 fehlen im Kit vollständig (MK01–MK10, MK21–MK30).
- Ishar 1: Beim Laden wird nicht neu gewürfelt. Ein Kartenwechsel löscht die Akteure 60..69 (known).
- Ishar 2:
  - Beim Zonenwechsel werden die Akteure 90+ auf den Spawnpunkten neu erzeugt. Wandermonster gibt es in den Zonen 44/47/48/58.
  - In Zonen ohne Wandermonster werden sie gelöscht.
  - Beim Laden werden Position und HP neu gewürfelt (known).
  - Die Zonentabelle `0x4d88` hat 114 Einträge.
- `save-actors.ts readActorSave` passt bereits (MK25).

### 5.4 Shop: Spaltenwahl und Stapelzähler Ishar 1

- Nur der Käufer (Porträtspalte) zahlt, und zwar genau den angezeigten Preis (known).
- Der Stapelzähler `4971+10c+(item+66)` steigt beim Kauf um die Sortimentsmenge qty, begrenzt auf den Deckel D: neuer Zähler = min(D, alt + qty). qty ist 5 für −57, 20 für −58, sonst 1. Im Kit steht 7629, Index item+59 (Offset known seit Nachtrag 31).
  - **Korrektur 2026-11-14:** Die frühere Angabe „+1“ gilt nur für Stapelcodes mit qty = 1. Siehe Nachtrag 30 (Alderaan STK: −58 in leeren Stapel, 0 → 20) und Nachtrag 31 (Quesh, MARCHAND L_007a1). Bei vollem Stapel folgt Meldung −43 ohne Abbuchung (T2r).
- Der Stapelbereich ist −66..−57 statt −59..−49 (known, SH07).
- Stapelkappe: −57 → 5, −58 → 20, sonst 10 (known seit Nachtrag 31, MARCHAND L_007a1).
- Gold-Offsets: Tausender `478+2c`, Rest `3993+2c`, je BE16.
- Inventar: `498+26c+2k`, int16 BE, 13 Slots.

### 5.4b Korrektur Pickup Ishar 2 (Nachtrag 32, 2026-11-14)

- **A1 (known, Listing):** In Ishar 2 geht Code 10 über Porträt oder Handfeld als Gold an die Figur und **nicht ins Gepäck**: Einheiten 1026+2c += Geldbeutel 16–17, Tausender 1006+2c += Geldbeutel 14–15 plus Übertrag, danach 14–17 = 0; das Objekt ist verbraucht (FRISE 0x0032b, `L_04825`/`L_06865`). Das Kit (`receiveOriginalGround`, `f4cf659`) schreibt Code 10 derzeit in 1036+30c+2s; `check-original-ground-roundtrip-local.mjs` erwartet das ebenfalls. Siehe Nachtrag 32, A1.
- Weitere fehlende oder abweichende Writes (Nachtrag 32):
  - **A2:** Bodenablage schreibt zusätzlich T50c8[id] = Blickrichtung (Save 8039+id); das Kit stellt den alten Snapshot wieder her.
  - **A3:** Ablage von Code 9 auf Handfeld 9/10 (1036+30c+18/20, Rüstung +0) fehlt im Kit.
  - **A4:** Tausch mit belegtem Slot (Rüstung nur für −29..−26 angepasst) fehlt.
  - **A5:** Aufnahme aus einem Slot (Übergabe an andere Figur, Slot → 0, Rüstung −=) fehlt.
  - **A6:** Code 9 auf Material 100 bei 0x4aa0 == 1 setzt 0x4f13 = 3 (Save 20–21); fehlt (außerhalb Karte 1).
- **Stand Kit (Nachtrag 35, `playable-slice` `1f96371`):** A1 erledigt in `6a3632f`, A2 erledigt in `1f96371`. Für den 9/10-Pfad ist zwingend nur noch **A3** (Handfeld) offen; A4–A6 kommen später.

### 5.4c Originalabnahme Pickup Ishar 2 (Nachtrag 33, 2026-11-14)

- **Original-EXE-Reload für Ishar 2 / Objekt 9 / CONT1 ist known (mit Patch):** Aufnahme, Ablage in Rucksack oder Hand, Speichern und Reload in der Original-EXE. Der Save-Diff ist genau 336/536/736+i → 0 und das Inventarwort 1036+30c+2s → i; der Blick 8039+i bleibt. Beim Vergleich die Uhr (44–49) und den Neuwurf der Akteure ≥ 90 tolerieren.
- **Code 10 ist ein Goldbeutel (known, mit Patch; Nachtrag 34, korrigiert B7 aus Nachtrag 33):** Am Porträt gilt Einheiten 1026+2c += Wort(16–17) mit Übertrag (Summe > 999 → Tausender += Summe div 1000, Einheiten = Summe mod 1000), Tausender 1006+2c += Wort(14–15), danach 14–17 → 0. Es gibt keinen Slot-Write, das Objekt bleibt nicht in der Welt. Belegt mit HIPG (Beutelbetrag ≠ 0, Werte privat) und Reload in der Original-EXE. Damit ist **A1 aus §5.4b nativ bestätigt**. Die frühere Beobachtung „verbraucht, ohne Wirkung“ kam daher, dass der Beutel in HIPA leer war.
  - Die Kit-Abweichung bleibt: `receiveOriginalGround(…, 10, …)` in `f4cf659` schreibt 10 in 1036+30c+2s.
  - Objekt 10 über den Handplatz ist weiter **suspected** (nicht gespielt).

### 5.4d I2-Shop-Roundtrip (Nachtrag 36, 2026-11-14)

- **known (ohne Patch, Original-EXE-Reload):** Ishar 2, CONT1 selector 6, Ware −61, Preis 1800, Empfänger c0 ab `START.SAV`. Gold- und Inventarbytes (1007, 1026, 1027, 1036, 1037) stimmen mit `EXPECTED.SAV` aus `check-original-shop-roundtrip-local.mjs` überein; nach Reboot, Reload und Wiederspeichern bleiben sie unverändert.
- Kit-Hinweise:
  1. Das Skript wählt bei mehreren SAVs alphabetisch `FINALE.SAV` und Empfänger c1. `ISHAR2_DIR` darf nur `START.SAV` enthalten, oder die Quelldatei muss explizit gewählt werden.
  2. Die Kit-Richtung „east“ (Code 1) bewegt im Original auf Spalte−1. Bitte prüfen.
  3. Offset 7577 (Block 0x4b80) ändert sich beim Neuspeichern; Bedeutung offen.

### 5.4e Hitbox Code 9 (Nachtrag 37, 2026-11-14)

- **known (Original-EXE, Eingabe mit Patch):** Die Aufnahme-Hitbox von Code 9 auf CONT1 ist ein festes Rechteck x 116..141 × y 104..123 (Spielkoordinaten, inklusiv). Sie entsteht aus OBJET-Form 40 plus Objekthöhe −42 (Formkollision, keine Bitmap-Maske).
- **Kit-Abweichung:** `6a3632f` nutzt das Bitmap-Rechteck des SVG-`<image>`. Ihm fehlen y 104..116, es nimmt fälschlich y 124 an, und seitlich reicht es nur bis etwa x 139.
- **Vorschlag:** Das Rechteck aus OBJET-Form plus Objekthöhe berechnen: `128+ox ≤ x ≤ 128+ox+ex`, `77−(Z+oz+ez) ≤ y ≤ 77−(Z+oz)`. Objekt 10 (Form 16, rechnerisch x 122..134, y 101..119) ist nur abgeleitet.

### 5.4f Hitbox Code 10 (Nachtrag 38, 2026-11-14)
- Bericht: `code10-hitbox-edges.md` (Hoth). known: x 122..135, y 101..119 inklusiv (14×19), Rechteck, keine Maske.
- Regel (known, Form 40 und 16 konsistent): x 128+ox .. 128+ox+ex; y 77−(Z+oz+ez) .. 77−(Z+oz), Z = −42. Vergleich `<=` in start.exe suspected.
- Kit 21bc808: Objekt 9 stimmt; Objekt 10 fällt auf Bitmap-Rechteck zurück (suspected ~121..133 × 106..124). Vorschlag: {x:122, y:101, width:14, height:19} bzw. allgemein aus Form + Objekthöhe.

### 5.4g I2-Shop Stapelware (Nachtrag 39, 2026-11-14)
- Bericht: `i2-shop-stack-cases.md` (Alderaan). selector 6, Ware −50, qty 5, Preis 300, Deckel 10, Zähler 7629+20c+(Code+59). Vier Fälle known per EXE-Reload; Gold/Inventar/Stapel-Bytes identisch mit Kit.
- Teilbündel: min(D, alt+qty), voller Preis wird trotzdem abgebucht.
- Kit-Abweichungen (Verhalten): Original hat einen gemeinsamen Text für Stapel/Rucksack voll; nach Ablehnung bleibt Ware in der Hand, Meldung braucht Quittierklick.
- Offen: voller Rucksack, Stapel in der Hand, Code −49 mit Deckel 20, Offset 7577.

- **Korrektur:** Der Hinweis „Nachtschließung fehlt im Kit“ war falsch; sie war bereits in `21bc808` über SAV-Phase 90/91 angeschlossen, Phase 3 ist in `64a3c4f` browsergeprüft. Offen bleibt nur die Uhrfortschreibung.

### 5.4h Itemtransfer-Prüfung cb511ba/de424b7 (Nachtrag 40, 2026-11-14)
- Bericht: `item-transfer-check-cb511ba.md` (Quesh), rein statisch gegen FRISE. Keine Abweichung in Nichtstapelcodes, Handtausch-Rüstungsregel und Empfängerrouting.
- Grenzen: L_02610 (Charakterblatt) nicht im Kit (Entnahme ohne Handlungsprüfung suspected); Kit lehnt Tausch mit nicht unterstützten Altcodes ab (vorsichtiger); Freigabe nur bei T4bbc == 0 suspected.

### 5.4i Nativer Ladetest der Codex-Exportdatei (Nachtrag 41, 2026-11-14)
- Bericht: `codex-export-native-load.md` (Hoth). START und `START.SAV-9-received.SAV` hash-gleich mit Codex' Vorgabe (Präfixe e685cd690257 / 74378c770176); Kit 64a3c4f „1 cases passed“.
- known: Export lädt nativ, Objekt 9 im Inventar von Figur 0, nicht mehr am Boden; Neuspeicherung + Reload: 17 Bytes Diff, alle erklärt (Uhr 45/48/49, 14 Bytes Akteur-Neuwurf 90–92). Pickup-Bytes identisch zur nativen Aufnahme.
- suspected: `--controlled-placement` setzt die Party auf die erste begehbare Zelle am Kartenrand; dort ist ein fremdes Bodensprite sichtbar (vermutlich auf einer gemeinsamen Parkposition geparkte Objekte, Wert privat).
- Offen: reguläres Gehen ab Exportposition, nativer Load des controlled-input-Stands, `--controlled-gold`.

### 5.4j Stapelweitergabe 26e290c (Nachtrag 42, 2026-11-14)
- Bericht: `stack-transfer-check-26e290c.md` (Quesh), statisch gegen FRISE. Keine Abweichung (ganz/ein Stück, Rest am Cursor T4bbc, Quelle nur bei Zähler 0 gelöscht, Ziel gleicher Code 0..10 sonst erster freier 0..8, Deckel 20 für −49 sonst 10, Bilanz geht auf).
- Listinglücke geschlossen (Budget 4096, Ende 0x02d4f); im Vertrag `pickup-contract-ishar2.md` per Nachtrag korrigiert.
- Grenzen: Klickzone 0x02cbb als Zahlenanzeige suspected; Kit lehnt Weitergabe auf Handfeld ab (vorsichtiger); loc100 in L_03580 unknown.

### 5.4k Waffenpfad 97a7367 (Nachtrag 43, 2026-11-14)
- Bericht: `weapon-path-check-97a7367.md` (Quesh), statisch gegen FRISE 02e20/03b98. Keine Abweichung.
- known: Waffen −116..−90 (0x02e36), Profil T4a08 27×4 Byte nur aus PARAM (0x00f58), nicht im Save; zweihändig = Feld 2 mod 10 == 2 (12 Waffen). Reservierung −125 in der anderen Hand (0x02ea1/0x02eea), belegt → Ablehnung ohne Write (0x02f0b). Freigabe L_03b98 bei Entnahme (0x02c6d) und vor jeder Handablage (0x02e32).
- Abgelehnte Tausche: Original gibt zuerst frei, dann Prüfung; Kit prüft zuerst. In allen Ablehnungsfällen keine Writes, keine verwaiste Reservierung. Einziger Pfad „reserviert, aber abgelehnt“: L_0315b bei T4bbc ≠ 0, mit gehaltener Waffe vermutlich unerreichbar (suspected).
- Vertrag `quesh/pickup-contract-ishar2.md`: Nachtrag „Zweihand-Reservierung und L_03b98“.

### 5.4l LOGO-Palette-6-Modtest I1/I2 (Nachtrag 44, 2026-11-14)
- Bericht: `logo-palette6-modtest.md` (Alderaan). Modkopien via `npm run mod:logo-probe` (Kit 64a3c4f), Ziel-SHAs stimmen (I1 0c5d8f5cc9ea, I2 b33a15437d82); geändert nur LOGO.IO (Bild-Offset 20172) plus Manifest.
- known: Original startet mit Modkopie (I2 nach Sprachwahl); zweiter Lauf identisch; 311 Originale und ORIGINALROOT vorher = nachher.
- known: Farbe 0 wirkt nur im VGA-Rahmen (10800 px Overscan, nur mit DOSBox-X overscan=10 sichtbar), im 320×200-Bild 0 rote Pixel. Grund: Logo-Hintergründe nutzen nur Index 5, Sprites behandeln Index 0 als transparent.
- Vorschlag (nicht umgesetzt): sichtbarer Test über tatsächlich genutzten Index, etwa 5. Entscheidung bei Codex.
- Offen: Übergang LOGO → Spiel nicht geprüft; Kit-Feld `verification` steht weiter auf `prepared-not-tested-in-original`.

### 5.4m Stapel-Handadapter c3df950 (Nachtrag 45, 2026-11-14)
- Bericht: `hand-runtime-check-c3df950.md` (Quesh), statisch gegen FRISE 02e20–03348/03580. Beide Kernfälle liefern im Original dasselbe Ergebnis wie im Kit (known); Restblockade 0x03161, alter Stapel 0x03212/0x0322c, Doppelslot-Unterdrückung 0x0326b, Sentinel-Freigabe L_03b98 und AND-Rüstungsregel passen. Die frühe Buchung (0x02e2e) liegt im Kit hinter den Prüfungen, mit gleichem Ergebnis außer H1.
- **H1, Abweichung (known), Entscheidung bei Codex:** gehaltener Stapel auf Handfeld mit −125. Kit lehnt ab (`placeOriginalHandItem` Z. 18, Button deaktiviert). Original bucht über 0x02e2e bis zum Deckel und geht über 0x03012 nach L_03348, ohne Slot-Write und ohne Freigabe: bei vorhandenem Slot gültige Zusammenführung, sonst Zähler ohne Slot; Folgezustand des Cursors suspected. Empfehlung: mindestens die Zusammenführung bei vorhandenem Slot nachbilden.
- Vertrag: Nachtrag „Stapel auf Handfeld, Reihenfolge der Mengenwrites“; JSON um addendum_2026_11_14_stack_gap/_twohand/_stack_hand ergänzt.

### 5.4n Ausrüstungsplatz 12 (Nachtrag 46, 2026-11-14)
- Bericht: `slot12-adapter-check-83d51c0.md` (Quesh), statisch gegen FRISE 0x026cf–0x02a66; Adapter 83d51c0/17245f4 unverändert bis 8b2a4ee. Keine Abweichung, alle Punkte known.
- Nur −89..−82 nach Slot 12 (0x027d2/0x027e8, 0x0294c); Speicherung Code+1 (0x029b4/0x02a23), Lesen Code−1; Rüstung nach L_03f22, beim Tausch erst neu addieren (0x02a3e), dann alt abziehen (0x02a5c), Kit netto mit & 255, gleiches Ergebnisbyte; Write-Reihenfolge nur in RAM-Zwischenständen verschieden.
- Kit strenger (keine Abweichung): alte Werte außerhalb des Bereichs abgelehnt, Routing über Slot-12-Band zu 11/13/14 gesperrt.
- H1 aus §5.4m ist in Kit 83852b4 umgesetzt (Codex).

### 5.4o Stapel-Handadapter nativ (Nachtrag 47, 2026-11-14)
- Bericht: `hand-stack-native-check.md` (Hoth). Beide Kernfälle in Ishar 2 nativ wie vom Kit erwartet; Inventar- und Zählerbytes identisch zur Erwartungsdatei (323f0fc0bd9f = Codex' Browserexport), sonst nur Uhr und Akteur-Neuwurf 90–92 (known). Mengenbilanz geht auf, keine Duplikation; Reload in neuer Session ohne unbekannte Bytes.
- Hinweis Lesart: „dritte Figur“ und „viertes Gepäck“ sind im Kit-Generator beide Figur 3 (die vierte Figur); geprüft wurde die Generator-Lesart.
- B2 (known): Linksklick auf einen Stapel hebt im Original nur eine Einheit; ganzer Stapel nur über Tausch an den Cursor. Kit-Aufnahme nicht geprüft; falls das Kit den ganzen Stapel per Klick nimmt, weicht es ab.
- B3 (known): Bei offenem Charakterblatt öffnet der Disk-Knopf kein Speichermenü.
- Offen: Kit-Stapelaufnahme; Fälle −125, Zielcode 16, Teilübernahme bis Deckel 20, Nicht-Stapel gegen Stapel im Rucksack; Rucksack-Tausch nur beobachtet (suspected).

### 5.4p TAVERNE-Zahlungsvertrag Ishar 2 (Nachtrag 48, 2026-11-14)
- Bericht: `taverne-payment-contract.md` (Quesh), statisch, TAVERNE.IO ea315973f218 (= Hash des Kit-Prüfers), fünf synthetische Fälle. Ishar 1 hat nur ITAVERNE.IO.
- Zahlung (known): belegte Figuren (Klasse ≠ −1) c = 0..4, Anteil ⌊Preis/n⌋ (L_00bff). Pass 1 (0x004b8–0x00574): Anteil zahlen oder alles (0/0). Pass 2 (0x0057c–0x00628): erste Figur, die den Rest deckt, zahlt ihn; davor zahlen alle alles. Borgen über L_00b6f.
- Preis (known): t = |B| − 1, Taverne nur bei 0 < |B| < 16; Preis = 500 + 40t (0x001ae).
- Zu wenig Gesamtgold (known): Meldung −21 (0x00239/0x0025d), Abbruch, kein Save-Write.
- Write-Reihenfolge (known): Stunde Save 44, Tick Save 48, Essensnachricht, Gold Pass 1 dann Pass 2 (Tausender 1006+2c, dann Einheiten 1026+2c), danach Nahrung 1326+c nur bei HP > 0.
- **Kit-Abweichungen:** `original-tavern.ts` Z. 10 prüft beim Essen die Klasse statt HP > 0 (eine belegte Figur mit HP ≤ 0 zahlt mit, isst aber nicht, known). Nahrung > 127: Original liest signed (+40-Zweig), Kit nimmt 100-Zweig (Vorkommen unknown).
- Grenzen: Division mit Abschneiden gegen 0 suspected; nativ belegt nur Einzelzahler t = 2.

### 5.4q Sichtbarer LOGO-Modtest Palette 6 / Index 5 (Nachtrag 49, 2026-11-14)
- Berichte: `logo-palette6-visible-index.md` und `logo-palette6-visible-modtest.md` (Alderaan).
- Kandidat (analytisch): Palette 6 / Index 5 in I1 und I2 (LOGO-Bilder identisch). Sichtbar 44093 von 64000 px (Hintergrund 44086, Emblem 7), deterministisch I1 43930 / I2 43934; Hintergrund opak, Index nicht animiert. Zweiter Platz Index 17 (3012 px). Index 0: 0 sichtbare px. Kit-Zahl 109307 zählt über alle dekodierten Bilder (Hintergrund 320×300 plus Einträge 12–15 und Emblem) und passt zum Kandidaten. Risiko: Einträge 12–15 nutzen ebenfalls Index 5.
- Nativer Test (Kit c472220, known): `mod:logo-visible-probe` exit 0 in beiden Spielen, Ziel-Hashes stimmen (I1 6a1f8bf02cfb, I2 08caa6f1a1cc), geändert nur LOGO.IO plus Manifest. In je zwei Starts ca. 44000 px schwarz → rot, alle an Index-5-Positionen; Rest im Referenzrauschen. Rahmen, Index 17, Schrift und Emblem unverändert. Übergang nach dem Logo: Titel und Intro normal, 0 rote Pixel (Palette wird zurückgesetzt). Quellen vorher = nachher.
- Risiken: Zwei I2-Läufe hingen im Logo wegen verlorener Leertasten der Tastenautomatik (auch bei der Referenz); mit Fokus-Tasten liefen alle vier Kontrollläufe normal. Spätere Programmteile mit eigenen Paletten ungeprüft. Kit-Feld `verification` steht weiter auf `prepared-not-tested-in-original`.

### 5.4r Nachtrag 50 – Code-16-Effekte (Quesh)
- Bericht: `quesh/code16-effects-check-f2a77b9.md` (Quesh, 2026-11-16), statisch: Kit `f2a77b9` (`original-hand-runtime.ts` `placeOriginalHandItem`, `playtest.tsx`) gegen FRISE.IO 27117c124caf.
- Stimmt (known): Gehaltene Stapel −59..−51 auf ein Handfeld mit Code 16 buchen in den Effektzweig 0x03069–0x03157: −59..−56 → Save 12 (main 0x4c3a) += q·1000/100/10/1, −55..−52 → Save 10 (main 0x4c38) += q·1000/100/10/1, −51 → Save 10 = −1; danach Cursor leer, kein Slot- oder Zählerwrite. −50/−49 auf 16: Abbruch ohne Tausch, im Kit und im Original gleich (0x03161).
- **D1 (known):** Kit Z. 22–30 fängt jeden gehaltenen Code auf Code 16 ab, auch Nicht-Stapel. Ohne Menge entsteht NaN, Save 10 oder 12 wird auf 0 gesetzt und der Gegenstand verschwindet (`held: null`). Der Button ist aktiv (`playtest.tsx` Z. 1305). Das Original tauscht über `L_0315b` (0x03053): Code 16 an den Cursor, gehaltener Code in den Slot, Rüstungstausch. Bei Zweihandwaffen setzt 0x02ea1/0x02eea vorher −125 in der anderen Hand, sonst Abbruch bei 0x02f0b.
  - **Empfehlung:** originalgetreuen Tausch umsetzen; mindestens ablehnen (`null`) statt Save 10/12 zu nullen. Betroffen: `original-hand-runtime.ts` Z. 22–30 und `playtest.tsx` Z. 1305.
- **D2 (suspected):** `L_03b98` (0x02e32) gibt −125 der anderen Hand auch bei Ziel 16 frei; das Kit kehrt vorher zurück (Sentinel-Behandlung Z. 54). Der Zustand ist über belegte Pfade nicht erreichbar, nur über einen inkonsistenten Spielstand.
- Offen (unknown): fachliche Bedeutung von Save 10/12 (main 0x4c38/0x4c3a); native Erreichbarkeit von D2; wie Code 16 in ein Handfeld gelangt.

### 5.4s Nachtrag 51 – Lauschen t2 nativ (Alderaan)
- Bericht: `alderaan/lauschen-t2-native.md` (Alderaan, 2026-11-16), nativ in der Original-EXE, **ohne Patch**, gegen Kit `f2a77b9`; drei Läufe (A einmal Lauschen, B zweimal nach Reboot und Reload, C Kontrolle ohne Lauschen).
- **Übereinstimmung (known):** Taverne t2 über Ereignis 17 (CONT3), Button 1 „Lauschen“ zeigt sofort TEXTIND 102 (100 + t), Text wortgleich zum Kit; bleibt bis zum verbrauchten Schließklick, danach Tavernenmenü. Keine persistenten Writes: Vorher/Nachher-Diff nur die Uhr-Offsets (Stunde, Tick), das einzelne Akteurbyte trat auch in der Kontrolle auf. Kit `persistentWrites 0` passt.
- **Offen (unknown):** Die Code-Vorbedingung in TAVERNE 0x0010b (kein Objekt am Zeiger, 0x2d16 = 0; FRISE-Flag 0x2ab7 = 0) bildet das Kit nicht explizit ab; nativ nicht provoziert, keine Abweichung beobachtet. Hinweis an Codex: optional explizit abbilden.
- Grenzen: nur Taverne t2 und nur bei Tag; Nachtvariante nur aus dem Code (MAIN 0x03169 ohne Tagesphasenprüfung), andere Tavernen (101..110) nicht nativ geprüft. Die Echtzeituhr während der Textrolle ist eine erwartete Plattformgrenze.

### 5.4t Nachtrag 52 – Tavernenzahlung mit mehreren Zahlern nativ (Hoth)
- Bericht: `hoth/taverne-multipayer-native.md` (Hoth, 2026-11-16), nativ in der Original-EXE gegen `payOriginalTavernMeal` (Kit `f2a77b9`, Mehrzahler `7aa9e34`); Taverne t = 2, Preis 580 = 500 + 40·2. Gold- und HP-Eingänge **mit Patch** (TMPA–TMPF), Save und Reload je Fall stabil.
- **Übereinstimmungen (known):**
  - Fall 1 (gemischte Goldstände, Borgen über die Tausendergrenze, Restschuld aus Fehlbeträgen): Gold und Nahrung bytegleich zum Kit. 58 Fremdbytes nur im ersten Lauf nach dem Booten, vermutet Welt-/Akteurzustand.
  - Fall 2 (Restschuld in Pass 2, mehrere Beitragende): Endzustand bytegleich außer Uhr.
  - Fall 3 (Summe 1 unter dem Preis): keine Preis-/ok-Leiste, Ablehnungsmeldung, kein Write; Meldungsindex −21 nur vermutet (kein Debugger).
  - Fall 4b (Klasse 255, HP > 0): zahlt nicht, isst aber; Zahler-Gate (Klasse) und Esser-Gate (HP) auch nativ getrennt.
- **Fall 4 (HP ≤ 0) nativ nicht erreichbar:** Der erste Bewegungsschritt wandelt eine belegte Figur mit HP ≤ 0 in einen Nicht-Zahler um (Klasse 255, Gold 0, dazu Writes auf 991/1478/7120/8036); ihr Gold wird nicht verteilt. Auf dem erreichbaren Zustand ist das Kit bytegleich.
- **Vermutete Abweichung (suspected):** Dem Kit fehlt die Todesumwandlung beim Bewegungsschritt. Sie liegt vor `payOriginalTavernMeal` (kein Fehler der Zahlung) und ist im Browser ungeprüft; ein solcher Spielstand würde im Kit mit n = 5 statt n = 4 zahlen.
- **Offen (unknown):** Preis ≥ 1000 (t ≥ 13); Teilung mit Rest (n = 3/4); Summe genau gleich Preis; Bedeutung der vier Bytes 991/1478/7120/8036; Reihenfolge der Writes und Null-Writes (kein Debugger).

### 5.4u Nachtrag 53 – Code-16-Vertrag Nicht-Stapel & Zweihandwaffen (Quesh)
- Bericht: `quesh/code16-twohand-reservation-contract.md` (Quesh, 2026-12-21), statisch: FRISE.IO 27117c124caf gegen Kit `f2a77b9`. Präzisiert D1/D2 aus Nachtrag 50 (§5.4r). Alle Testwerte synthetisch.
- **D1-Testfälle für Codex (alle known, FRISE):** Startbasis synthetisch Save 10 = 123, Save 12 = 456, Rüstung 1336+c = 20, alle Stapelzähler 0; in allen Fällen bleiben Save 10/12 und die Stapelzähler unverändert.
  - T1a: Code 9 auf Handfeld 16 → Tausch über `0x03053 → L_0315b`; Cursor 16, Slot = 9.
  - T1b: Einhandwaffe auf 16 bei belegter Gegenhand → Tausch, Gegenhand unverändert.
  - T1c: Schild −29..−26 auf 16 → Tausch, Rüstung + armour(S) mod 256 (`0x032d8`), 16 zieht nichts ab.
  - T2: Zweihandwaffe auf 16, Gegenhand 0 → Reservierung −125 (`0x02ea1`/`0x02eea`) und Tausch.
  - T3a: Zweihandwaffe auf 16, Gegenhand anders belegt → Abbruch `0x02f0b`, keine Änderung (Kit: `null`, Button aus).
  - T3b: Zweihandwaffe auf 16, Gegenhand −125 → `L_03b98` löscht, Reservierung neu, Tausch gelingt.
  - T4 (Defensivfall D2): Stapel −57×3 bzw. −50×2 auf 16 mit Gegenhand −125 → `L_03b98` (0x02e32) setzt die Gegenhand auf 0; −57×3 bucht Save 12 += 30, −50×2 bricht ab (Cursor bleibt).
- **D2:** „Handfeld = 16, Gegenhand = −125“ ist innerhalb FRISE über alle `0x2d8e`-Schreibstellen statisch nicht regulär erreichbar (known); für das Gesamtspiel (andere Skripte, Ausgangsstände) suspected.
- **Kit-Anpassungen in `f2a77b9`:**
  - `original-hand-runtime.ts` Z. 22 auf `old === 16 && incomingStack` einschränken (verhindert das Nullen von Save 10/12; minimale Stufe: Nicht-Stapel liefern dann `null`). Optional die D2-Defensivzeile nach `L_03b98` im Stapelzweig.
  - Für den vollständigen Originaltausch `old === 16` in `original-hand-runtime.ts` Z. 32 und in `original-inventory-runtime.ts` Z. 47 (nur für `handSlot !== undefined`) zulassen, ohne 16 pauschal transferierbar zu machen. `playtest.tsx` Z. 1305 braucht keine eigene Änderung.
  - Folgepunkt (unknown): Danach liegt `{id: 16}` am Cursor; das erneute Ablegen bzw. Verwerfen von 16 (`FRISE 0x03a31`, 0x4c38/0x4c3a) ist ungeklärt.

### 5.4v Nachtrag 54 – Todesumwandlung nativ eingegrenzt (Alderaan)
- Bericht: `alderaan/death-to-nonpayer-native.md` (Alderaan, 2026-12-21), nativ in der Original-EXE, **mit Patch** (HP 0 und Gold ≠ 0 auf Slot 2, SW-DTN-3), gegen Kit `f2a77b9`. Präzisiert Fall 4 aus Nachtrag 52 (§5.4t).
- **Auslöser (known):** nicht beim Laden, nicht bei Drehung, nicht bei Warten/Zeitablauf (50 s, Stundenwechsel), sondern exakt beim Bewegungsschritt auf ein begehbares Nachbarfeld. Statisch bestätigt in `FRISE.IO @ 0x00a81`: `L_00ae1` (HP ≤ 0 und Klasse ≠ −1) → `L_00c12` + `L_05f26`; der Aufruf erfolgt auch bei Gebäude-Flag `0x4aa0 == 1` (dieser Zweig nativ nicht separat geprüft).
- **Die vier offenen Bytes aus Nachtrag 52 sind geklärt (known, Save/Reload-stabil):**
  - `991`: XP Low-Byte → 0 (`L_05f26 @ 0x05fd5`)
  - `1478`: Charakter-/Porträt-ID → 255 (`L_00c12 @ 0x00c1c`)
  - `7120`: 5×5-Formationsraster, Eintrag des Slots → 0 (`L_05f26 @ 0x0601e`)
  - `8036`: Porträt-/Status-Overlay-Flag → 0 (`L_05f26 @ 0x05f30`)
  - dazu `1278` (Klasse → 255, `0x00c26`) und `1011`/`1031` (Gold → 0, `0x00c30`/`0x00c3a`).
- **Abgrenzung `7577` (`0x4b81`):** kein Write der Todesumwandlung; positionsabhängig und beim Rückschritt wieder 0 (Abgrenzung known, Semantik innerhalb `0x4b80` suspected).
- **Kit-Abweichung (jetzt known, bisher suspected):** `original-tavern.ts` trennt Klasse und HP korrekt, aber die automatische Todesumwandlung (`L_00ae1`/`L_00c12`/`L_05f26`) und die Writes auf `991`, `1478`, `7120`, `8036` fehlen im Kit-Runtime `f2a77b9`. Eine Figur mit HP ≤ 0 bleibt im Kit nach Bewegung Zahler, solange Klasse ≠ 255.
- Grenzen: nur HP = 0 nativ (HP < 0 laut `FRISE 0x00ae6` gleich); weitere von `L_05f26` genullte Felder waren im Basisstand schon 0.

### 5.4w Nachtrag 55 – Reservierung −125 und Effektcode 16 nativ (Hoth)
- Bericht: `hoth/code16-reservation-native.md` (Hoth, 2026-12-21), nativ in der Original-EXE, Eingänge **mit Patch** (SW-C16A–F), gegen Kit `f2a77b9` (`placeOriginalHandItem`). Bestätigt nativ den Stapelzweig aus Nachtrag 50/53.
- **Alle 6 Fälle known, im Fachdiff bytegleich mit dem Kit und Save/Reload-stabil (Reload ändert nur Uhr-Bytes):**
  - `C16A`: `−59×3` auf Code 16 → Offset `12..13` +3000 (mit Patch 50 → 3050).
  - `C16B`: `−55×4` auf Code 16 → Offset `10..11` +4000 (mit Patch 70 → 4070).
  - `C16C`: `−51×3` auf Code 16 → Offset `10..11` = −1 (gesetzt, nicht addiert).
  - In A–C jeweils Cursor leer, Slot 16 und Empfänger-Zähler unverändert.
  - `C16D`: Zweihandwaffe `−114` mit `−125` entnehmen (Reservierung frei) und in leere Hände ablegen (`−125` neu gesetzt); kein Verlust, keine verwaiste Reservierung.
  - `C16E`: `−114` gegen Code 9 tauschen → `−125` der alten Figur freigegeben, bei der Zielfigur neu gesetzt.
  - `C16F`: Stapel `−50×3` auf reserviertes Handfeld `−125` → frühe Mengenbuchung bis Deckel 10, `−125` bleibt im Slot, Rest am Cursor; Mengenbilanz 12 = 12.
- **Offen (unknown):** übrige Effektcodes (`−58..−56`, `−54..−52`) und Ablehnung `−50`/`−49` auf 16; 16-Bit-Überlauf bzw. Abbau der Akkumulatoren; Zweihandwaffe bei belegter Gegenhand; Ablage in Hand 10; Stapel-Klick auf `−125` bei Restmenge 0; Rüstungs-Tausch `−29..−26`; Browserabnahme im Kit.

### 5.4x Nachtrag 56 – Vertrag `{id: 16}` am Cursor (Quesh)
- Bericht: `quesh/code16-cursor-drop-contract.md` (Quesh, 2026-12-21), statisch: FRISE.IO 27117c124caf und SOURIS.IO 78df7c73f880 gegen Kit `f2a77b9`. Folgepunkt aus Nachtrag 53 (§5.4u). Alle Testwerte synthetisch.
- **Kernergebnisse (known):**
  - Handfeld (`L_02e20`): leer → ablegen; Nicht-Stapel/Zweihandwaffe/Stapel → Tausch (bei `−125` in der Gegenhand Freigabe über `L_03b98`); Ziel `−125` → Abbruch ohne Write.
  - Rucksack: Porträtablage `L_03bef` in den ersten freien Slot 0..8 (voll → Abbruch), Direktklick `0x026c3` → Ablage/Tausch über `L_02e20`.
  - Boden: `SOURIS.IO 0x007b0`–`0x00a1b` schreibt nur Save 352/552/752/8055 und leert den Cursor; bei Klick auf eine Figur der Rassen 25/41 kein Drop.
  - In allen drei Wegen bleiben Save 10/12 unverändert.
  - Verwerfen über `FRISE 0x03a31` ist zweistufig: bei Akkus ≠ 0 erst Save 10/12 = 0 ohne Cursor-Clear (`{id: 16}` bleibt), erst wenn beide 0 sind, wird der Cursor gelöscht.
- **Testfälle für Codex (known, synthetisch; Start Save 10 = 123, Save 12 = 456, Rüstung 20, Cursor `{id: 16}`):**
  - C1 Hand leer → abgelegt, Cursor leer. C2a Hand Code 9 → Tausch. C2b Hand Schild → Tausch, Rüstung − armour(S). C3 Zweihandwaffe mit `−125` → Tausch, Gegenhand 0. C4 Klick auf `−125` → Abbruch. C5 Hand Stapel `−50`×6 → Tausch, Zähler an den Cursor.
  - C6a Porträt, Rucksack frei → erster freier Slot. C6b Rucksack voll → Abbruch. C6c Direktklick auf belegten Rucksackslot → Tausch.
  - C7 Boden-Drop (map 1) → Frontzelle in 352/552, map 752, facing 8055; Save 10/12 unverändert.
  - C8a Verwerfen bei Akkus ≠ 0 → Save 10/12 = 0, Cursor bleibt. C8b Verwerfen bei Akkus = 0 → Cursor leer.
- **Kit-Anpassungen (`f2a77b9`):**
  - `code === 16` in `simpleOriginalInventoryCode` (`original-inventory-runtime.ts:6`) aufnehmen; sonst bleibt `{id: 16}` nach dem D1-Fix am Cursor gefangen (Soft-Lock). Nebenwirkungen geprüft (Rüstung 0, kein Waffen-/Stapel-/Ausrüstungscode).
  - Boden-Drop (`original-ground-runtime.ts:40`) für 16 nur zusammen mit Sprite und Hitbox freischalten; die Boden-Hitbox von 16 ist derzeit unknown.
  - `0x03a31` optional als eigene Runtime-Funktion (`discardOriginalCursorItem`) abbilden.
- Außerhalb des Slices (known im Code): Actor-Sonderpfad `SOURIS 0x007c6` (Rassen 25/41), Benutzen `L_03ccf`/`L_03e06`.

### 5.4y Nachtrag 57 – Stapelware Code −49 mit Deckel 20 nativ (Alderaan)
- Bericht: `alderaan/stack-code49-cap20-native.md` (Alderaan, 2026-12-21), nativ in der Original-EXE, Eingänge **mit Patch** (SW-S49-1..10), gegen `placeOriginalHandItem` (`limit = id === -49 ? 20 : 10`) in Kit `f2a77b9`. Schließt den offenen Punkt „Deckel 20 für −49 bei Teilübernahme“ aus Nachtrag 47.
- **Alle drei Fälle known, bytegleich mit dem Kit und Save/Reload-stabil** (Zähler `7629 + 20c + 10`, also 7639/7659/7679):
  - Fall 1, unter Deckel: `7 + 6 → 13`, Cursor danach leer.
  - Fall 2, Teilübergabe bis exakt 20: `9 + 15 → 20`, Rest 4 am Cursor, danach auf c2 abgelegt.
  - Fall 3, voller Stapel bei 20: 6 auf 20 → keine Überfüllung, Rest 6 am Cursor, danach auf c2 abgelegt.
  - Mengenbilanz in allen Fällen erhalten (13, 24, 26).
- 0 Abweichungen außerhalb der Spieluhr (45, 48, 49) und der EDPLT-Akteur-Neuwürfelung beim Laden.
- Grenzen: nur Hand-zu-Hand auf gleichem Code; `−125`, Effektcode 16 und Shop-Kauf von −49 nicht Teil dieses Pakets. Die Cursor-Restmenge ist nicht speicherbar (Disk-Button gesperrt, `FRISE 0x00982`) und wurde über Bild plus Ablage belegt.

### 5.4z Nachtrag 58 – Slot 12 (Rüstung) nativ (Hoth)
- Bericht: `hoth/slot12-armour-native.md` (Hoth, 2026-12-21), nativ in der Original-EXE, Eingänge **mit Patch** (SW-S12A–F), Figur 0, gegen den Slot-12-Adapter in Kit `f2a77b9` (`original-equipment-runtime.ts`). Bestätigt Nachtrag 46 (§5.4n) nativ.
- **Alle 6 Fälle known, im Fachdiff bytegleich mit dem Kit und Save/Reload-stabil (Reload ändert nur Uhr 45/48/49):**
  - `S12A`: Anlegen `−89` → gespeichert `−88`, `1336` +4.
  - `S12B`: Ablegen gespeichert `−86` → `−87` am Cursor, `1336` −3.
  - `S12C`: Tausch `−89` gegen `−86`, `1336`: 10 → 11 (mit Patch).
  - `S12D`: 8-Bit-Rand `254 + 4 − 3 → 255` (mit Patch): kein Zwischen-Clamping, reine 8-Bit-Modulo-Arithmetik; der RAM-Zwischenstand zwischen `cadd` und `csub` bleibt ohne Debugger unknown.
  - `S12E`/`S12F`: Nicht-Rüstungscode 9 auf leerem bzw. belegtem Slot 12 wird abgelehnt: 0 Fachwrites, Cursor behält 9 (Kit `null`).
- **Offen (unknown):** übrige Codes aus `−89..−82`; Unterlauf unter 0; fremde gespeicherte Werte außerhalb `−88..−81`; Ausrüstungsplätze 11/13/14; Figuren `c = 1..4`.

### 5.4aa Nachtrag 59 – Vertrag Ausrüstungsplätze 11, 13 und 14 (Quesh)
- Bericht: `quesh/equip-slots-11-13-14-contract.md` (Quesh, 2026-12-21), statisch: FRISE.IO 27117c124caf (`L_026cf`–`0x02a66`, `L_03f22`, `L_02bb7`) gegen Kit `f2a77b9`. Testfälle E1–E9 synthetisch.
- **Gemeinsame Mechanik (known):** Speicherung `Code + 1`, Entnahme `− 1` ohne Codebereichsprüfung. Tauschreihenfolge `L_029ec`: Slot-Write, `L_02bb7`, + Rüstung neu, Cursor = alt − 1, `L_02bb7`, − Rüstung alt; 8-Bit-Modulo, Endbyte wie `(arm + neu − alt) & 255`. Band-Umleitung `0x027b3`–`0x02826`: ein gehaltener Code geht unabhängig vom geklickten Band in seinen Zielslot (11/12/13/14). Kein `hp > 0`-Gate, nur offenes Charakterblatt.
- **Slot 11** (`1058 + 30c`, Codes `−81..−60`): Rüstung aus der Tabelle `L_03f22`. Wert-Gate `S = Save[1301+c] + Save[1296+c]` (Schwellen für −63/−65/−67/−69/−71) mit Meldung 100; Flag-Gate `Save[111+c]` mit Meldung 101. Ablehnung ohne Write.
- **Slot 13** (`1062 + 30c`, Codes `−49..−40`): Rüstung 0, keine Gates. Überschneidung mit Stapelcode −49: Ablage/Entnahme berührt keine Stapelzähler (`T4bbc`/`T4bd4`).
- **Slot 14** (`1064 + 30c`, Codes `−39..−30`): Rüstung 0, keine Gates. Sondereffekt `L_02bb7` für −31 bei Ablage, Entnahme und Tausch: toggelt `Save[6561+a]` zwischen 0 und −4 für `a = 90..110` mit `Save[4911+a] == 43`.
- **Kit-Abgleich (`f2a77b9`):** `original-equipment-runtime.ts` unterstützt nur Slot 12; `playtest.tsx:1300` blendet Slots 11/13/14 aus. Slot-11-Codes und -Rüstungswerte sind in `original-inventory-runtime.ts` schon vorhanden, `−48..−40` und `−39..−30` nicht. Empfohlene Reihenfolge: Slot 11 (Gates ergänzen) → Slot 14 (inkl. −31-Toggle) → Slot 13 (zuerst `−48..−40`, −49 bis zur Klärung der Stapel-Überschneidung ausklammern).
- **Offen:** Band-Umleitung im Kit (Produktentscheidung); Schleifengrenze `a <= 110` bei 110 Save-Bytes `0..109` (suspected, im Kit konservativ bis 109); passive Auslesungen von Slot 13/14 durch andere Routinen (unknown).

### 5.4ab Nachtrag 60 – Waffen & Schilde im Handpanel nativ (Hoth)
- Bericht: `hoth/hand-weapons-shields-native.md` (Hoth, 2026-12-21), nativ in der Original-EXE, Eingänge **mit Patch** (SW-HWSA–F), gegen Kit `f2a77b9` (`takeOriginalInventoryItem`, `placeOriginalInventoryItem`, `placeOriginalHandItem`).
- **Alle 6 Teilfälle known, im Fachdiff bytegleich mit dem Kit und Save/Reload-stabil (Reload ändert nur Uhr 45/48/49):**
  - `HWSA`: Schild `−29` von Figur 1 in die freie Hand von Figur 0 → `1337` −6, `1336` +6.
  - `HWSB`: Schild `−29` gegen `−27` tauschen → `1336` +4 netto, `−27` am Cursor (danach bei Figur 2 abgelegt, +2); Rüstungssumme konstant.
  - `HWSC`: Schild `−28` aus der Hand ins Gepäck (Porträtklick) → `1336` −3, Ziel-Rüstung unverändert.
  - `HWSD`: Zweihandwaffe `−114` auf freie Hand bei belegter Gegenhand (Code 9) → Abbruch, 0 Writes, `−114` bleibt am Cursor (Kit `null`).
  - `HWSE`: Zweihandwaffe `−114` in Hand 10 → Reservierung `−125` in Hand 9, Cursor leer.
  - `HWSF`: Einhandwaffe `−116` gegen `−115` tauschen → keine `−125`-Reservierung, Gegenhand bleibt.
- **Offen (unknown):** Schildcode `−26`; Tausch Schild gegen Nicht-Schild; Code `−25` (Kit: Einzelablage +4, Tausch 0); 8-Bit-Rüstungsrandfälle im Handpanel; Zweihand gegen Zweihand; Entnahme aus Hand 10 mit Freigabe `−125` in Hand 9; übrige Waffencodes `−116..−90`; RAM-Write-Reihenfolge (kein Debugger); Browserabnahme im Kit.

### 5.4ac Nachtrag 61 – Bodenablage-Randfälle Code 9 & Gold 10 nativ (Alderaan)
- Bericht: `alderaan/ground-drop-edge-cases-native.md` (Alderaan, 2026-12-21), nativ in der Original-EXE auf CONT1, Eingänge **mit Patch** (SW-GDE-1..11), gegen Kit `f2a77b9`.
- **(a) Unbegehbare CONT1-Zelle (`A = 0xFF`, known):** keine Abweisung durch Kartenkollision, denn `SOURIS 0x008cf` prüft nur `ctstform(512, 0) == -1`. Code 9 und Gold 10 landen direkt auf der Frontzelle (Gold-Betrag in 14..17 bleibt erhalten), Save/Reload stabil. Echte Blockierung entsteht nur beim Klick auf die Trefferfläche eines vorhandenen Bodenobjekts (Maske 512); ein Klick auf ein freies Bodenpixel legt ab.
- **(b) Überlagerte Objekte Code 9 + Gold 10 (known):** konfliktfrei gleichzeitig auf derselben Zelle (`345/545/745/8048` und `346/546/746/8049` plus `14..17`), Save/Reload stabil. Die Aufnahme-Reihenfolge ist fest nach ID (höhere ID zuerst: Gold 10 vor Code 9), unabhängig von der Ablagereihenfolge, weil `AFFOBJ` die Entitäten aufsteigend `0..110` erzeugt und `ctstform(512, 0)` die zuletzt erzeugte zuerst trifft. Bei der Aufnahme bleibt `8048`/`8049` stehen.
- **Kit-Vergleich (`f2a77b9`):** 0 Abweichungen über alle 5 Übergänge (`dropOriginalGround`, `pickOriginalGround`, `receiveOriginalGround`, `playtest.tsx`, `originalGroundSprites`) außerhalb der Uhr (44..49) und EDPLT (2700..7400). Das Kit sperrt `A = 0xFF` ebenfalls nicht, blockiert Klicks auf ein anderes Bodenobjekt und legt 10 im DOM über 9.
- Grenzen: nur CONT1 (Frontzelle), nur Code 9 und Gold 10; `map ≠ 1` (Ablage auf eigener Zelle, `SOURIS 0x009c2`) und weitere Objektcodes nicht geprüft.

### 5.4ad Nachtrag 62 – Bodenablage- & Hitbox-Vertrag inkl. Code 16 (Quesh)
- Bericht: `quesh/ground-drop-codes-hitbox-contract.md` (Quesh, 2026-12-21), statisch: SOURIS.IO 78df7c73f880, AFFOBJ.IO 40b882fbadff, OBJET.IO 51ec1fdf24be gegen Kit `f2a77b9`. Testfälle G1–G5 synthetisch. Ergänzt Nachtrag 56 (§5.4x, Boden-Hitbox von 16 dort unknown).
- **Zulässige Bodenablage-Codes (known):** ausschließlich positive Welt-IDs (`0x2d16 > 0`) bei `0x4aa0 == 0`; die ID ist direkt der Index in `T2aba`/`T2b84`/`T2c4e`/`T50c8` (Save `336/536/736/8039 + id`), sichtbar in `AFFOBJ` nur `id ∈ 1..110`. Alle negativen Codes (`< 0`) sind nicht auf dem Boden ablegbar (`L_00a1f` enthält nur punktuelle Trigger). Sonderpfade: 16 auf NPC (kein Drop), 2..6 und 17..22.
- **Code 16 (known):** Boden-Sprite `241 + depth` (im Cursor-/Inventarmodus 254 bei `0x4c38 != 0 || 0x4c3a != 0`, sonst 241); Form 23 (`material = 528`, `origin = [-9, 0, 13]`, `extent = [20, 1, -26]`); Hitbox bei `X = 0, Z = −42`: `{x: 119, y: 106, width: 21, height: 27}`. Gegenprüfung Code 9 (Form 40) und 10 (Form 16): pixelgenau identisch zum Kit.
- **Ausnahmen zur vereinfachten Hitbox-Formel (known):** zwingende `min`/`max`-Normalisierung je Achse bei negativem Extent (Code 16, Form 23: `ez = −26`); Spezial-Versätze (`dz = +44` für 17..22, `+70` für 7/23, `map 4` für 2..6); `cforme` nur bei `depth == 0`; Blickrichtungs-Gate `T50c8 == facing` nur auf `map ≠ 1`; Klick-Gate `x < 256 && y > 72`; Priorität nach Spawn-Reihenfolge, nicht nach Z-Sortierung.
- **Kit-Abgleich `original-ground-runtime.ts` (`f2a77b9`):** drei kleine Ergänzungen für Code 16 – Z. 12 Hitbox, Z. 22/25 Basis-Sprite 241, Z. 40 Zulassung in `dropOriginalGround`. `pickOriginalGround` passt bereits.
- **Offen:** unteres HUD-Clipping bei `y_max = 132` (suspected, nicht nativ vermessen); weitere positive Welt-IDs auf `map ≠ 1` außerhalb des Slices.

### 5.4ae Nachtrag 63 – Tavernen-Mehrzahler-Randfälle nativ (Alderaan)
- Bericht: `alderaan/taverne-multipayer-edge-cases-native.md` (Alderaan, 2026-12-21), nativ in der Original-EXE, Taverne t = 2 (Preis 580), Eingänge **mit Patch** (SW-TME-1..7; c3/c4 als unbelegt markiert, n = 3), gegen `feedOriginalTavernParty(payOriginalTavernMeal(…, 2))` in Kit `f2a77b9`.
- **(a) Teilung mit Rest (known):** n = 3, Anteil 193, Rest 1 in Pass 2 bei c0 inklusive Tausender-Borrow (mit Patch: c0 1000 → 806, c1 300 → 107, c2 250 → 57; gezahlt 580). Save/Reload-stabil, bytegleich mit `payOriginalTavernMeal` (`f2a77b9`).
- **(b) Summe exakt gleich Preis (known):** `100 + 200 + 280 = 580` (mit Patch) → alle drei Zahler auf 0 (c0 zahlt in Pass 1 alles, c1/c2 decken den Rest in Pass 2). Save/Reload-stabil, bytegleich mit `f2a77b9`.
- **(c) Preis ≥ 1000 (t ≥ 13):** Auf den Originalkarten nicht vorhanden (known). Ein Scan über alle 7 unmodifizierten Karten CONT1–CONT7 zeigt nur Tavernen mit t = 2..10 (Maximalpreis 900 po, alle auf CONT3); daher bewusst nicht per Kartenpatch erzwungen.
- Damit sind die offenen Tavernen-Randfälle aus Nachtrag 52 (§5.4t: Preis ≥ 1000, Teilung mit Rest, Summe genau gleich Preis) geschlossen. Abweichungen nur in Uhr (44..49) und EDPLT (2700..7400).

### 5.4af Nachtrag 64 – Slot 11 & Slot 14 nativ inkl. `L_02bb7`-Grenze (Hoth)
- Bericht: `hoth/equip-slots-11-14-native.md` (Hoth, 2026-12-21), nativ in der Original-EXE, Figur 0, Eingänge **mit Patch** (SW-E11A–E, SW-E14A–B), gegen Nachtrag 59 (§5.4aa) und Kit `f2a77b9`.
- **Slot 11 (`E11A`–`E11E`, known, Save/Reload-stabil; Reload ändert nur 48/49):**
  - `E11A`: Anlegen `−65` → gespeichert `−64`, `1336` +5.
  - `E11B`: Tausch `−69` gegen gespeichertes `−64` → Slot `−68`, Rucksack `−65`, `1336` +4 netto (RAM-Zwischenreihenfolge unknown).
  - `E11C`: Wert-Gate lehnt `−63` bei `S = 16 < 17` ab: 0 Writes, Item bleibt am Cursor.
  - `E11D`/`E11E`: beide Flag-Gate-Zweige lehnen ab (`F = 0` mit `−77`, `F = 1` mit `−63` trotz `S = 22`): 0 Writes.
  - Bestätigt Nachtrag 59. Eine Textbox war bei offenem Charakterblatt nicht sichtbar (unknown); die Meldungsindizes 100/101 sind nativ ohne Debugger nur suspected.
- **Slot 14 (`E14A`–`E14B`, known, Save/Reload-stabil):** Code `−31` wird als `−30` gespeichert (+1) und als `−31` entnommen, `1336` unverändert.
  - **Wichtige Klärung zu Nachtrag 59:** `L_02bb7` toggelt `Save[6561 + a]` (0 ↔ 252) bei `Save[4911 + a] == 43` **ausschließlich für `a = 90..109`**. `a = 110` (`Save[5021]`/`Save[6671]`) wird **nicht** beschrieben, ebenso 89 und 111. Damit ist die offene Schleifengrenze aus §5.4aa nativ auf `90..109` geklärt.
- **Kit-Abgleich (`f2a77b9`):** `placeOriginalEquipmentItem`/`takeOriginalEquipmentItem` liefern erwartungsgemäß `null` (Slots 11/14 noch nicht im Adapter); `originalItemArmour` passt für Slot 11 bereits; `−31` fehlt in `simpleOriginalInventoryCode`.
- **Offen:** übrige Slot-11-Schwellen und -Codes, Entnahme ohne Tausch, 8-Bit-Wrap, `F ∉ {0, 1}`; Sichtbarkeit der Meldungen 100/101; Slot-14-Tausch (doppeltes `L_02bb7`) und Fremdwerte; Slot 13 und Band-Umleitung; Browserabnahme.

### 5.4ag Nachtrag 65 – Shop-Handel-Vertrag `MARCHAND.IO` (Quesh)
- Bericht: `quesh/shop-trade-contract.md` (Quesh, 2026-12-21), statisch: MARCHAND.IO a5b84f95b8b5 gegen Kit `f2a77b9` (`original-commerce.ts`, `original-merchants.ts`). Testfälle S1–S7 synthetisch; keine Original-Preistabelle im Bericht.
- **Kernergebnisse (known):**
  - Reiner Kaufpfad: `MARCHAND.IO` hat keinen Verkauf (keine Gold-Gutschrift, keine Entnahme, nur `ok`/`exit`).
  - Einzelzahler: Es zahlt nur die angeklickte Figur `c = x div 64`, kein Zwei-Pass wie in der Taverne; kein `hp > 0`-Gate, leerer Platz → stiller Rücksprung.
  - Feste Tabellenpreise (`PT`, `PE`) plus Bündelmenge `qty`, ohne Modifikatoren oder Rundung; unbegrenzter Bestand. Borgen aus den Tausendern wie in `TAVERNE L_00b6f`.
  - Stapel (`−59..−49`): zuerst bestehender Stapel in Slots `0..10` (inkl. Hände), sonst erster freier Rucksackslot `0..8`; Deckel 20 für −49, sonst 10; bei Teilaufnahme voller Bündelpreis, der Rest wird verworfen. Nicht-Stapel: erster freier Slot `0..8`. Kein Rüstungs-Write.
  - Ablehnungen ohne Write: Meldung `−21` (zu wenig Gold), `−43` (Inventar voll bzw. Stapel voll).
  - Write-Reihenfolge: Slot `1036 + 30c + 2s` → Zähler `7629 + 20c + j` → Gold-Tausender `1006 + 2c` → Gold-Einer `1026 + 2c`.
  - Testfälle S1–S7: Nicht-Stapel mit Borgen, Waffencode `−114`, Stapel neu, Stapel auf Handslot mit Cap-Teilaufnahme, Ablehnung Gold, Stapel voll, Inventar voll.
- **Konkrete Kit-Abweichung (known):** `original-commerce.ts:24` lehnt `purchase.objectCode < -89` per Exception ab, obwohl `MARCHAND.IO` regulär Waffencodes bis −116 (`−116..−90`) verkauft. Empfehlung: Schranke auf `< -116` erweitern (Testfall S2). Sonst stimmt das Kit überein.
- **Offen:** andere Handelsskripte außerhalb `MARCHAND.IO` (unknown); unnormierte Gold-Einer `E[c] ≥ 1000` (Kit lehnt konservativ ab).

### 5.4ah Nachtrag 66 – Slot 13 (−49..−40) nativ (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/equip-slot13-native.md`. Alle Startwerte mit Patch, alle Fälle Save/Reload-stabil.

- **known:** Normale Slot-13-Codes `−48..−40` (`E13A`–`E13C`): Klickkoordinate `(232, 52)` (Taille/Gürtel-Band); Anlegen (`+1`), Ablegen (`−1`) und Tauschen exakt wie Nachtrag 59; Rüstung `1336` unverändert (Delta `0`).
- **known:** Stapel-Überschneidung `−49` (`E13D`, `E13H`, `E13E`): Slot 13 berührt weder `7629+20c+10` noch `T4bbc[10]`. Anlegen (`E13D`) zieht beim Rucksack-Aufheben 1 Einheit ab (`7639: 5→4`); Ablegen nach frischem Start (`E13H`) lässt `7639` unberührt (`7→7`, Cursor-Menge `0`); Gegenprobe direkt nach `E13D` (`E13E`) zeigt die RAM-Nachwirkung von `T4bbc[10]=1` erst beim Rucksack-Ablegen (`7→8`). Bestätigt Nachtrag 59: `−49` vorerst nicht mit Slot 13 vermischen.
- **known:** Ablehnung Fremdcode `9` (`E13F` leer, `E13G` belegt): 0 Fachwrites, Cursor behält Code `9`.
- **known (Kit `f2a77b9`):** `ORIGINAL_PROVEN_EQUIPMENT_SLOT = 12`; `placeOriginalEquipmentItem`/`takeOriginalEquipmentItem` liefern für Slot 13 `null`; `simpleOriginalInventoryCode` deckt `−48..−40` noch nicht ab; `originalItemArmour(−49..−40) = 0`.
- **unknown:** übrige Einzelcodes aus `−48..−40`; Band-Umleitung (`0x027b3`–`0x02826`) mit Fremd-Ausrüstungscodes auf das Slot-13-Band; direkter Tausch `−49 ↔ −45` auf Slot 13; passive Effekte außerhalb des Inventarhandlers; Kit-Freischaltung und Browserabnahme.

### 5.4ai Nachtrag 67 – Code 16 Bodenablage, Hitbox & zweistufiges Verwerfen nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/code16-ground-discard-native.md`. Alle Startwerte mit Patch, alle Fälle Save/Reload-stabil.

- **known – Bodenablage & Aufnahme:** Bodenablage schreibt `352`, `552`, `752` (`= 1`), `8055` (`= Blickrichtung`), nullt `1057`; `Save 10..13` (`0x4c38 = 11`, `0x4c3a = 10`) bleibt unverändert. Aufnahme nullt `352/552/752`, lässt `8055` und `Save 10..13` unverändert, schreibt `1037 = 16` (`c0` Rucksack Slot 0). Beide Reloads stabil.
- **known – Exakte native Hitbox-Kanten (`CONT1`, Tiefe 0, Mitte; Korrektur zu Nachtrag 62):** Links `x = 120` (`118/119` MISS, `120/121` HIT; 1 px enger als `119`), Rechts `x = 139` (`139` HIT, `140` MISS), Oben `y = 106` (`105` MISS, `106` HIT), Unten `y = 126` (`125..126` HIT, `127..133` MISS; **HUD-Clipping ab `y = 127`**, 6 px kürzer als unbeschnittenes `132`). Geschlossenes Trefferrechteck: `x = 120..139` × `y = 106..126`.
- **known – Zweistufiges Verwerfen (`FRISE 0x03a31`) bei `Save 10/12 ≠ 0`:** 1. Klick auf Mülleimer `(244, 92)` nullt `Save 10..13` sofort (`11: 11 → 0`, `13: 10 → 0`, persistent nach Zurücklegen in Hand 10 per Byte-Diff belegt), während `{id: 16}` am Cursor bleibt (Sprite wechselt vom gefüllten zum leeren Kessel). 2. Klick auf `(244, 92)` leert den Cursor und verwirft Code `16` (`1057: 16 → 0`), Reload stabil.
- **known – Kit-Abgleich (`f2a77b9`):** `original-ground-runtime.ts` unterstützt bisher nur Code `9` und Gold `10`; alle relevanten Offsets (`10..13`, `45/48/49`, `352/552/752/8055`, `1036..1037`, `1056..1057`) sind `known`.

### 5.4aj Nachtrag 68 – Scan weiterer `.IO`-Skripte & Bank-Vertrag `PP3BAN.IO` (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/other-trade-service-contract.md`. Statische Analyse gegen Kit `f2a77b9`.

- **known – Scan (alle 142 `.IO`-Skripte außerhalb `MARCHAND.IO`/`TAVERNE.IO`):** kein Verkaufspfad im gesamten Ishar-2-Skriptbestand; kein kostenpflichtiger Tempel-/Heilungs-/Trainings-Dienstleister (`VTEMPLE.IO` `dd2f1d2e7e10` ohne Gold-/Inventar-/HP-Zugriffe; `PP12.IO`, `PP3MN.IO`, `PPECHAP.IO` ohne Gold); einziger weiterer Gold-Dienstleister ist **`PP3BAN.IO`** (`77346579e5ae`, 532 Instruktionen, 100 % dekodiert, geladen über `MAIN.IO 0x0302d` – Bank).
- **known – Bank-Vertrag `PP3BAN.IO`:**
  - Regulärer Pfad (`odirb(0x0d) != -54`): Gate `class(c) != -1 && HP(c) > 0`; Einzahlung per Zwei-Pass-Abzug (`L_00729`, Anteilsteilung `L_0097b` + Restaufschlag `0x00808`), Abhebung per Gleichverteilung + Rest `+1` (`L_008f9`).
  - Sonderpfad `odirb(0x0d) == -54` (`0x00018`–`0x000d0`): setzt `Save 88 (0x519e) = 1` und addiert `+100` auf `goldThousands` (`Save 1006+2c`) des ersten Slots `c ∈ 0..4` mit `HP(c) > 0` (ohne `class`-Prüfung).
  - Zinsen & Deckel sofort beim Betreten (`0x000f6`–`0x00172`): `delta = min(Save 46 - Save 52, 10)`, bei `delta > 0` je `8 %/Tag`, Deckel `50.000` (`bank_th > 49` → `50.000`), danach immer `Save 52 = Save 46`.
  - 3 Original-Quirks: **Q1 (`0x008e0`)** Pass-2-Schlussabzug ruft `L_00a78` (`>= 1000`) statt Borrow → `goldRemainder(c)` kann negativ (signed16) bleiben; **Q2 (`L_00957`)** jede Abhebung (auch `0`) nullt `goldRemainder`/`goldThousands` aller toten (`HP <= 0`) oder leeren (`class == -1`) Slots; **Q3 (`0x0025a`)** Einzahlungs-Restplatz-Clamp prüft `oinf` (`<`) statt `osup` (`>`).
  - Ablehnungen (`TEXTIN.IO`, Meldungs-IDs `-52`, `-50`, `-51`, `12`; 0 Transaktions-Writes außer `Save 52` beim Betreten) und exakte Write-Reihenfolge dokumentiert; 7 synthetische Testfälle T1–T7.
- **known – Kit-Abgleich (`f2a77b9`):** `ishar2-save-layout.ts` kennt bereits alle benötigten Offsets (`46, 52, 54, 56, 88, 996, 1006, 1026, 1276`); ein eigenes Bank-Modul fehlt noch (`original-tavern.ts` und `original-gold-selection.ts` nicht direkt übertragbar).
- **suspected (offen):** 16-Bit- vs. 32-Bit-Zwischenbreite von `omul` bei `bank_thousands * 80 * delta > 32767` (`0x00130`).

### 5.4ak Nachtrag 69 – Code 16 Abweichungen D1 & D2 (`T1a`–`T4`) nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/code16-nonstack-swap-native.md`. Alle Startwerte mit kontrolliertem privatem Patch (`Save 10..11 = 123`, `Save 12..13 = 456`, Zweihänder `W2 = −114`), Save/Reload überall stabil.

- **known – `T1a` (Nicht-Stapel `9` auf Hand 9 = `16`, Gegenhand `0`):** Original tauscht regulär (`1055: 16 → 9`, Code `16` an Cursor), `Save 10/12` bleibt `(123, 456)`; Kit `f2a77b9` (`original-hand-runtime.ts:22–30`) schreibt `NaN → 0` nach `Save 10`, löscht Code `9` und lässt `16` im Slot → **Abweichung D1 nativ bestätigt**.
- **known – `T1b` (Gegenrichtung `16` auf Hand 9 = `9`) & Rucksack-Tausch (`9 ↔ 16`):** Original tauscht regulär (`1055: 9 → 16` bzw. `1041: 16 → 9`), `Save 10/12` bleibt `(123, 456)`; Kit `f2a77b9` (`original-inventory-runtime.ts:47`) lehnt `16` ab.
- **known – `T2` (`W2 = −114` auf `16`, Gegenhand `0`):** Original setzt Hand 9 = `−114`, Hand 10 = `−125`, Code `16` an Cursor, `Save 10/12` bleibt `(123, 456)`; Kit nullt `Save 12` und löscht `W2` ohne `−125` → **D1 nativ bestätigt**.
- **known – `T3a` (`W2` auf `16`, Gegenhand `9`):** Original blockiert (`0` Inventar-Diff-Bytes, `Save 10/12` unverändert); Kit nullt `Save 12` und löscht `W2` → **D1 nativ bestätigt**.
- **known – `T4` / D2 (inkonsistenter Patch-Start `(16, −125)`, Stapel `−57 × 3` auf `16`):** Original löscht Hand 10 `−125 → 0` (`L_03b98`) und schreibt `Save 12 = 486`; Kit rechnet `486` richtig, lässt aber `−125` stehen → **Abweichung D2 nativ bestätigt** (zuvor `suspected`).

### 5.4al Nachtrag 70 – Shop-Kauf (`MARCHAND.IO`) nativ (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/shop-trade-native.md`. Alle Startwerte mit Patch, Save/Reload je 0 Fachdiffs. Originaltexte und konkrete Original-Shoppreise/Bündelmengen sind nicht veröffentlicht (symbolisch `PT`/`PE`).

- **known – S2, Waffencode `< −89` (`SW-S2`, Code `−114` auf `c = 0`):** Konkrete Kit-Abweichung nativ bestätigt. Im Original regulär kaufbar (`slot[0] = −114`, Abzug inkl. Tausender-Borgen, Rüstung und übrige Figuren unverändert). Kit `f2a77b9` (`original-commerce.ts:24`) wirft eine Exception wegen `purchase.objectCode < -89` statt `< -116`.
- **known – S1, Einzelzahler + Tausender-Borgen (`SW-S1`, Code `−61` auf `c = 1`):** bestätigt und fachlich bytegleich zum Kit; nur Figur `c = 1` zahlt (`T −= 1`, `E += 1000`), Ablage in den ersten freien Rucksackslot `slot[1] = −61` bei belegtem `slot[0] = 9`.
- **known – S5, Gold-Ablehnung (`SW-S5`, Startgold = Artikelpreis − 1 bei `c = 0`, ausreichendes Gold bei `c = 1`):** Ablehnung und 0 Fachwrites, bytegleich zum Kit, Gold bei `c = 1` unberührt. **suspected:** Meldungsindex `−21` (Geldmangel-Meldung) ohne Debugger.
- **known – S4, Stapel-Teilaufnahme nahe Cap (`SW-S4A` Cap 10 Code `−50`; `SW-S4B` Cap 20 Code `−49`):** beide Caps bestätigt und bytegleich zum Kit; voller Bündelpreis abgebucht (inkl. Borgen), Stapelzähler `7638` (`8 → 10`) bzw. `7639` (`17 → 20`) exakt bis Cap gefüllt, Überschuss verworfen, kein neuer Slot belegt.
- **known – S6 & S7, Voll-Ablehnungen (`SW-S6` voller Stapel `−50` am Cap 10; `SW-S7` Rucksack `slot[0..8]` voll bei freien Handslots `9..10`):** Ablehnungen und 0 Fachwrites, bytegleich zum Kit; Handslots `9/10` werden für Nicht-Stapel nicht genutzt. **suspected:** Meldungsindex `−43` (Rucksack-voll-Meldung) ohne Debugger.
- **unknown:** bestehender Stapel nur im Handslot `9`/`10` bei vollem Rucksack `0..8`; exakter Nullrest beim Borgen; Figur mit `HP ≤ 0` im Laden; leerer Charakterplatz (`class == 255`); unnormiertes Startgold (`E ≥ 1000`); Browserabnahme im Kit.

### 5.4am Nachtrag 71 – Item-Benutzung & -Verbrauch im Inventar (`FRISE.IO L_03ccf`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/item-use-consume-contract.md`. Statische Analyse gegen Kit `f2a77b9`.

- **known – Einstieg & Trigger:** `OBJET.IO` (`51ec1fdf24be`) hat `0` Verbrauchs-Zugriffe; der gesamte Pfad liegt in `FRISE.IO` (`27117c124caf`) im Handler `L_03ccf..L_03f21` mit genau einem Aufrufer (`0x02ab5`): offenes Inventarpanel (`MAIN[0x2ab7] == 1`, `x ∈ [137..255]`, `y > 82`) → Mund-/Benutzen-Icon (`L_02a9d`, `x ∈ [184..207]`, `y ∈ [99..115]`). Kein Porträt-Drop- und kein Rechtsklick-Konsum; das Item muss vorher am Cursor liegen.
- **known – Benutzbare Codes (`0x03ce9`, Gate `HP(c) > 0 && class(c) != -1`):**
  - 3 Stapelcodes (verbrauchen die gesamte Cursor-Menge `q = T4bbc[code+59]`, leeren danach den Cursor): **`-57`** (`HP(c) += q * 5`, geklemmt auf `MaxHP(c)` `Save 1016+2c`), **`-50`** (`Food(c) = min(signed8(Food(c)) + q * 10, 100)`, `Save 1326+c`), **`-51`** (`PendingDmg(c) = q * 10` auf `Save 1266+2c` + `L_01f41(c, 99)` auf `Save 7579+10c+j`).
  - 1 Nicht-Stapelcode **`16`** (`L_03e06`, Alchemie-Flasche): wertet `(Save 10, Save 12)` in einer `if/else if`-Kette aus (`(1101, 0) → 1321+c = 100`, `(101, 2) → 1326+c = 100`, `(1101, 1) → 1226+2c = 15 + L_01f41(c, 98)`, `(1, 1) → 1186+2c = 1`, `(0, 101) → 7734+c = 1`, sonst bei `(a != 0 || b != 0) → 1266+2c = (a > 0 ? 1 : 5) + L_01f41(c, 99)`), nullt danach immer `Save 10 = 0`, `Save 12 = 0`; **`{id: 16}` bleibt am Cursor**.
- **known – Ablehnungen & Writes:** 0 Writes bei `HP(c) <= 0`, `class(c) == -1`, leerem Cursor oder Codes außer `-57, -51, -50, 16`. Volle Balken (`HP == MaxHP`, `Food == 100`) lehnen **nicht** ab (Stapel wird trotzdem verbraucht). Inventarslots und Inventar-Stapelzähler bleiben in `L_03ccf` unberührt; 7 synthetische Testfälle T1–T7.
- **known – Kit-Abgleich (`f2a77b9`):** alle Save-Offsets bereits in `ishar2-save-layout.ts`; es fehlen der `L_03ccf`-Adapter, `L_01f41` (`Save 7579+10c+j`) und der Mund-/Benutzen-Trigger in `playtest.tsx`.
- **suspected (offen):** nachgelagerte Tick-Auswertung von `0x2e92`, `0x2e62`, `0x2e26` und `0x4c7e` außerhalb von `L_03ccf`.

### 5.4an Nachtrag 72 – Bank (`PP3BAN.IO`) nativ: Zinsen, `omul`-Wrap & Quirks Q1–Q3 (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/bank-pp3ban-native.md`. Alle Startwerte mit Patch, Save/Reload je 0 Fachdiffs.

- **known – Zinsen, Deckel & `omul`-Breite:** Standard-Zinslauf (`SW-B1`, `delta = 5`, `10.500 → 14.700`, `Save 52 = 15`) sowie `delta`-Deckel `10` + Bank-Cap `50.000` (`SW-B2`, `30.000 → 50.000`) nativ bestätigt. **`omul`-Zwischenbreite (`SW-B3`, `45 * 80 * 10 = 36000 > 32767`) als 16-Bit-signed-Wrap geklärt:** `Save 56 = 45` (kein Cap auf `50`), `Save 54 = −29536` (`0x8ca0`, exakt `36000 mod 65536` als signed16), reload-stabil; entspricht `signed(d6 * d7)` in `original-alis-expression.ts`.
- **known – Einzahlung + Quirks Q1 & Q3:** normale Zwei-Pass-Einzahlung (`SW-B4`, `23` auf `N = 3`) bestätigt. **Q1 (`SW-B5`, `0x008e0`):** Pass-2-Schlussabzug ohne Borrow lässt `c1` bei `th = 2, un = −4` (`0xfffc`), reload-stabil. **Q3 (`SW-B6`, `0x0025a`):** bei `bank == 50.000` und `party == 50` bleibt die Einzahlung wählbar und erhöht die Bank auf `50.014`, über den Deckel.
- **known – Abhebung + Quirk Q2:** Gleichverteilung + Carry (`SW-B7`) und **Q2 (`L_00957`) für `class == -1`** bestätigt: leere Slots `c2`/`c4` werden bei Abhebung auf `0.000` genullt. Kontrolllauf Betreten+Verlassen (`SW-B8`) lässt `c2`/`c4` unberührt und zeigt, dass `c3 (HP = 0)` bereits beim Eintrittsschritt zu `class = -1, Gold = 0` umgewandelt wird. **unknown:** `HP <= 0`-Zweig von Q2 im normalen Ablauf nicht isoliert erreichbar.
- **known – Kit-Abgleich (`f2a77b9`):** `ishar2-save-layout.ts` kennt alle Bank-Offsets; ein Bank-Modul für `PP3BAN.IO` existiert noch nicht.
- **unknown (offen):** isolierter `delta`-Deckel `10` ohne `50.000`-Cap; zweiter Q3-Zweig (`party_th == cap_th && party_un < cap_un`); Sonderpfad `Save 88`; Sperr-Ablehnungen (`Bank == 0` / `Party == 0`); Abhebung Betrag `0`. **suspected:** RAM-Write-Reihenfolge.

### 5.4ao Nachtrag 73 – Ausrüstungs-Band-Umleitung (`0x027b3`–`0x02826`) & Slot-13-Tausch `−49 ↔ −45` nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/equip-band-redirect-native.md`. Alle Startwerte mit Patch, Save/Reload geprüft.

- **known – Band-Umleitung auf Zielslot (`−89` und `−65` auf Slot-13-Band `(232, 52)`):** beide leiten direkt auf den Zielslot um (`−89` → Slot 12 mit `+1`-Write `−88` und Rüstung `1336` `+4` aus dem Rucksack; `−65` → Slot 11 mit `+1`-Write `−64`), Slot 13 bleibt `0`; Reload stabil.
- **known – Gegenrichtung (`−45` auf Slot-12-Band `(232, 12)`):** leitet direkt auf Slot 13 um (`+1`-Write `−44`), Slot 12 bleibt `0`, Rüstung unverändert (`0`); Reload stabil.
- **known – Direkter Tausch `−49 ↔ −45` auf Slot 13 (`FRISE L_029ec`–`0x02a66`, Original-Engine-Bug nativ belegt):**
  - **3a (`−49` mit `T4bbc[10] = 5` auf `s13 = −44`):** `s13` wird `−48`, der Cursor bekommt `−45`, aber `0x4bd4` (`7639 = 0`) und `T4bbc[10] = 5` werden nicht synchronisiert; die Ablage von `−45` bricht in `L_02fdb`–`0x03009` wegen `T4bbc[10] != 0` ab → Cursor bleibt mit `−45` gesperrt (Disk-Menü blockiert, Klicks auf freie Slots klonen `−45`), bis Rücktausch + Ablage von `−49` auf `c1` (`7659 = 5`) den Cursor freigibt. Reload stabil.
  - **3b (`−45` auf `s13 = −48` mit `7639 = 5`):** `s13` wird `−44`, `−49` landet mit `7659 = 0` in `c1` Hand 9, während bei `c0` `7639 = 5` verwaist stehen bleibt. Reload stabil.
- **known – Kit-Abgleich (`f2a77b9`):** `original-equipment-runtime.ts` deckt nur Slot 12 ab (Band-Umleitung und Slot 13 fehlen). Der Original-Engine-Bug beim Tausch `−49 ↔ −45` auf Slot 13 bestätigt die Empfehlung aus Nachtrag 59/66, `−49` im Kit nicht mit Slot 13 zu vermischen bzw. sauber zu behandeln.

### 5.4ap Nachtrag 74 – Taverne Übernachten/Ausruhen (`TAVERNE.IO` + `MAIN.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/taverne-sleep-rest-contract.md`. Statische Analyse gegen Kit `f2a77b9`.

- **known – Einstieg, Preis & Zahler-Regel:** genau eine Übernachten-/Zimmer-Aktion (`odirb(0x12) == 3`, `TAVERNE.IO` `ea315973f218`), keine Tageszeit-Sperre. Preisformel `900 + 80 * t` (`t = odirb(0x0c)`); Überlauf-Quirk bei `0x001cd` (einmaliges `- 1000` liefert bei `t = 14` `(1, 1020)`). Identischer Zwei-Pass-Abzug (`L_00499`–`0x0062b`) wie beim Essen über alle besetzten Slots (`class(c) != -1`, kein `HP > 0`-Gate).
- **known – Zeitfortschritt & Party-Effekte:** bei `OK` schreibt `TAVERNE.IO` `Save 44 += 7` und `Save 48 = 999` (`0x4fcc - 1`); der erste unpausierte `MAIN.IO`-Tick (`bfab5e917593`, `0x03faa`–`0x03fe3`) zählt `Save 48 → 0`, addiert `Save 44 += 1` (effektiv `+8` Stunden) und wickelt ab `>= 24` auf `Save 46 += 1`, `Save 44 -= 24` um. Regeneration (`L_006a1`, nur `HP(c) > 0`): `Food` (`1326+c`) `+15` Cap `100`; `1321+c` (`0x2eee`) `> 50 → 100`, sonst `+50` Cap `100`; `HP` (`996+2c`) `+ trunc((MaxHP - HP) / 5)`.
- **known – Nacht-Ereignis (`0x00742`–`0x0091d`):** Auslöser A (`rnd(3) == 0` und `Save 1476+c ∈ {21, 28, 15, 10}`) oder B (alle anderen besetzten Slots haben Affinität `Save 7356 + 5e + f <= -2`): löscht pro anderem Slot den ersten Rucksack-Slot `0..8` mit Code `-56..-20`, entfernt den Deserteur (`1276+d = 1`, `996+2d = 0`, `1476+d = -1`), Meldungs-ID `-29`.
- **known – Ablehnungen & Write-Reihenfolge:** zu wenig Gold → Meldung `-21` (0 Writes); Dialog `-24` → `exit`/Rechtsklick (0 Writes). Write-Reihenfolge und 6 synthetische Testfälle T1–T6 dokumentiert.
- **known – Kit-Abgleich (`f2a77b9`):** `original-tavern.ts` deckt bisher nur Essen (`odirb(0x12) == 2`) ab; Übernachten (`900 + 80 * t`, `hour + 7`, `L_006a1`, Nacht-Ereignis) fehlt noch. Alle Save-Offsets sind in `ishar2-save-layout.ts` bereits vorhanden.
- **suspected (offen):** statische Prüfung von `SAUB.IO` (`clive 0x0031`, Einschlafen/Aufwachen) auf sonstige Save-Writes (Gold/Inventar bereits `0`).

### 5.4aq Nachtrag 75 – Stapel-Benutzung (`FRISE.IO L_03ccf`: `−57`, `−50`, `−51`) nativ (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/item-use-stacks-native.md`. Alle Startwerte mit Patch (`c = 0`, `q = 3`), Save/Reload geprüft.

- **known – `−57` (HP-Heilung & Voll-Gegenprobe):** Normalfall (`SW-U1`: `HP 20 → 35`), Clamp (`SW-U2`: `40 → 50` an `MaxHP = 50`) und Voll-Gegenprobe (`SW-U3`: `HP = 50 == MaxHP`, keine Ablehnung, Stapel trotzdem verbraucht, `7631: 3 → 0`, Cursor leer) nativ bestätigt.
- **known – `−50` (Food & Voll-Gegenprobe):** Normalfall (`SW-U4`: `30 → 60`), `signed8`-Nachweis (`SW-U4B`: `−10 (0xf6) + 30 → 20`), Clamp (`SW-U5`: `85 → 100`) und Voll-Gegenprobe (`SW-U6`: `Food = 100`, keine Ablehnung, Stapel trotzdem verbraucht, `7638: 3 → 0`, Cursor leer) nativ bestätigt.
- **known – `−51` (Gift/PendingDmg + `L_01f41(0, 99)`):** `SW-U7` bestätigt das Überschreiben (`Save 1266: 7 → 30`), `Save 7579: 0 → 99`, `7637: 3 → 0`; Doppel-Konsum (`SW-U7D`) bestätigt keine Duplikate in `L_01f41` (`[99, 0, …]`). **Zusatzbefund außerhalb `L_03ccf`:** Entgegen dem Nebenhinweis in Nachtrag 71 wird `Save 1266` bei lebender Figur in der Hauptschleife nach dem Abzug **nicht** sofort genullt (`SW-U7N → U7R`: `HP 38 → 8`, `Save 1266` bleibt `30`), sondern erst beim Tod (`HP 18 → 0`, dann `Save 1266 → 0` und `Save 7579: 99 → 0`).
- **known – Ablehnung Fremdcode `9` (`SW-U8`):** Klick auf `(195, 92)` belässt Code `9` am Cursor; nach Rücklage + Reload 0 Fachwrites.
- **known – Kit-Abgleich (`f2a77b9`):** Offsets und Stapelentnahme vorhanden; Item-Use-Adapter (`L_03ccf`, `L_01f41`) und Mund-/Benutzen-Trigger fehlen in `f2a77b9` vollständig.
- **unknown (offen):** Code `16` (Alchemie-Flasche, läuft bei Alderaan); Einstiegs-Gate `HP <= 0` / `class == -1` in `L_03ccf`; volle 10-Byte-Statusliste in `L_01f41`; weitere nicht-benutzbare Stapelcodes (`−49`, `−59..−52`); genaue Hauptschleifen-Abbruchbedingung für `Save 1266`.

### 5.4ar Nachtrag 76 – Alchemie-Flasche Code 16 (`FRISE.IO L_03e06`) nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/item-use-code16-native.md`. Alle 8 Fälle nativ mit Patch auf `c = 0` inkl. Save/Reload geprüft. In allen 8 Fällen bleibt `{id: 16}` als leerer Kessel am Cursor; in allen gefüllten Zweigen werden `Save 10 = 0` und `Save 12 = 0` gesetzt.

- **known – 5 benannte `(Save 10, Save 12)`-Zweige:** `(1101, 0) → Save 1321: 50 → 100`; `(101, 2) → Save 1326: 50 → 100`; `(1101, 1) → Save 1226: 50 → 6` (`15` minus 9 `L_0722b`-Ticks) + `Save 7579: 0 → 98` (läuft nach >15 Ticks auf `0` aus und löscht `98`); `(1, 1) → Save 1186: 50 → 0` (Overwrite auf `1` + 1-Tick-Ablauf über `L_071c7`); `(0, 101) → Save 7734: 0 → 1`.
- **known – Fallback-Zweig `(a != 0 || b != 0)`:** `(123, 456)` (`a > 0`) → `Save 1266: 0 → 1` + `Save 7579: 0 → 99` (`HP −2` im Tick-Fenster); `(0, 5)` (`a == 0, b != 0`) → `Save 1266: 0 → 5` + `Save 7579: 0 → 99` (`HP −10` im Tick-Fenster).
- **known – Leerer Kessel `(0, 0)`:** 0 Fachwrites, `Save 10/12 = 0`, `{id: 16}` bleibt am Cursor.
- **known – Kit-Abgleich (`f2a77b9`):** alle 8 Zweige nativ exakt wie in Nachtrag 71 bestätigt; im Kit `f2a77b9` fehlen `L_03ccf`/`L_03e06`, `L_01f41` (`Save 7579+10c+j`) und der Mund-Icon-Trigger noch komplett.

### 5.4as Nachtrag 77 – Taverne Rekrutieren & Abstimmung (`TAVERNE.IO` + `FRISE.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/taverne-recruit-contract.md`. Statische Analyse gegen Kit `f2a77b9`.

- **known – Einstieg, Pool, Platz-Prüfung & Kosten:** Aktion `odirb(0x12) == 4` (`TAVERNE.IO` `ea315973f218`, Meldung `-31`) zeigt bis zu 8 Kandidaten aus `Save 8239 + 8*t + p` (`-1` = leer); ein Klick sendet `csend` Signal `24` mit `cand` an `FRISE.IO` (`27117c124caf`, `L_01240`). Komplett kostenlos (kein Party-Gold-Abzug; der Begleiter bringt eigenes NPC-Gold mit). Die Platz-Prüfung zählt lebende Slots (`class != -1 && HP > 0`, ab `>= 5` Ablehnung `-10`); Ziel-Slot `s` ist der erste Slot `0..4` mit `HP(s) == 0` (ein toter besetzter Slot wird überschrieben). Sonder-Guard `cand == 52`: erfordert einen lebenden Slot mit `Save 1476+c == 51`.
- **known – Abstimmung & Affinität (`FRISE 0x01446`–`0x0152f`):** alle lebenden Slots stimmen ab (`score(b) = MAIN[0x4c42][race(b)-1][race(cand)-1] - 3 * abs(align(b) - align(cand))`; Sonderregel `cand ∈ {51, 52}` → `+10`); `> 0` Ja (`-15`), `== 0` Enthaltung (`-14`), `< 0` Nein (`-13`); **`yes >= no` gewinnt** (Unentschieden wird angenommen), danach Spieler-Bestätigung (`-12`).
- **known – Save-Writes & Reihenfolge:** 1) `L_02151` Charakterdaten/Inventar-Nullung/7 Talent-Bytes in Slot `s`; 2) `Save 1476+s = cand` + `Save 3261+2*cand = 0`; 3) `L_0194b` `-10` (geklemmt `>= 0`) auf `Save 7356` für jedes Paar `(Nein-Stimmer, Ja-Stimmer)`; 4) symmetrische Affinitäts-Initialisierung für `s`; 5) Formations-Gitter `Save 7111` (rückwärts `row 4..0, col 0..4`: erste `0` → `s + 1`); 6) `TAVERNE 0x00ad8` setzt `Save 8239 + 8*t + p = -1`.
- **known – Ablehnungen & Kit-Abgleich (`f2a77b9`):** 0 Writes bei leerem Pool-Slot, `exit`/Rechtsklick, `cand == 52` ohne `51` (`13`), Party voll (`-10`), `yes < no` (`-11`, kein `L_0194b`-Malus) und Spieler-Abbruch (`-12`); 6 synthetische Testfälle T1–T6. Alle Save-Offsets sind in `ishar2-save-layout.ts` vorhanden; ein Rekrutierungs-/Abstimmungsmodul fehlt noch komplett.
- **suspected (offen):** Rassen-Affinitätsmatrix `MAIN 0x4c42` und NPC-Stammdaten (`0x2fc4`, `0x3cbe`–`0x41fc`, `0x4f4c`) liegen nicht vollständig im SAV, sondern werden beim Spielstart über `PARAM.IO` (`d06a65de1362`) initialisiert.

### 5.4at Nachtrag 78 – Randfälle `FRISE.IO L_03ccf` & `L_01f41` nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/item-use-edge-cases-native.md`. Alle Startwerte mit Patch, Save/Reload geprüft.

- **known – Nicht-benutzbare Stapelcodes (`SW-IUE-2`/`-3`):** `−49 × 5` und `−55 × 5` als Ganzstapel auf dem Mund-/Benutzen-Icon `(195, 93)`: 0 Fachwrites, kompletter Stapel bleibt am Cursor (`7639 = 5` bzw. `7633 = 5` nach Ablage); Reload stabil. Bestätigt den Dispatch `0x03ce9` (nur `{-57, -51, -50, 16}`).
- **known – Einstiegs-Gate `HP <= 0` (`SW-IUE-4`):** das Blatt einer besetzten Figur `c1` mit `HP = 0` lässt sich öffnen; `−57 × 3` wird von `L_03ccf` mit 0 Fachwrites abgelehnt (`HP1` bleibt `0`, Stapel bleibt am Cursor, `7631 = 3`); Reload stabil.
- **known – `L_01f41` Mehrfach-Status (`SW-IUE-5`):** erst `−51` (`99`), direkt danach Code `16` `(1101, 1)` (`98`) auf `c0` → `Save 7579..7580 = [99, 98]` (`1266 = 10`, `1226 = 6`, `Save 10/12 = 0`). Im Reload läuft `1226` auf `0` aus und `L_06f4d(0, 98)` entfernt nur `98` (`[99, 0]`); `99` und `1266 = 10` bleiben persistent (`HP0 −20`).
- **known – `L_01f41` Duplikat-Schutz (`SW-IUE-6`):** `−51` bei bereits gesetztem `Save 7579 = 99` wird normal verbraucht (`7637 = 0`, `1266 = 10`), Pass 1 bricht beim Treffer ab → `[99, 0]`, kein zweites `99`; Reload persistent.
- **known – Kit-Abgleich (`f2a77b9`):** der komplette `L_03ccf`-/`L_01f41`-Adapter fehlt (Ablehnungen, `HP <= 0`-Gate, Mehrfach-Status, Duplikat-Schutz); die Fälle liefern nativ belegte Abnahmekriterien.
- **unknown (offen):** Gate `class == -1` nativ, volle 10-Byte-Statusliste (`L_01f41` ohne freien Slot).

### 5.4au Nachtrag 79 – Taverne Übernachten/Ausruhen (`TAVERNE.IO` + `MAIN.IO`) nativ (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/taverne-sleep-rest-native.md`. Alle Startwerte mit Patch, Taverne `t = 2` (Preis `1060`), Save/Reload je 0 Fachdiffs.

- **known – Standard-Übernachten (`SW-TSL1`):** Preis `900 + 80 * 2 = 1060` im Dialog `-24`; `+8` Stunden (`8 → 16`); Zwei-Pass-Zahlung über 5 Slots (`share = 212`, inkl. Tausender-Borgen) bytegleich zum Vertrag; Regeneration Food `+15`, `1321+c` `+50` (Caps `100`), HP `+ trunc((MaxHP - HP) / 5)`; keine weiteren Party-Writes.
- **known – Tageswechsel (`SW-TSL2`):** Tag `5`/Stunde `20` → Tag `6`/Stunde `4`; Zahlung mit doppeltem Tausender-Borgen `(2, 0) → (0, 940)`. **suspected:** beim Mitternachts-Überlauf ändern sich zusätzlich `91`, `93` (`1 → 3`) sowie `6850`, `7409` (vermutlich tagesabhängige Welt-/Timer-Felder in `MAIN.IO`, nicht aus `TAVERNE.IO`).
- **known – Ablehnungen (`SW-TSL3`, `SW-TSL4`):** Gold = Preis − 1 → Meldung `-21` ohne Dialog; `-24 → exit`; je 0 Fachwrites (nur Laufzeit-Uhr `45, 48, 49`).
- **known – Nacht-Ereignis Auslöser B (`SW-TSL5`, Deserteur `d = 1`):** Meldung `-29`; Rucksack-Diebstahl exakt im Intervall `[-56..-20]` (jeweils erster Treffer pro anderem Slot, Grenzwerte `-56`/`-20` gelöscht, `-57`/`-19` bleiben, Eigenrucksack von `d` unberührt); Regeneration läuft vor der Desertion. **Persistenter Endzustand (Präzisierung zu Nachtrag 74):** `Save 1276+d = -1` (`0xff`) im gespeicherten Spielstand, **nicht** `1`; dazu `998..999 = 0`, `1477 = -1`, `988..989 = 0` (`986+2d`), `7124 = 0`. **suspected:** `TAVERNE.IO` schreibt statisch `1`, der Aufräum-Handler nach Signal `22` an `0x0013` überführt den Slot vor dem Speichern in den Leerzustand; für die Save-Modellierung ist `-1` maßgeblich.
- **known – Kit-Abgleich (`f2a77b9`):** `original-tavern.ts` enthält nur den Mahlzeit-Pfad; Übernachten (`900 + 80 * t`, `+7`/`+8` Stunden), Regeneration und Nacht-Ereignis inkl. Endzustand `Save 1276+d = -1` fehlen.
- **unknown (offen):** Preis-Grenzwert `t = 14` (`(1, 1020)`); Auslöser A (stochastisch); tote besetzte Figur direkt in der Taverne. **suspected:** RAM-Zwischenzustand `Save 1276+d = 1` vor Signal `22`; statische Herkunft der Tageswechsel-Nebenbytes.

### 5.4av Nachtrag 80 – Party-Entlassen & Slot-Räumung (`FRISE.IO` + `BUSTE.IO` + `TAVERNE.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/party-dismiss-slot-clear-contract.md`. Statische Analyse gegen Kit `f2a77b9`.

- **known – Entlassen mit Abstimmung (`FRISE 0x01140 → L_01a94`):** Guards `d != -1`, `class(d) != -1`, `HP(d) > 0`, `d != odirb(0x13)` (kein Selbst-Rausschmiss). Stimmberechtigt sind alle lebenden Slots außer `d`; `score(a) = 10 - Save[7356 + 5a + d]`; Zählung über `L_019ec` (`-15`/`-14`/`-13`); **`yes >= no`** gewinnt (Unentschieden = Rausschmiss), sonst Meldung `-8`; Endbestätigung `-9`. Bei Annahme erst `L_0194b` (`-10` geklemmt `>= 0`), dann `L_00c12(d)`.
- **known – Meucheln (`0x01148 → L_01b88`):** gleiche Guards, keine Abstimmung; `Save 996+2d = 0` + `L_05e20`; Sonder-ID `51` setzt auch den Ausführenden auf `HP = 0`.
- **known – Zweistufige Räumung:** Stufe 1 bei `HP <= 0` (`L_05e20 → L_05f26`) löscht Status/Timer/XP/Formation/Status-Icons, lässt aber `class`, `id`, Gold und Inventar stehen; Stufe 2 (`L_00ae6`) ruft für jeden Slot mit `HP <= 0 && class != -1` `L_00c12(d)` auf. Write-Reihenfolge `L_00c12`: `996+2d = 0` → `1476+d = -1` → `1276+d = -1` → `1006+2d = 0` → `1026+2d = 0`; danach `L_05f26`: `7734+d`, `1206+2d`, `1266+2d`, **`986+2d` (XP)**, `1186+2d`, `1256+2d`, `1491+2d` = `0`, Formations-Gitter `7111` (erster Eintrag `d + 1` → `0`), Status-Icons `7579 + 10d + j` = `0`.
- **known – Auflösung der `SW-TSL5`-Beobachtung aus Nachtrag 79:** `TAVERNE 0x008ca` setzt `Save 1276+d = 1` **absichtlich** (`!= -1`), damit `FRISE:L_00ae6` die Bedingung `HP(d) <= 0 && class(d) != -1` erfüllt und `L_00c12(d)` den Endzustand `1276+d = -1`, Gold `0`, `986+2d = 0`, `7111` und `7579` nachzieht. Signal `22` an `0x0013` (`BUSTE.IO`, `0x0006a → L_00086`) ist ein reiner Porträt-Redraw mit **0 Save-Writes**. `Save 986+2d` (`0x2d50`) ist das persistente XP-Wort. Damit ist der in Nachtrag 79 als `suspected` markierte Aufräum-Pfad statisch `known`.
- **known – Nicht verändert:** Inventar und Stapelzähler (kein Boden-Drop), Name/Attribute/MaxHP/Food/Energie, Tavernen-Pool `Save 8239` und NPC-HP `Save 3261+2*id` (keine Rückführung), Affinitäten von `d` außer Malus/Meuchel-Anpassung.
- **known – Ablehnungen & Kit-Abgleich (`f2a77b9`):** 0 Writes bei Abbruch der Zielwahl, Selbst-/leerem/totem Ziel, `yes < no` (`-8`) und abgelehnter Bestätigung (`-9`); 6 synthetische Testfälle T1–T6. Alle Offsets sind in `ishar2-save-layout.ts` vorhanden; `L_01a94`, `L_00c12` und `L_05f26` fehlen im Kit.
- **suspected (offen):** paarweise Affinitäts-Zweige beim Meucheln (`FRISE 0x01bee`–`0x01d31`) nur angerissen.

### 5.4aw Nachtrag 81 – Taverne Übernachten/Ausruhen, Randfälle nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/taverne-sleep-edge-cases-native.md`. Alle Startwerte mit Patch, Save/Reload je 0 Fachdiffs.

- **known – Toter Zahler & Regen-Gate (`SW-TSE-2`, `t = 2`, Preis `1060`):** ein toter besetzter Slot `c1` (`HP = 0`) wird beim Betreten der Taverne **bereits vor `TAVERNE.IO`** geräumt (`cls = -1`, `id = -1`, Gold `0`, `988..989 = 0`, `7124 = 0`) – bestätigt nativ `FRISE:L_00ae6 → L_00c12` aus Nachtrag 80. `TAVERNE.IO` bucht `1060` daher von den `N = 2` lebenden Slots ab; Regenerationsformeln, Regen-Gate und `+8h` bestätigt. **unknown:** der isolierte Zustand „toter besetzter Slot im offenen Tavernen-Menü“ ist per reinem SAV-Patch nicht erreichbar (kein Disk-Menü in `TAVERNE.IO`).
- **unknown (nativ) – Preis-Quirk `t = 14`:** `MAIN.IO 0x03229`–`0x03280` ist der einzige Aufrufer; die unveränderten Karten `CONT1`–`CONT7` enthalten nur Tavernen mit `t = 2..10`, `t = 14` ist ohne Karten-Modifikation nicht anfahrbar (statisch `known` bei `0x001cd`).
- **known – Affinitäts-Schwelle des Nacht-Ereignisses (Auslöser B):** `aff = −2` zu allen anderen Slots (`SW-TSE-3`) löst die Desertion `-29` deterministisch aus (Zahlung + Regeneration, dann Rucksack-Diebstahl `−30 → 0` bei `c0`/`c2` und persistente Räumung von `c1`: `1277 = −1`, `998..999 = 0`, `1477 = −1`, `988..989 = 0`, Gold `0`, `7124 = 0`, `7111 = 0`); `aff = −1` zu einem Slot (`SW-TSE-4`) verhindert sie. Exakte Schwelle `<= −2` vs. `>= −1` nativ bestätigt; der Endzustand stimmt mit `SW-TSL5` (Nachtrag 79) und der Räumung über `FRISE:L_00ae6 → L_00c12` (Nachtrag 80) überein, Signal `22` an `BUSTE.IO` ist dabei nur Porträt-Redraw.
- **known – Kit-Abgleich (`f2a77b9`):** `original-tavern.ts` deckt nur Mahlzeiten ab; Übernachten, Regeneration, Nacht-Ereignis und Slot-Räumung fehlen.

### 5.4ax Nachtrag 82 – Taverne Rekrutieren (`TAVERNE.IO` + `FRISE.IO`) nativ (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/taverne-recruit-native.md`. Alle Startwerte mit Patch (Taverne `t = 2`, `SW-TRC1`–`SW-TRC8`), Save/Reload je 0 Fachdiffs. Originale NPC-Stammdaten (Klasse, HP, Startgold) und von der Rassenmatrix abhängige Affinitätswerte sind im Bericht verallgemeinert.

- **known – Standard-Aufnahme (`SW-TRC1`):** kostenlos (Gold `c0..c3` bytegleich), Ziel-Slot übernimmt das NPC-eigene Startgold; Unentschieden `2 == 2` gilt als bestanden; `L_0194b`-Malus `-10` symmetrisch nur für Ja-/Nein-Paare (inkl. Klemmung `6 → 0`), Gleichstimmer unverändert; Start-Affinität des Neuzugangs formelgemäß (vorzeichenbehaftet, ohne Klemmung); Pool-Slot `Save 8255 → -1`, `1476+s = cand`, `3261+2*cand → 0`; Charakterfelder, `Food`/`Energie = 100`, Inventar-Nullung und Talent-Bytes persistent.
- **known – Ziel-Slot = erster `HP == 0` (`SW-TRC2`):** toter besetzter `c1` zählt nicht zu `live_count`, stimmt nicht ab und wird als `s = 1` vollständig mit `cand = 45` überschrieben.
- **known – Ablehnungen (`SW-TRC3`–`SW-TRC6`):** Party voll (`-10`), `yes < no` (`-11`, kein Malus), Abbruch am Dialog `-12` trotz Unentschieden, `cand == 52` ohne lebenden `51` (`13`, schon vor dem Werte-Dialog) – je exakt 0 Fachwrites.
- **known – Gegenprobe `cand == 52` mit lebendem `51` (`SW-TRC7`):** `+10`-Override in der Abstimmung bestätigt (beide Ja trotz extremer Ausrichtung), Aufnahme in `s = 2`; die persistente Start-Affinität nutzt **nicht** den Override, sondern die reguläre Formel (wie Nachtrag 77 §2 vs. §3.4).
- **known – Präzisierung 1 zu Nachtrag 77 (Formations-Gitter `Save 7111`):** Scan-Reihenfolge ist äußere Spalten-Schleife `col = 4..0` rückwärts, innere Zeilen-Schleife `row = 0..4` vorwärts (Offset-Folge `4, 9, 14, 19, 24, 3, …`), **nicht** `row = 4..0, col = 0..4`: `SW-TRC1` schreibt `5` in `7111 + 4` (nicht `+ 22`), `SW-TRC8` (`(r0,c4)`, `(r1,c4)` belegt) schreibt `3` in `7111 + 14`.
- **Präzisierung 2 zu Nachtrag 77 (27-Byte-Blöcke `1341+27s` & `7899+27s`):** **known** Endzustand – bei magiebegabten Klassen je 4 Nicht-Null-Bytes am Blockanfang statt reiner Nullung; **suspected** Ursache – Spruch-/Klasseninitialisierung im Anschluss an die Nullung in `L_02151`.
- **known – Kit-Abgleich (`f2a77b9`):** `original-tavern.ts` enthält nur den Mahlzeit-Pfad; Rekrutierung (`L_0091e`, Signal `24`, Abstimmung/`L_0194b`, `L_02151`, `7111`, Pool `8239`) fehlt und muss beide Präzisierungen berücksichtigen.

### 5.4ay Nachtrag 83 – `VTEMPLE.IO`, Heildienst-Scan & Regenerations-Skript `PPECHAP.IO` (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/vtemple-service-contract.md`. Statische Analyse gegen Kit `f2a77b9`.

- **known – `VTEMPLE.IO` (`dd2f1d2e7e10`) ist kein Tempel-Dienst:** reines 3D-Außenwelt-Fassaden-/Dekor-Skript für `ishar2-out3`/`VILLE` (geladen über `MAIN.IO 0x01bcf`, `clive 0x0241c`, `cunload 0x02709`); zeichnet je Blickrichtung Fassaden-Sprites für Zellen mit `MAIN[0x0080][x][y] == 1`; kein Menü, keine Heilung/Wiederbelebung/Entgiftung, keine Signale, **0 Save-Writes**.
- **known – Scan aller 142 `.IO`-Skripte:** kein `TEMPLE.IO` und kein Tempel-Dienstleister (weder kostenpflichtig noch kostenlos). Heilung/Entgiftung/Regeneration verteilen sich auf `GESORT.IO` (`71f842f2a804`, Zaubersystem), `FRISE.IO` (`L_03ccf`, Item-Benutzung), `TAVERNE.IO` (`L_006a1`, Übernachten), `PPECHAP.IO` (`8d1c67dcccb1`, kostenlose Rast) und `DJFONT.IO` (`e6c4cbd38e0c`, Dungeon-Brunnen `HP += 1` bis `MaxHP`, ohne Gold).
- **known – Vertrag `PPECHAP.IO` (Modul-ID `0x0072`, `MAIN.IO 0x00c8c`/`0x0313b`):** keine Kosten, kein Menü, kein Zeitfortschritt auf `Save 44/46/48`. Tick-Schleife über den persistenten Countdown `Save 1236` (`-= 1` pro Tick); alle 10 Ticks für jeden Slot mit `HP(c) > 0` (kein `class`-Check, keine Wiederbelebung): `HP += 1` bis `MaxHP`, `1321+c += 1` bis `100`, Food `1326+c += 1` bis `100`. Status-Icons `7579` und Pending-Schaden `1266` bleiben unverändert; Ende bei `Save 1236 <= 0`. 5 synthetische Testfälle T1–T5.
- **known – Kit-Abgleich (`f2a77b9`):** `ishar-auto-import.ts:1112` ordnet `VTEMPLE` bereits korrekt als Dekor-Skript zu; kein Tempel-Adapter nötig (und nicht zu erfinden). Für `PPECHAP.IO`/`DJFONT.IO` fehlt noch eine Runtime; alle Offsets (`996, 1016, 1236, 1321, 1326, 7579`) sind in `ishar2-save-layout.ts` vorhanden.
- **suspected (offen):** echte Heilung/Entgiftung/Wiederbelebung liegt voraussichtlich im Zaubersystem `GESORT.IO` (einziges Nicht-`FRISE`-Skript mit Zugriffen auf `Save 7579`); als nächster statischer Baustein zu untersuchen.

### 5.4az Nachtrag 84 – Meucheln, zweistufiger Tod, Sonderfall ID `51` & Game Over (`FRISE.IO`) nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/party-murder-death-native.md`. Alle Testwerte mit Patch (Basiswerte über `SW-PMD-1..5` abstrahiert), Save/Reload je 0 Fachdiffs.

- **known – Meucheln Stufe 1 (`L_01b88` → `L_05e20` → `L_05f26`, `PMDA`):** keine Abstimmung; Opfer `c2` sofort `HP = 0`, `XP` (`986+2d`) `500 → 0`, Status-Icon `7599: 99 → 0`, Formationszelle `→ 0`; `class`, `ID`, Gold `1.234` und Inventar-Slot `-73` bleiben stehen (Schädel-Porträt). Affinitäts-Zweige `0x01bee..0x01d31` symmetrisch zum Täter `c0` exakt: `>50 & <=50` → `+30` (`60 → 90`), `>50 & >50` → `-20` (`60 → 40`), `<=50 & <=50` → `+10` (`40 → 50`).
- **known – Stufe 2 (`L_00ae6` → `L_00c12`):** erst bei tatsächlichem Positionswechsel (ein geblockter Schritt löst nicht aus): `class = -1`, `ID = -1`, Gold `→ 0.000`, Porträt leer; Inventar-Slot `-73` bleibt im Save stehen. Bestätigt die Zweistufigkeit aus Nachtrag 80.
- **known – Sonderfall `Save 1476+d == 51` (`0x01bce..0x01bea`, `PMDB`):** der Täter `odirb(0x13)` stirbt im selben Meuchel-Aufruf mit voller Stufe-1-Bereinigung (`HP = 0`, `XP = 0`, Formation `0`); `class`/`ID` beider bleiben bis zum nächsten Schritt; Begleiter `c2` erhält `+10` Affinität.
- **known – Game-Over-Schwelle (`csend 0, 18`, `PMDC`):** fallen dadurch alle 5 Slots auf `HP <= 0`, erscheint sofort der Game-Over-Bildschirm; Speichern ist danach nicht mehr möglich.
- **known – Kit-Abgleich (`f2a77b9`):** Offsets bekannt, aber Meuchel-/Stufe-1-/Affinitätslogik, verzögerte Slot-Räumung bei Bewegung, ID-`51`-Sonderregel und Game-Over-Prüfung fehlen.

### 5.4ba Nachtrag 85 – Party-Entlassen & Slot-Räumung (`FRISE.IO`) nativ (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/party-dismiss-native.md`. Alle Startwerte mit Patch (`SW-DIS1`–`SW-DIS5`, voller Byte-Diff über 8359 Bytes), Save/Reload je 0 Fachdiffs.

- **known – Regulärer Rausschmiss `d = 2` (`SW-DIS1`):** Abstimmung `score = 10 - aff(a, d)` mit Unentschieden `2 == 2` als Zustimmung → Dialog `-9`. `L_0194b`-Malus `-10` exakt auf den 8 symmetrischen Nein-/Ja-Einträgen (`25 → 15`, `12 → 2`, Klemmung `6 → 0` und `10 → 0`); Gleichstimmer und Einträge zum Ziel unverändert. `L_00c12(2)` + `L_05f26(2)` räumen exakt die Felder aus Nachtrag 80: HP `→ 0`, ID/Klasse `→ -1`, Gold `→ 0`, `7734+d`, `1206/1266/986(XP)/1186/1256/1491+2d → 0`, Formationszelle `7111 + 14: 3 → 0`, 10 Status-Icons `→ 0` (33 Fachbytes).
- **known – Unverändert:** Inventar `1096..1125` und Stapelzähler `7669..7688` von `d` bleiben im Slot, Tavernen-Pool `8239..8358` ohne Rückführung, `MaxHP`/Food/Energie/Attribute/Name unverändert. Kontrolllauf ohne Timer/Status (`SW-DIS5`): exakt 17 Fachbytes.
- **known – Ablehnungen:** `yes < no` (`SW-DIS2`, 1 Ja/2 Nein/1 Enthaltung, Meldung `-8`), Abbruch am Dialog `-9` trotz bestandener Abstimmung (`SW-DIS3`) und Guard aktiver Slot `d == odirb(0x13)` (`SW-DIS4`, kein Dialog) – je exakt 0 Fachwrites, kein Malus.
- **suspected – Laufzeit-Bytes `Save 8036..8037`:** ändern sich in allen Läufen durch die Aktionsmenü-Interaktion, außerhalb aller fachlichen Bereiche; kein Entlassen-Write.
- **known – Kit-Abgleich (`f2a77b9`):** Offsets vollständig in `ishar2-save-layout.ts`; Adapter für `L_01a94`, `L_0194b`, `L_00c12` und `L_05f26` fehlen. Bestätigt Nachtrag 80 nativ.

### 5.4bb Nachtrag 86 – Heil-, Entgiftungs- & Wiederbelebungszauber (`GESORT.IO` + `FRISE.IO` Signale `32`/`33`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/gesort-heal-cure-contract.md`. Statische Analyse gegen Kit `f2a77b9`, eng begrenzt auf Party-/Heil-/Status-/Wiederbelebungszauber.

- **known – Spruchbuch & Kosten:** Spruch-ID `Save[1341 + 27c + 9*page + slot]`, Stärke/Kostenbasis `Save[7899 + 27c + 9*page + slot]` (je 27 Slots pro Figur); Caster-Gate `HP(c) > 0 && class(c) != -1`. **MP-Pre-Check-Quirk:** geprüft wird nur `Save 1321+c > 0`, **nicht** `>= 3 * power`; der Abzug `max(0, mp - 3 * power)` (`L_00f3b`) erfolgt erst **nach** erfolgreichem Effekt; Spruch-Slots werden nicht verbraucht.
- **known – Sprüche:** `1` Heilung (`HP(t) > 0`, `Level(c)` × `rnd(2 + 2*power) + 1`, Cap `MaxHP`); **`4` Wiederbelebung** (`class(t) != -1 && HP(t) <= 0` → `HP = 1`, `XP = 0`, Signal `32` → `FRISE L_00d89` trägt `t + 1` in die erste freie Formationszelle `7111` ein); `9` Entlähmung (`1256+2t = 0`, Signal `33` entfernt Icon `23`); `10` Entgiftung (`1266+2t = 0`, Signal `33` entfernt Icon `99`, jeweils mit Linkskompaktierung); `20` Toggle `1206+2t` mit Icon `20`; Buff-Timer `2`/`3` (Einzelziel) und `5`/`6`/`8` (lebende Party) mit `25 + 5*power` bzw. `12 + 5*power` und Icons `2`/`3`/`8`.
- **known – Spruch `4` nur nach Stufe-1-Tod:** wegen des Gates `class(t) != -1` wirkt die Wiederbelebung nur nach `L_05e20` (Stufe 1, Nachtrag 80/84), nicht mehr nach der endgültigen Räumung `L_00c12` (`class = -1`).
- **known – Write-Reihenfolge & Ablehnungen:** Effekt immer vor MP-Abzug; 0 Writes (kein MP-Abzug) bei leerer Energie, abgebrochener Zielwahl, Spruch `1` auf toten Slot und Spruch `4` auf lebenden/geräumten Slot. Spruch `9`/`10` ohne passendes Icon setzt den Timer trotzdem auf `0` und zieht MP ab. 6 synthetische Testfälle T1–T6.
- **known – Konkreter Kit-Fehler in `src/lib/ishar/save-codec.ts:132`:** `SPELL_BASE = 7577; SPELL_STRIDE = 12` ist falsch – bei `Save 7579` (Stride `10`) liegen die Status-Icons, das echte Spruchbuch liegt bei `Save 1341` (IDs) und `Save 7899` (Stärken/Kosten), jeweils Stride `27`. Das erklärt zugleich Präzisierung 2 aus Nachtrag 82: die 4 Nicht-Null-Bytes am Anfang der 27-Byte-Blöcke sind die initialen Sprüche magiebegabter Klassen.
- **known – Kit-Abgleich (`f2a77b9`):** Offsets in `ishar2-save-layout.ts` vorhanden; `door-mechanics.ts:91` kennt nur Spruch `18`. Adapter für die Sprüche `1, 2, 3, 4, 5, 6, 8, 9, 10, 20`, `L_00f3b` und Signale `32`/`33` fehlen.
- **suspected (offen):** Zielauswahl-UI `L_01026` (Setzen von `odirb(0x13)`/`odirw(0x38)`); für eine Save-zu-Save-Runtime genügen explizite Parameter `(caster, spellSlot, target)`.

### 5.4bc Nachtrag 87 – Native Verifikation 10-Byte-Statusliste (`L_01f41`), `class == -1`-Gate (`L_03ccf`) und Gift-Tick-Tod (`Save 1266`) (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/status-list-poison-death-native.md`. Native Prüfung (DOSBox-X, Save-Patches, Basiswerte über `SW-SPD-1..5` abstrahiert) gegen Kit `f2a77b9`.

- **known – 1a (9 belegte Slots):** `-51` trägt Status `99` exakt in Index `9` (`Save 7588`) ein; `7579..7587` und Nachbarbyte `7589` unverändert; Save/Reload stabil.
- **known – 1b (10 volle Slots):** `L_01f41` (Schleife `j <= 9`) verwirft den 11. Status sauber mit 0 Writes, kein Überlauf in `7589`; `-51` wird **trotzdem verbraucht** und `Save 1266 = 10` gesetzt – der Gift-Tick läuft unabhängig vom verworfenen Icon.
- **known – 1c (`class == -1`-Gate):** UI-geblockt – schon der Charakterblatt-Öffner `FRISE.IO 0x00683` prüft `class != -1` und bricht ab; das Gate in `L_03ccf` ist statisch belegter Doppel-Guard, über die normale UI nicht erreichbar.
- **known – Gift-Tick-Lebenszyklus:** alle 250 Frames `HP(c) -= Save 1266+2c` für `ID(c) != -1`; **`Save 1266+2c` bleibt als konstanter Schaden pro Tick aktiv** (kein Reset bei `HP >= 0`). Erst bei `HP < 0` Klemmung auf `0` und Reset, danach Stufe 1 (`L_05e20 -> L_05f26`: Icon `99`, XP, Formationszelle geräumt; class/ID/Gold/Inventar bleiben) und nach Zellenwechsel Stufe 2 (`L_00ae6 -> L_00c12`: class/ID `-1`, Gold `0`, Inventar-Slot bleibt unberührt). Save/Reload ohne Fach-Diffs. Deckt sich mit Nachtrag 84.
- **known – Kit-Abgleich (`f2a77b9`):** Offsets vorhanden, aber keine `L_01f41`-/`L_03ccf`-Logik, keine Gift-Tick-Schleife (`0x00a02`) und kein zweistufiger Todespfad – Lücke in allen vier Prüfpunkten.

### 5.4bd Nachtrag 88 – Native Verifikation `PPECHAP.IO` & `VTEMPLE.IO` (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/ppechap-vtemple-native.md`. Native Prüfung (DOSBox, alle Startwerte mit Patch, Byte-Diff über alle 8359 Save-Bytes, Save/Reload je Fall) gegen Nachtrag 83 und Kit `f2a77b9`.

- **known – Auslösung (Präzisierung zu Nachtrag 83):** `PPECHAP.IO` ist kein begehbares Gebäude, sondern wird über `GESORT.IO` Zauber-ID `16` gestartet: `Save 1236 = (MAIN[0x4fcc] / 5) * power` (nativ `200 * power`), danach Signal `0x0011` mit `-61` an `MAIN.IO` → `clive 0x0072`. Die Schleife läuft post-test bis `Save 1236 <= 0`.
- **known – Regeneration:** pro 10 Ticks `+1` auf HP (`< MaxHP`), `Save 1321+c` und `Save 1326+c` (je `< 100`) für lebende Slots; `power = 1` liefert exakt `+20`, `power = 2` exakt `+40`, Caps greifen hart. Slots mit `HP == 0` bleiben bit-identisch.
- **known – Unveränderte Felder:** Status-Icons `7579`, PendingDmg `1266` bleiben unberührt; die Spieluhr (`Save 44/46/48`) steht während der `PPECHAP.IO`-Schleife still.
- **known – Gegenproben:** `power = 0` → `Save 1236: 0 → -1` (genau 1 Tick, post-test-Dekrement bestätigt) mit 0 Party-Writes; volle Balken bei `power = 1` → 0 Party-Writes.
- **known – `VTEMPLE.IO`:** auf `ishar2-out3` (Zone `20`) rein dekorative Fassade ohne Menü oder Dialog, 0 Fachwrites; die Nachbarzelle führt in das separate Innenraum-Skript `PP3TB.IO`.
- **known – Kit-Abgleich (`f2a77b9`):** `VTEMPLE` bereits korrekt als Außenwelt-Dekor eingeordnet, Save-Offsets vollständig; Lücke: kein Runtime-Adapter für die `PPECHAP.IO`-Regenerationsschleife und deren Auslösung über Zauber-ID `16`.

### 5.4be Nachtrag 89 – Alchemie / Trank-Brauen & `Save 10..13` (Code-`16`-Flasche) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/alchemy-brew-contract.md`. Statische Analyse aller 142 `.IO`-Skripte gegen Kit `f2a77b9`; alle Beispielwerte synthetisch.

- **known – Layout:** `Save 10` (Akkumulator A, `-55..-52`) und `Save 12` (Akkumulator B, `-59..-56`) sind je BE16 `signed16`; keine Einzelbyte-Zugriffe auf `11`/`13`. Genau 5 Skripte greifen zu: `FRISE.IO` (Kern), `SOURIS.IO` (Welt-Anwendung), `OBJET.IO` (nur Sprite voll/leer), `IO.IO` (Persistenz), `PARAM.IO` (Init).
- **known – Kein Kessel-Menü:** Brauen erfolgt im Inventar über Code `16` als einziges globales Gefäß (Singleton, nur Spielstart-Init). Zutaten-Zugabe (`L_02e20`) funktioniert in **allen Slots `0..10`**, nicht nur in den Händen; Menge `q` stammt aus dem transienten Cursor-Zähler.
- **known – Akkumulation:** Zutaten addieren `q * 1000/100/10/1` dezimal kodiert ohne Deckelung (`int16`-Wrap); `-51` **überschreibt** `Save 10 = -1`. `-50`/`-49` auf `16` werden abgelehnt (0 Writes), Nicht-Stapel-Codes tauschen regulär.
- **known – Trinken (`L_03ccf → L_03e06`):** Gate nur `HP > 0 && class != -1`; strikte Rezeptkette auf `(a, b)` mit fünf Effekt-Rezepten (MP `100`, Food `100`, Ausweich-Timer `1226` + Icon `98`, Schlaf-Timer `1186`, permanentes Schutz-Flag `7734`), sonst Fehlgebräu `1266 = (a > 0 ? 1 : 5)` + Icon `99`; danach stets `Save 10 = 0`, `Save 12 = 0`, Flasche bleibt am Cursor.
- **known – Welt & Lebenszyklus:** zwei Spezialrezepte in `SOURIS.IO` auf Entitätstyp `41`/`25` leeren die Flasche und senden Signal `34`; zweistufiges Wegwerfen (`L_03a01`: erst ausgießen, dann verwerfen); Boden-Drop lässt `Save 10..13` unverändert.
- **known – Kit-Abgleich (`f2a77b9`):** Layout passt. **Bug D1:** `original-hand-runtime.ts` (Z. 22–31) fängt bei `old === 16` jeden gehaltenen Code ab; Nicht-Stapel ohne `quantity` erzeugen `NaN` und überschreiben `Save 10`/`12` mit `0`. Lücken: Rucksack-Zugabe, Entnahme/Tausch von `16`, Boden-Drop/Welt-Rezepte, Konsum- und Wegwerf-Adapter. Grenzfall D2 (`suspected`) zur `-125`-Gegenhand.
- **suspected (offen):** nachgelagerte Szenen-Reaktion auf Signal `34` in den Welt-Entitäten.

### 5.4bf Nachtrag 90 – Native Verifikation Schutz-/Buff-Sprüche `2, 3, 5, 6, 8` & 3-Seiten-Spruchbuch (`GESORT.IO`) (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/gesort-buffs-spellbook-native.md`. Native Prüfung (DOSBox-X, Save-Patches, Basiswerte über `SW-GBS-1..4` abstrahiert) gegen Nachtrag 86 und Kit `f2a77b9`.

- **known – Einzelziel `2`/`3`:** `Save 1216+2t` bzw. `1246+2t = 25 + 5*power`, Icons `2`/`3`; MP-Abzug exakt `3*power` je Spruch. Timer laufen live ab und räumen ihre Icons.
- **known – Party-Buffs `5`/`6`/`8`:** nur lebende Slots (`HP > 0 && class != -1`) erhalten `12 + 5*power` (`5`/`6`) bzw. `25 + 5*power` (`8`) mit Icons `3`/`2`/`8`; tote (`class != -1`) und leere Slots bleiben unverändert. Save/Reload stabil.
- **known – 3-Seiten-Spruchbuch:** Spruch-IDs `Save 1341 + 27c + 9p + s` und Stärken `Save 7899 + 27c + 9p + s` (`p = 0..2`, `s = 0..8`) nativ über alle drei Seiten belegt; Weiterblättern prüft Slot `s = 0` der Folgeseite (`GESORT.IO 0x005e9`). Das Spruchbuch bleibt beim Wirken byte-identisch (Slots werden nicht verbraucht).
- **known – Kit-Fehler `save-codec.ts:132` nativ widerlegt:** `SPELL_BASE = 7577, SPELL_STRIDE = 12` ist ein Fehl-Mapping – `7577..7578` bleiben `0`, ab `7579` (Stride `10`) liegen die dynamischen Status-Icons. Bestätigt den statischen Befund aus Nachtrag 86.
- **known – Kit-Abgleich (`f2a77b9`):** kein `GESORT.IO`-Zauber-Adapter (Lücke 1a/1b); Spruchbuch-Mapping falsch (Bug).

### 5.4bg Nachtrag 91 – Native Verifikation Heil-, Entgiftungs- & Wiederbelebungszauber `1, 4, 9, 10, 20` (`GESORT.IO`) (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/gesort-heal-cure-native.md`. Native Prüfung (DOSBox, alle Startwerte mit Patch, Byte-Diff über alle 8359 Save-Bytes, Save/Reload je Fall) gegen Nachtrag 86 und Kit `f2a77b9`.

- **known – Spruch `1`:** Heilung im Formelbereich, harter Clamp auf MaxHP. **MP-Pre-Check-Quirk nativ bestätigt:** bei `0 < mp < 3*power` wirkt der Zauber trotzdem, `Save 1321+c` wird auf `max(0, mp - 3*power) = 0` geklemmt.
- **known – Spruch `4`:** nur bei Stufe-1-Tod (`class != -1 && HP <= 0`): `HP = 1`, `XP = 0`, MP `-3*power`; Signal `32` trägt `t + 1` in die erste `0` **linear ab `Save 7111`** ein. Ablehnung bei lebendem Ziel und bei geräumtem Slot (`class == -1`) mit 0 Fachwrites und 0 MP-Abzug. **Präzisierung:** bei wiederbelebter Magieklasse werden zusätzlich 4 Klassen-Startzauber in `1341+27t`/`7899+27t` neu gesetzt, bei Nicht-Magieklasse 0 Bytes.
- **known – Sprüche `9`/`10`/`20`:** `1256+2t` bzw. `1266+2t` auf `0`, Signal `33` entfernt Icon `23` bzw. `99` mit Linkskompaktierung (nach Entgiftung keine weiteren Gift-Ticks); Spruch `20` in beiden Richtungen (`0 → 1` ergänzt Icon `20`, `1 → 0` entfernt es mit Kompaktierung).
- **known – Ablehnung & Unverbrauchtheit:** `Save 1321+c == 0` → 0 Fachwrites; Caster-Spruchbuch `1341`/`7899` bleibt in allen Läufen bytegleich.
- **known – Kit-Abgleich (`f2a77b9`):** Layout vollständig; `save-codec.ts:132` (`7577`/Stride `12`) erneut als Fehl-Mapping bestätigt; Adapter für die Sprüche `1, 4, 9, 10, 20`, den `> 0`-Pre-Check und die Signale `32`/`33` fehlen.

### 5.4bh Nachtrag 92 – Porträt-Drop & Charakter-zu-Charakter Item-Transfer (`FRISE.IO L_03bef`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/portrait-drop-transfer-contract.md`. Statische Analyse `FRISE.IO` gegen Kit `f2a77b9`; alle Beispielwerte synthetisch.

- **known – Porträt-Dispatch:** strenge Zonenreihenfolge – Gold (`abs(0x2d16) == 10`, `y < 75`) umgeht Handpanel und `L_03bef`; Mini-Icons und Namenszeile (`class != -1`, auch bei `HP <= 0`) ohne Item-Transfer; Porträt-Fläche mit zentralem Gate `HP(c) > 0 && class(c) != -1` (`0x007c9`). `L_03bef` nur bei `(held < -14 || held > 0) && T4f0a[c] != 1`; einziger Aufrufer `0x00804`. Aktiver vs. anderer Charakter unterscheiden sich nur im UI-Refresh.
- **known – Suchreihenfolge:** Pass 1 (nur Stapel `-59..-49`) sucht passenden Stapel in **`0..10` inkl. Hände**; Pass 2 sucht ersten freien Slot **nur in `0..8`**. Cursor wird nur geleert, wenn alle `T4bbc[0..19] == 0`.
- **known – Stapel:** Cap `20` für `-49`, sonst `10`; Teil-Überlauf belegt keinen zweiten Slot, der Rest bleibt am Cursor; voller Stapel → effektiv 0 Byte-Änderungen. Merge in Hand-Stapel greift auch bei vollem Rucksack.
- **known – Sonderfälle:** Code `16` darf per Porträt übergeben werden (`Save 10/12` unverändert); Porträt-Drop löst **nie** Alchemie aus. Zweihandwaffen landen ohne `-125`-Reservierung im Rucksack. Keine Klassen-/Level-/Attribut-Gates, keine Writes auf Ausrüstung/Rüstungswert.
- **known – Kit-Abgleich (`f2a77b9`):** `original-stack-runtime.ts` stimmt exakt (nur redundanter, byte-identischer Slot-Write). **Abweichung:** `transferableOriginalInventoryCode` blockiert Code `16` (und Codes außerhalb der Whitelist) in `original-inventory-runtime.ts`; `playtest.tsx` erbt diese Sperre. Direktklick-Ablage auf Rucksack-Slots `0..8` fehlt.
- **suspected (Nebenbefund):** `L_03580` prüft eine nicht neu gesetzte Lokalvariable (`olocw(0x0100) == 16`); nur nach fremder Aufnahme ohne `L_02c0f` relevant, kein nachzubildendes Feature.

### 5.4bi Nachtrag 93 – Native Verifikation Alchemie / Trank-Brauen `Save 10..13` (Code `16`, Rucksack & Hände, `signed16`-Überlauf, Porträt-Drop) (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/alchemy-brew-native.md`. Native Prüfung (DOSBox, 12 Läufe `SW-ALC1..12`, alle Startwerte mit Patch, Save/Reload je Lauf mit 0 Fachwrites) gegen Nachtrag 89 und Kit `f2a77b9`.

- **known – Zutaten-Zugabe:** `-59..-56` addieren `q * {1000, 100, 10, 1}` exakt auf `Save 12`, `-55..-52` auf `Save 10`; der jeweils andere Akkumulator bleibt unberührt, Code `16` bleibt im Slot, Stapelzähler und Cursor werden geleert. Funktioniert **identisch in Rucksack-Slots `0..8` und in Hand `9`/`10`**.
- **known – `-51`:** überschreibt `Save 10 = -1` unabhängig von `q`, `Save 12` unverändert (Rucksack und Hand).
- **known – `-50`/`-49`:** Abbruch ohne jeden Fachwrite, Zutat bleibt am Cursor.
- **known – keine Deckelung:** beide Akkumulatoren laufen nativ im 16-Bit-Zweierkomplement über (`32000 + 2000 -> -31536`, kein Clamp).
- **known – Porträt-Drop (`L_03bef`):** löst nie Brauen aus – bei freiem Rucksack-Slot wird die Zutat regulär abgelegt, bei vollem Rucksack abgelehnt (Zutat bleibt am Cursor); `Save 10/12` jeweils unverändert. Bestätigt Nachtrag 89 und 92.
- **known – Kit-Abgleich (`f2a77b9`):** Hand-Pfad `9/10` in `original-hand-runtime.ts` bytegleich (inkl. `-51`, `-49`-Abbruch, `setInt16`-Überlauf). Lücken: Rucksack-Zugabe `0..8`, Code-`16`-/Porträt-Pfade in `original-inventory-runtime.ts`. **Bug D1** (Nicht-Stapel auf `16` → `NaN` → `Save 10 = 0`, Cursor-Verlust) bestätigt.

### 5.4bj Nachtrag 94 – Alchemie-Welt-Rezepte (`SOURIS.IO`) & Signal `34` (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/alchemy-world-recipes-native.md`. Statischer Scan aller 142 `.IO`-Listings plus native Prüfung (DOSBox-X, Save-Patches, Basiswerte über `SW-AWR-1..5` abstrahiert) gegen Nachtrag 89 und Kit `f2a77b9`. Klärt den offenen `suspected`-Punkt aus Nachtrag 89.

- **known – Signal-`34`-Empfänger:** genau zwei Skripte. Rezept 1 `(2100, 1000)` auf `T3d2e == 41` (Akteur `75`, `scene = 55`) → `ENT2.IO` setzt `MAIN 0x50a9 = 1` (**`Save 78..79`**); Rezept 2 `(11, 10)` auf `T3d2e == 25` (Akteur `70`, `scene = 27`) → `BOB4.IO` setzt `MAIN 0x4fc3 = 1` (**`Save 38..39`**, später von `MAP.IO` gelesen).
- **known – Rezept 2 nativ:** `Save 10/12 -> 0`, `Save 38..39: 0 -> 1`, Code `16` bleibt am Cursor; Save/Reload ohne Fach-Diffs.
- **known – Gegenprobe:** unpassendes Paar auf `T3d2e == 25` → 0 Signal-`34`-Writes, `Save 10/12` und Flag unverändert, reload-stabil.
- **Rezept 1:** statisch `known` (`ENT2.IO 0x00024 -> 0x001b1`), nativ **`unknown`** – der reine `map = 1`-SAV-Teleport traf die Hitbox nicht (Klick ergab normalen Boden-Drop, keine Writes).
- **known – Kit-Abgleich (`f2a77b9`):** keine `SOURIS.IO`-Welt-Alchemie, kein Signal `34`, keine Handler für `0x50a9`/`0x4fc3` – Lücke in allen drei Prüfpunkten.

### 5.4bk Nachtrag 95 – Boden-Ablegen & -Aufheben (`SOURIS.IO` / `OBJET.IO` / `AFFOBJ.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ground-drop-pickup-contract.md`. Statische Analyse gegen Kit `f2a77b9`; alle Beispielwerte synthetisch.

- **known – Boden-Tabelle:** vier 200-Byte-Blöcke direkt über die positive Objekt-ID: `Save 336+id` (row), `536+id` (col), `736+id` (map, `0` = nicht am Boden), `8039+id` (facing). Keine Freiliste, keine Kompaktierung; Ablegen überschreibt Index `id` ohne Belegungsprüfung. `AFFOBJ.IO` zeigt nur `id = 0..110` an.
- **known – Ablegen:** nur positive Codes (`0x2d16 > 0`); **Stapel und alle negativen Codes sind vom Boden-Drop ausgeschlossen** (`L_00a1f` enthält nur feste Quest-Trigger, sonst 0 Writes). Code `16` auf passender Entität → Welt-Rezept/Signal `34` (Nachtrag 94), sonst normaler Drop mit unverändertem `Save 10..13`. Gate `ctstform(512, 0) == -1`; Zielzelle bei `map == 1` die Frontzelle nach Blickrichtung, sonst die aktuelle Zelle. Write-Reihenfolge `736 → 336 → 536 → 8039`.
- **known – Aufheben:** nur bei leerem Cursor, ohne Party-`HP > 0`-Gate; klickbar nur in nächster Tiefe (`distance == 1`). Writes `736 → 336 → 536 = 0`; **`8039+id` bleibt als Restwert stehen**.
- **known – `OBJET.IO`-Konvertierung beim Aufheben:** bestimmte positive Welt-IDs werden zu Stapel-/Negativcodes (z. B. `25..29 → -57`, `61..80` zufällig `-90` oder `-49` mit `8..17`) und können danach nicht mehr auf den Boden gelegt werden. Code `16` bleibt `16`.
- **known – Kit-Abgleich (`f2a77b9`):** Layout und Pickup-Nullung (`8039` bleibt) stimmen exakt. Lücken/Abweichungen: Whitelist `[9, 10]` (Code `16` und weitere IDs fehlen), keine `OBJET.IO`-Konvertierungen, Drop auf `map != 1` abgelehnt statt aktueller Zelle, Entitäten-Sonderpfad fehlt; Fail-Closed-Guard bei belegtem Eintrag statt blindem Überschreiben (sinnvoller Duplikatschutz); Code-`16`-Sperre in `original-inventory-runtime.ts`.

### 5.4bl Nachtrag 96 – Native Verifikation Rucksack-Slots `0..8` (Klick, Tausch, Stapel-Merge & Caps) (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/backpack-slots-native.md`. Native Prüfung (DOSBox-X, synthetische Save-Patches, Basiswerte über `SW-BPK-1..4` abstrahiert, Save/Reload je Lauf ohne Fachwrites) gegen Kit `f2a77b9`.

- **known – Gittergeometrie:** `col = (x - 136) / 24`, `row = (y_up - 116) / 28`, `slot = col * 3 + row` (`FRISE.IO L_02610`).
- **known – Einzel-Items:** Aufheben, zielgenaues Ablegen in leere Slots und Tausch zweier Items funktionieren direkt in `0..8`, inkl. Code `16`; eine Nicht-Zutat auf Code `16` tauscht ohne Alchemie (`Save 10/12` unverändert).
- **known – Stapel:** Linksklick hebt genau 1 Einheit an `T4bbc`, Vollstapel per Tausch; Merge auf passenden Stapel bis Cap `10` (`-59..-50`) bzw. `20` (`-49`), der Rest bleibt am Cursor. Tausch Stapel gegen Einzel-Item bzw. gegen anderen Stapel verlustfrei. Sonderfall: besitzt der Träger den Cursor-Stapelcode bereits in einem anderen Slot, führt `L_03580` die Einheit dorthin zurück.
- **known – Kernpfad:** `0..8` teilen `L_02c0f`/`L_02e20`/`L_03580` mit den Händen `9..10` – ohne Hand-Rüstungsbonus und ohne Zweihand-`-125`-Sperre.
- **known – Kit-Abgleich (`f2a77b9`):** Stapel-Entnahme `0..10` vorhanden; Lücken: Code `16` per Whitelist ausgeschlossen, kein direkter Klick-Drop/Tausch/Merge in `0..8` (`placeOriginalInventoryItem` und `placeOriginalHandItem` nur `9 | 10`, `receiveOriginalStackItem` nur Porträt-Drop), in `playtest.tsx` nicht verdrahtet.

### 5.4bm Nachtrag 97 – Native Verifikation Porträt-Drop & Item-Transfer (`FRISE.IO L_03bef`) (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/portrait-drop-transfer-native.md`. Native Prüfung (DOSBox-X, 13 Läufe `SW-PDR1..12` + `SW-PDR10B`, alle Startwerte mit Patch, Save/Reload je Lauf ohne Fachwrites) gegen Nachtrag 92 und Kit `f2a77b9`.

- **known – Einzel-Items:** landen im ersten freien Rucksack-Slot `0..8` des Ziels, ohne Rüstungs- oder `Save 10..13`-Änderung; **Code `16` wird regulär übertragen** (`Save 10/12` unverändert). Bei vollem Rucksack Abbruch mit 0 Fachwrites, auch wenn die Hände frei sind.
- **known – Stapel:** Pass 1 merged in `0..10` (auch in Hand `9` bei vollem Rucksack), Pass 2 legt neu nur in `0..8` ab; Caps `10`/`20` mit Teil-Überlauf ohne zweiten Slot und exakter Restmenge am Cursor; voller Stapel → 0 Änderungen. Code `16` im Ziel-Rucksack löst nie Alchemie aus.
- **known – Randfälle:** eigenes Porträt (bei geschlossenem Handpanel) folgt derselben `L_03bef`-Logik; Stufe-1-tote (`HP == 0`, `class != -1`) und ausgeschiedene Porträts (`class == -1`) werden am Gate `0x007c9` ohne Writes abgewiesen.
- **known – Kit-Abgleich (`f2a77b9`):** `original-stack-runtime.ts` stimmt in allen 6 Stapel-Läufen bytegleich; `original-inventory-runtime.ts` passt für reguläre Nicht-Stapel und Ablehnungen. **Abweichung/Bug:** die Whitelist `transferableOriginalInventoryCode` blockiert Code `16` (nativ widerlegt durch `SW-PDR2`) und weitere Codes; keine Direktklick-Ablage in `0..8`. Bestätigt Nachtrag 92 vollständig.

### 5.4bn Nachtrag 98 – `SOURIS.IO` Item-auf-Welt-Interaktionen (`L_00a1f`, positive Übergaben, Szenenmodus `L_00c3e`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/world-item-use-contract.md`. Statische Analyse `SOURIS.IO` plus gezielter Empfänger-Skripte gegen Kit `f2a77b9`; alle Beispielwerte synthetisch.

- **known – Dispatch:** bei belegtem Cursor drei disjunkte Zweige – positive Codes (`0x007b0`), negative Codes `< -9` (`L_00a1f`), Szenenmodus `0x4aa0 == 1` (`L_00c3e`); Codes `-9..-1` im Normalmodus → 0 Writes.
- **known – 7 feste Trigger in `L_00a1f`:** Schlüssel `-17`/`-21`/`-22` auf Form `66`/`67`/`68` setzen `Save 7389`/`7410`/`7411 = 1` (`-22` nur bei `Save 80 == 1`), **Schlüssel bleiben am Cursor**; `-18` bzw. `-27..-29` auf `T3d2e == 30` → Signal `34`/`99` → `Save 76 = 1`/`2` (Wert `2` *suspected*); `-19`/`-20` auf `cellB == 71`/`89` mit `facing == 4`/`2` (`-19` setzt `Save 7442 = 1`); `-14` bei `Save 18 == 9 && Save 36 == -1` → `Save 36 = 1`. Trigger 4–7 verbrauchen das Item. Stapelcodes lösen keinen Trigger aus.
- **known – Randfall Cursor-Verlust:** trifft ein **anderer** negativer Code `< -9` (z. B. `-57`, `-90`) eine Entität mit `T3d2e == 30`, wird der Gegenstand ohne Signal und ohne Save-Write zerstört (`0x00b6a`).
- **known – positive Codes:** keine Schlüssel-/Truhen-Übergaben; nur Code `16` (Welt-Rezepte), Podest `cmatent == 69` (`2..6` → erster freier Slot in `Save 106..110` + Boden-Drop auf aktueller Zelle; sonst/voll 0 Writes) und Nische `17..22` auf `cellA ∈ {78, 79}` (`Save 7431 + |cellB| - 10 = 1` + Drop).
- **known – Szenenmodus `L_00c3e`:** Code `9` auf `cmatent == 100` → `Save 20 = 3`; `-15` auf `101` → `Save 32 = 1`; sonst 0 Writes.
- **known – Kit-Abgleich (`f2a77b9`):** `door-mechanics.ts` bildet Trigger 1–3 und die Nische exakt ab; Layout vollständig. Es fehlen Trigger 4–7 (inkl. Cursor-Verlust-Randfall), die Podest-Ablage und der Szenenmodus.

### 5.4bo Nachtrag 99 – 5×5-Formationsgitter `Save 7111..7135` (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/formation-grid-native.md`. Statische Analyse `FRISE.IO L_0595d` plus native Prüfung (DOSBox-X, synthetische Save-Patches `SW-FMG-1..4`, Save/Reload je Lauf ohne Fachwrites) gegen Kit `f2a77b9`.

- **known – Layout:** 25 Bytes, `0` = leer, `c+1` = Party-Slot `c`; Offset `Save 7111 + 5*dirb(0x10) + dirb(0x11)`. Horizontale Achse links → rechts, vertikale Achse unten → oben (`dirb(0x11) = 4` ist die obere Anzeigezeile); Klicks außerhalb `0..4` werden verworfen.
- **known – Bedienung:** kein Ziehen – Klick mit leerem Cursor auf belegte Zelle nimmt den Marker auf (Zelle sofort `0`, Cursor `MAIN 0x2d16 = -(Wert)`); Ablegen auf leere Zelle; Klick auf belegte Zelle tauscht.
- **known – Verschieben & Tausch:** lebender Charakter auf leeres Feld und Tausch zweier lebender Charaktere nativ bestätigt, reload-stabil; `class` (`1276..1280`) und `ID` (`1476..1480`) bleiben unverändert, auch beim Verschieben von Slot `c0`.
- **known – Randfälle:** Klick auf leeres Feld mit leerem Cursor → 0 Gitterwrites. Steht der Marker eines Slots mit `HP == 0` noch im Gitter (synthetischer Fall), lässt er sich wie ein lebender verschieben; das natürliche Löschen des Markers erfolgt erst im Todesablauf `L_05f26` (`0x0601e`, statisch).
- **known – Kit-Abgleich (`f2a77b9`):** Bytes nur über das generische Save-Layout erreichbar, ohne Gitterbedeutung; keine Formationsbedienung (Verschieben, Tausch, Randfälle) – Lücke.

### 5.4bp Nachtrag 100 – Native Verifikation Boden-Ablegen & -Aufheben (`SOURIS.IO` / `OBJET.IO`) (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/ground-drop-pickup-native.md`. Native Prüfung (DOSBox-X, Läufe `SW-GND1..7` inkl. `4A/4B`, alle Startwerte mit Patch, Ortsangaben relativ zur Partyposition `(r, c)`, Save/Reload je Lauf ohne Fachwrites) gegen Nachtrag 95 und Kit `f2a77b9`.

- **known – Ablegen:** positiver Code `9` landet auf `map == 1` auf der Frontzelle `(r + dr, c + dc)`, auf `map != 1` auf der aktuellen Zelle `(r, c)`; jeweils 4-Feld-Write `736 → 336 → 536 → 8039 + id` und Cursor-Reset.
- **known – Ablehnungen:** liegt bereits ein Boden-Objekt unter der Maus (`ctstform(512, 0) != -1`), wird der Drop ohne Writes blockiert. Stapelcodes (`-55`) und negative Nicht-Stapel (`-89`) werden komplett abgelehnt (0 Fachwrites, Cursor bleibt).
- **known – Aufheben:** exakt 3 Felder `736/336/536 + id` werden genullt; **`Save 8039+id` bleibt als Restwert stehen**. Welt-ID `25` wird beim Aufheben durch `OBJET.IO` zu `-57` (`q = 1`) konvertiert und ist danach nicht mehr ablegbar.
- **known – Code `16`:** vollständiger Zyklus Boden-Drop → Save → Reload → Pickup → Inventar ohne Verlust von `Save 10..13`; beim Aufheben bleibt auch `8039+16` stehen. Nebenbefund: der Schließklick des Charakterblatts `(244, 108)` liegt im Viewport und löst den Boden-Drop direkt aus.
- **known – Kit-Abgleich (`f2a77b9`):** Frontzelle bei `map == 1` und Ablehnung negativer Codes stimmen. Abweichungen: Whitelist `[9, 10]` blockiert Code `16`, `map != 1` liefert `null` statt aktueller Zelle, kein Entitäts-Sonderpfad, Fail-Closed-Guard statt Überschreiben (bewusster Duplikatschutz); Code-`16`-Sperre in `original-inventory-runtime.ts`. Bestätigt Nachtrag 95.
- **unknown (nativ):** die sieben negativen Quest-Trigger `L_00a1f` und die Entitäts-Sonderpfade für Code `16` waren nicht Teil der nativen Prüfung (statisch in Nachtrag 95/98 beschrieben).

### 5.4bq Nachtrag 101 – Party-Bewegungsschritt, Uhr, Hunger & Passiv-Regeneration (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/movement-clock-hunger-contract.md`. Statische Analyse `MAIN.IO`, `GERDEP.IO`, `FRISE.IO` (Save-Abbildung `IO.IO`) gegen Kit `f2a77b9`; alle Beispielwerte synthetisch.

- **known – Position:** `row`/`col`/`facing`/`map`/Szene als Nutzbytes `Save 3/5/7/9/19`; Vorwärts-/Rückwärts-/Seitwärtsrichtung je `facing`; Grenzen `col 0..59`, `row 0..323`. Vorab-Gate `L_0055e` blockiert bei offenem Charakterblatt, belegtem Cursor oder Sondermodi – ein so abgewiesener Translationsbefehl zählt trotzdem für den Hunger.
- **known – Drehen & Schritt:** Drehen schreibt `Save 7` und führt `L_013af` aus, ohne Hunger-Zähler. Translation nur bei `dirb(0x16) == 1`: Positionsbyte ±1, Hilfsbyte `Save 67`/`69 = 0`, dann `L_013af` (`Save 7576..7578 = 0`, Türen `5/9/17 = 0`).
- **known – Kollisionsgates `L_00b72`:** Beweglichkeit (mind. ein lebender Slot mit `Save 1186+2c == 0`), Kartenschutz (`map == 4`, Ebene B `> 87`, `Save 7734+c`), Entitäten auf Karte `1` bzw. gerichtete Entitäten, Ebene A/B-Codes, negative Ebene A, Türkanten nur `map > 4`. Sonderfall `L_012ce` kann HP eines lebenden Mitglieds auf `0` setzen. Lähmung und Überladung sind kein Schritt-Gate.
- **known – Uhr:** Tick `+1` nur bei geschlossenem Blatt; Überlauf bei Schwelle `600`/`1000` → Stunde `+1`; Stunde `>= 24` → Tag `+1`; Tagesphase aus der Stunde. Ein Schritt schreibt die Uhr nicht. Periodischer Aufruf `suspected`.
- **known – Hunger:** jeder 5. Translationsbefehl (auch blockiert) erhöht den Zähler; je Slot mit Klasse `!= -1` bei passendem Teiler `Save 1301+c`: `Food -= 1`, sonst bei `HP > 0` `HP -= 1`. Keine passive MP- oder HP-Regeneration im Schritt-/Uhrpfad.
- **known – Gift & Timer:** alle 250 Durchläufe `HP -= PendingDmg` (konstant, Reset erst bei `HP < 0`); Zustandstimer `1186/1216/1226/1246/1256/1481 + 2c` laufen alle 10 Durchläufe ab und räumen ihre Icons.
- **known – Stufe-2-Tod:** `L_00ae6 → L_00c12` nur bei geänderter Parteiposition oder Sondermodus, nicht durch Drehen oder blockierten Schritt; Reihenfolge HP `0`, ID `-1`, Klasse `-1`, Gold `0/0`, `L_05f26`.
- **known – Kit-Abgleich (`f2a77b9`):** Position lesen passt; `canStep` teilweise. Fehlen: Seitwärtsschritt, Schlaf-Gate, Kartenschutz, Entitätssperren, Hunger/Verhungern, Gift-Tick, Stufe 2. Drehen schreibt `Save 7` nicht; Uhr-Laufzeit fehlt (`hourTick` nicht aufgerufen).
- **unknown:** reale Zeitbasis eines Uhr-Ticks, negative Nahrung, Modulo bei `Save 1301+c == 0`, Aufrufhäufigkeit des Timerblocks, eigene Wasser-Kennung.

### 5.4br Nachtrag 102 – Testvertrag D1/D2: Nicht-Stapel auf Code `16` & `-125`-Freigabe (`FRISE.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/code16-nonstack-swap-d1d2-contract.md`. Reproduzierbarer lokaler Testvertrag für die D1/D2-Korrektur; statische Analyse `FRISE.IO`, `IO.IO` und `PARAM.IO` gegen Kit `f2a77b9` (dort weiterhin unverändert); alle Beispielwerte synthetisch.

- **known – MAIN↔Save-Abbildung:** Cursor-Code `0x2d16`, Stapelmengen `T4bbc` (`0x4bbc`) und Cursor-Entity `0x2fc0` sind flüchtig; persistent sind `Save 10..13`, Inventar `1036 + 30c + 2s` (Hand 9/10: `1054 + 30c` / `1056 + 30c`), Stapelzähler `7629 + 20c + j` und Rüstung `1336 + c`.
- **known – D1 (bestätigter Datenverlust):** Nicht-Stapel auf Ziel `16` tauscht über `L_0315b`: Zielslot = gehaltener Code (`0x0328b`), Cursor = `16` (`0x0330c`), `Save 10/12` unverändert. Schild `-29..-26` in Hand `9/10` erhöht die Rüstung; Zweihandwaffe reserviert die freie Gegenhand mit `-125` oder bricht bei belegter Gegenhand ab (`0x02f0b`). Gleicher Tausch per Direktklick im Rucksack `0..8`, dort ohne Gegenhand-Freigabe, Reservierung und Rüstungsänderung. Kit schreibt stattdessen über `NaN` den Wert `0` nach `Save 10` oder `Save 12` und verwirft den Cursor (`placeOriginalHandItem` Z. 22–30); Rucksack-Direktklick fehlt.
- **known – Abgrenzung:** `-59..-51` laufen in den Effektzweig; `-50`/`-49` brechen wegen `T4bbc != 0` ab (Kit passt in beiden Fällen); leerer Cursor ist Entnahme; Porträtablage `L_03bef` tauscht keinen belegten Slot.
- **known – D2-Korrektur:** Das Original leert **nicht fest Hand 10**, sondern über `L_03b98` die **andere** Hand, falls dort `-125` steht – Hand 10 nur, wenn das Ziel Hand 9 ist (`0x03bb8`); bei Ziel Hand 10 wird Hand 9 geleert (`0x03bde`). Aufruf vor jeder weiteren Prüfung bei Ablage/Tausch (`0x02e32`) und bei Entnahme (`0x02c6d`). Die Formulierung „Original leert Hand 10 `-125 -> 0`“ ist daher unvollständig.
- **known – Erreichbarkeit D2:** Ziel `16` mit anderer Hand `-125` entsteht über die FRISE-Ablage nicht (defensiver Grenzfall). Regulär erreichbar ist die Freigabe, wenn **gehaltenes `16`** auf eine Zweihandwaffe gelegt wird; das Kit lehnt gehaltenes `16` bereits ab und schreibt nichts.
- **known – Waffenverbrauch:** `0x05219`/`0x0523c` löschen keine Zweihandwaffe (keine der 12 Zweihandwaffen hat in `PARAM.IO` Feld 3 `== 1`).
- **Testfälle U1–U13 (synthetisch):** Nach der D1-Korrektur sollen U1–U5 dem Original entsprechen und U6 ohne Writes `null` liefern; U12/U13 nur bei Umsetzung der defensiven Freigabe; U11 gehört zur Freigabe von gehaltenem `16`.
- **suspected / unknown:** unerreichbarer D2-Grenzfall im Gesamtspiel (`suspected`); indirekte `-125`-Writes ohne Literal (`unknown`).

### 5.4bs Nachtrag 103 – Ishar 1: Inventar (Slot-Layout, Hände/Ausrüstung, HP-/Klassen-Gates, Persistenz) (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/ishar1-inventory-contract.md`. **Ishar 1, rein statische Analyse.** Native Prüfung offen wegen der SAV-Schreibsperre für Ishar 1; ein Kit-Abgleich war nicht beauftragt.

- **known – Slot-Layout:** 13 Slots je Figur (`c = 0..4`, `k = 0..12`): `0..8` Rucksack, `9..10` Hände, `11..12` Ausrüstung. Save `498 + 26c + 2k`, BE16 vorzeichenbehaftet; leer = `0`, `-125` = Zweihand-Sperrmarker.
- **known – Stapel:** Codes `-66..-57`, Zähler `Save 4971 + 10c + (Code + 66)`; Caps `5` für `-57`, `20` für `-58`, sonst `10`. Einzel- oder Ganzstapelaufnahme je nach Klickbereich; beim Merge über dem Cap bleibt der Rest am Cursor.
- **known – Hände:** Zweihand-Codes `-42, -44, -46, -47, -49, -52, -53` setzen die andere Hand auf `-125`, wenn diese `0` oder `-125` ist, sonst Abbruch; `L_04f70` gibt die andere Hand frei. Nur `-55`/`-56` in den Händen ändern die Rüstung (`Save 783 + c`).
- **known – Ausrüstung:** Slot `11` nur `-29..-25`, Slot `12` nur `-39..-35`; gespeichert wird Code + 5. Keine Band-Umleitung wie in Ishar 2. Konstitutionsgrenze nur für Slot `11` (`>= 7` bzw. `>= 13`, nicht für `-25`); Rüstungswerte über `L_05268` werden beim Anlegen addiert und beim Entfernen subtrahiert.
- **known – Gates:** Porträtpfade prüfen `HP > 0` (`Save 468 + 2c`) und `Klasse != -1` (`Save 728 + c`), der obere Porträtbereich nur die Klasse; der Handler des offenen Bogenrasters prüft weder HP noch Klasse. Beim Tod wird das Inventar nicht gelöscht.
- **known – Persistenz:** Save 5216 Byte; Cursor, Cursor-Entity, Cursormengen und Bedienzustand sind transient. Bei Rekrutierung wird Slot `12` nicht geschrieben – alter Inhalt kann dort verbleiben (Spielwirkung `suspected`).
- **suspected / offen:** oberste Pixelzeile des Rasters, Bedienbarkeit nach Tod bei offenem Bogen, Stapelzähler nach Rekrutierung. **unknown (nativ):** sämtliche Fälle im laufenden Spiel einschließlich Save/Reload und die tatsächliche Byte-Reihenfolge im Save.

### 5.4bt Nachtrag 104 – Native Verifikation Gold-Transfer zwischen Party-Mitgliedern (`FRISE.IO L_0401c`) (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/party-gold-transfer-native.md`. Native Prüfung (DOSBox-X, Läufe `GLDA..GLDG`, alle Startwerte mit Patch, Save/Reload ohne Fachwrites); Kit-Abgleich rein statisch gegen **`6e4ee7c`** (die Gold-Dateien sind bis `78326d8` unverändert).

- **known – Ablauf:** `L_0401c` wählt den Betrag; Übernahme an den Cursor setzt `MAIN 0x2d16 = -7` (transient). Nur bei Ziel-HP `> 0` und Zielklasse `!= -1` (`0x043a0`) zieht `L_0689c` von der Quelle ab und schreibt `L_06865` dem Ziel gut: Tausender `Save 1006+2c`, Einer `Save 1026+2c`, Übertrag bei Einern `> 999`.
- **known – Transfers:** Teiltransfer und Volltransfer mit `1000`-Übertrag bestätigt; Betrag `0` wird nicht an den Cursor genommen (0 Fachwrites).
- **known – `signed16`-Überlauf:** die Tausender des Empfängers laufen von `32767` auf `-32768` ohne Kappung; der Wert bleibt nach Reload erhalten.
- **known – Eigenes, totes und ausgeschiedenes Porträt:** jeweils 0 Fachwrites. Bei totem Ziel bleibt der Münzcursor erhalten. Eigenes Porträt: statisch kein Test `Quelle == Ziel`, vermutlich Abzug und Gutschrift auf dieselbe Figur (`suspected` als Mechanismus).
- **known – Kit-Abgleich (`6e4ee7c`/`78326d8`):** Offsets, signed Addition und Übertrag, Abzug und Betragsauswahl passen. **Abweichung 1:** keine eigene Funktion für die Ablage von Party-Gold auf ein Porträt (`L_0401c` → Cursor `-7` → Gate `0x043a0`). **Abweichung 2:** `original-commerce.ts:13` und `save-codec.ts:48-49` lesen Gold als `uint16`, daher ergibt `0x8000` im Kit `32768`, im Original `signed16` `-32768`.
- **suspected / unknown:** doppelt gezählter Plus-Klick in `GLDA` (`suspected`); Anzeige eines negativen Tausenderworts im Charakterblatt (`unknown`); Beschleunigung der Schrittweite nur statisch belegt.

### 5.4bu Nachtrag 105 – `OBJET.IO`: Umwandlung beim Aufheben vom Boden (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/objet-pickup-conversion-contract.md`. Statische Analyse `OBJET.IO` und `SOURIS.IO`, präzisiert Nachtrag 95; Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Write-Reihenfolge:** zuerst Nullung `Save 736+id` → `336+id` → `536+id`, dann optionale `SOURIS`-Nebenwrites, Anlage der Cursor-Entität mit `MAIN 0x2d16 = id`, danach Umwandlung in `OBJET.IO` (nur Cursor-Modus `dirb(0x0d) != 0`): erst Zielcode, dann gegebenenfalls `T4bbc[Ziel+59]`. `Save 8039+id` und die persistenten Stapelzähler `Save 7629+20c+j` bleiben unverändert.
- **known – Sonder-IDs `151..160`:** werden bereits von `SOURIS.IO` umgesetzt; `151` und `158` erzeugen keinen Cursor.
- **known – Umwandlung:** `1 → -59`, `7 → -107`, `11..15 → -58`, `23 → -108`, `24 → -18`, `25..29 → -57`, `30..34 → -51`; `35..60 → -10` (Gold) mit `Save 14 = 10`, danach `Save 16 = 0`. Die Stapel `1`, `11..15`, `25..29` und `30..34` erhalten `T4bbc` = `1`; Mengenwrites sind Zuweisungen, keine Additionen. Übrige IDs sowie `128..199` bleiben unverändert.
- **known – `61..80`:** `oprnd` ist deterministisch mit der Welt-ID als Seed (kein transienter RNG-Zustand, kein `ornd`): Ergebnis `oprnd(2) == 0` → `-90`, sonst `-49` mit `T4bbc[10] = oprnd(10) + 8` (`8..17`). Präzisiert die frühere Kurzfassung „zufällig“.
- **suspected – Zuordnung je ID `61..80`:** die im Bericht aufgeführte Tabelle wurde aus der Formel abgeleitet (C-Referenz des Operators) und ist bis zu einer nativen Prüfung nicht bestätigt.
- **known – Kit-Abgleich (`d4fa015`):** Pickup-Nullung passt; die Umwandlung fehlt vollständig. `original-ground-runtime.ts` bietet nur `9` und `10` an (beide bleiben auch im Original unverändert), `playtest.tsx` übernimmt die Sprite-ID direkt als gehaltenen Code.
- **Testfälle P1–P21:** synthetische Abdeckung aller Umwandlungszweige und Grenz-IDs.

### 5.4bv Nachtrag 106 – Ishar 1: Bodenablage & Aufheben (`SOURIS.IO` / `OBJET.IO` / `OBJINT.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-ground-drop-pickup-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Save-Dateien geschrieben oder verändert, keine Emulator-Läufe). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Boden-Tabelle:** drei 128-Byte-Blöcke: `Save 34+i` (X), `Save 162+i` (Y), `Save 290+i` (Zone, `0` = nicht in der Welt); keine Blickrichtungstabelle. `AFFOBJ.IO` zeigt nur `i <= 110`.
- **known – Ablegen:** nur `MAIN 0x1506 > 0` und `MAIN 0x399e == 0`; negative Codes inkl. Stapel `-66..-57` → 0 Writes. Kein Drop bei einem anderen Bodenobjekt unter dem Cursor (Maske `128`) oder bei Maske `32` (Schlüsselverbrauch bei passendem Schlüssel); Code `31` hat einen Entitäts-Sonderpfad. Ziel ist **immer die Frontzelle** nach Blickrichtung; Writes Zone → X → Y, danach Cursor leeren.
- **known – Aufheben:** alle drei Felder werden genullt, Reihenfolge **Zone (`290+i`) → X (`34+i`) → Y (`162+i`)**, kein Restfeld. Cursor-Entität `OBJINT` für `51..93`, sonst `OBJET`. Objekt `33` erfordert eine Stärke-Summe lebender Figuren `>= 62`.
- **known – Umwandlung:** `SOURIS.IO` setzt `110 → 20`, `111 → -70`, `112 → 12`, `113..117 → -29`, `118 → 29` um; danach `OBJET`/`OBJINT` mit **festen Mengen** `1` oder `3`, ohne Zufall. Persistente Stapelzähler werden dabei nicht geschrieben.
- **known – Unterschiede zu Ishar 2:** Ishar 2 hat vier 200-Byte-Blöcke inkl. Blickrichtung, lässt beim Aufheben die Blickrichtung stehen, legt je nach Karte auf Front- oder aktuelle Zelle ab und verwendet teils `oprnd`.
- **known – Kit-Abgleich (`d4fa015`):** `ishar1-save-layout.ts` behandelt die Blöcke als opak; `save-world-items.ts` und `original-ground-runtime.ts` arbeiten mit Ishar-2-Offsets und nur den IDs `9`/`10`. Eine Ishar-1-Abbildung für Boden-Layout, Ablegen oder Aufheben fehlt. Testfälle I1–I19 (synthetisch).
- **suspected / unknown:** Spielwirkung der fehlenden Prüfung auf Wand, Begehbarkeit und belegte Zielzelle, Ziel bei Blickrichtungen außerhalb `1..4` (`suspected`); Verwendung von Index `127` (`unknown`); native Prüfung offen wegen SAV-Schreibsperre.

### 5.4bw Nachtrag 107 – Ishar 1: Gegenstände benutzen & verbrauchen (`FRISE.IO L_050a7`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-item-use-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Gates:** Benutzen-Icon `x ∈ 184..207`, `y ∈ 99..115`, nur bei `dirb(0x20) == 0`; `L_050a7` verlangt HP `> 0` und Klasse `!= -1` und verarbeitet nur `-57` und `31`. Alle anderen Codes sowie leerer Cursor → 0 Writes, Cursor bleibt.
- **known – `-57`:** Sättigung `Save 773+c` `+10`, Cap `100`; **die gehaltene Menge wird nicht gelesen**, der ganze Cursor-Stapel wird für einmal `+10` verbraucht.
- **known – Code `31`:** Effektkette über `(a, b) = Save 10 / Save 12` mit sieben Wirkpaaren, sonst bei nicht leerem Behälter `Save 718+2c = 1` und Statusbyte `99`; `L_02d18` trägt Statusbytes duplikatfrei in 10 Plätze ein. Danach `Save 10` und `Save 12` auf `0`, Code `31` bleibt am Cursor. Deutung als Mischbehälter `suspected`.
- **known – Mischen:** Stapel `-66..-59` auf einem Slot mit Code `31` addieren Menge × `1000/100/10/1` auf `b` bzw. `a`; `-57` und `-58` werden nicht eingemischt.
- **known – Porträt-Gold:** Codes `20` und `41..71` auf ein Porträt (`HP > 0`, Klasse `!= -1`) schreiben vorgemerktes Gold über `L_05a52` gut (`Save 3993+2c` Einheiten, `Save 478+2c` Tausender, Übertrag `> 999`) und leeren den Cursor. `41..71`: Vormerkung `3000 + Code * 7`; Code `20` nach Aufheben von Weltindex `110`: `15000`.
- **known – Unterschiede zu Ishar 2 (`L_03ccf`):** Ishar 2 verbraucht `-57`, `-51`, `-50` und `16`; dort heilt `-57` `HP += q * 5`, und der Behälter ist Code `16`. Der Porträt-Drop ist in Ishar 2 eine Ablage.
- **known – Kit-Abgleich (`d4fa015`):** `ishar1-save-layout.ts` vorhanden, aber keine Ishar-1-Funktion für Benutzen oder Verbrauchen. Testfälle U1–U13 (synthetisch).
- **suspected / offen:** Gold-Vormerkung für Code `20` auf anderen Wegen als `110` (`suspected`); Bedeutung einzelner Flagbytes nicht weiter gedeutet; native Prüfung offen wegen SAV-Schreibsperre.

### 5.4bx Nachtrag 108 – Ishar 1: Porträt-Transfer & Stapel-Merge (`FRISE.IO L_04fc7`, `L_049e0`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-transfer-stack-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Vorrang Goldpfad:** Linksklick bei `y < 75` mit Cursor `20` oder `41..71` nimmt immer den Goldpfad und legt nichts in einen Slot, auch wenn das HP-/Klassen-Gate scheitert.
- **known – Rucksack-Ablage `L_04fc7`:** vier Bedingungen – `HP > 0`, Klasse `!= -1`, Cursor `< -19` oder `> 0`, Handpanel der Figur nicht offen (bei `y < 62`); eigene und andere Figur laufen gleich ab.
- **known – Suche & Stapel `-66..-57`:** Stapel werden zuerst in `0..10` (inkl. Hände) zusammengeführt; sonst erster freier Slot nur in `0..8`. Caps `5` (`-57`), `20` (`-58`), `10` (`-66..-59`); bei Überlauf bleibt der Rest am Cursor, kein zweiter Slot. Code `31` landet im ersten freien Rucksack-Slot, `Save 10/12` bleiben unverändert.
- **known – Entnahme:** Klick im Teilbereich nimmt den ganzen Stapel, sonst 1 Einheit.
- **known – Direktklick (`L_04220`):** ruft zuerst `L_049e0` und bucht einen gehaltenen Stapel in den Zähler der Zielfigur (außer Ziel `31`). Tausch eines belegten Slots nur, wenn alle Cursormengen `0` sind; Ziel `-125` → 0 Writes; `-66..-59` auf Ziel `31` mischt in `Save 10/12`.
- **known – `-125`:** keine Abweichung zu Nachtrag 103 (Zweihand-Codes, Freigabe über `L_04f70`); Porträt-Drop setzt kein `-125`.
- **known – Unterschiede zu Ishar 2:** gleicher Suchablauf (`0..10` Merge, `0..8` neu), andere Stapelcodes und Caps, anderer vorgeschalteter Goldpfad, Behälter Code `31` statt `16`.
- **known – Kit-Abgleich (`d4fa015`):** `original-stack-runtime.ts` und `original-inventory-runtime.ts` sind Ishar-2-Pfade; eine Ishar-1-Abbildung für Transfer und Stapel fehlt. Testfälle T1–T13 (synthetisch). Native Prüfung offen wegen SAV-Schreibsperre.

### 5.4by Nachtrag 109 – Ishar 1: Händler & Handel (`MARCHAND.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-merchant-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Einstieg & Gates:** `MAIN.IO` lädt `MARCHAND.IO` bei `0x425b == 2`, wählt die Händlernummer über die Ortstabelle `0x3fd6` (9 Sortimente `0..8`, bis zu 9 Plätze, unbegrenzter Bestand). Empfängerwahl: Einzelzahler (`c = x / 64`), `Klasse == -1` wird still ignoriert, **kein HP-Gate** (tote Figur mit `Klasse != -1` wird nicht abgelehnt); Rechtsklick oder `y > 60` bricht ohne Writes ab.
- **known – Kaufablauf:** **Goldprüfung (`0x00500`) vor Stapel-/Slot-Prüfung** (zu wenig Gold → Meldung `-21`, 0 Writes); dann `L_006bf` (Stapel `-66..-57` zuerst in `0..10`, sonst erster freier Slot in `0..8`; voll → `-43`, kein Goldabzug); Zahlung mit Borgen (`L_0062f`). Persistente Write-Reihenfolge: Slot (`498 + 26c + 2k`) → Stapelzähler (`4971 + 10c + j`) → Gold-Tausender (`478 + 2c`) → Gold-Einheiten (`3993 + 2c`).
- **known – Caps & Teilfüllung:** Caps `5` (`-57`), `20` (`-58`), `10` (`-66..-59`). Bei Teilfüllung wird der **volle Bündelpreis** bezahlt und der Rest verworfen; voller Stapel → `-43` ohne Goldabzug.
- **known – kein Verkauf:** weder `MARCHAND.IO` noch ein anderes Ishar-1-Skript enthält einen Verkaufspfad (`DEALER.IO` ist nur Figurendarstellung).
- **known – Bestätigung älterer Vertrag & Unterschiede zu Ishar 2:** bestätigt den früheren Ishar-1-Shopvertrag samt Nachtrag (Stapelkauf) ohne Abweichung. Ishar 2 hat 17 Selektoren mit bis zu 6 Plätzen, Stapel `-59..-49` (Caps `20`/`10`) und andere Offsets; Einzelzahler, fehlendes HP-Gate, Teilfüllung zum vollen Preis und fehlender Verkauf sind gleich.
- **known – Kit-Abgleich (`d4fa015`):** `original-commerce.ts`, `original-merchants.ts` und `original-shop-entry.ts` decken nur Ishar 2 ab; eine Ishar-1-Händlerabbildung fehlt. Synthetische Testfälle M1–M12.
- **suspected / offen:** fehlender Tabellentreffer in `0x3fd6`, Divisionsrichtung beim Borgen, Pixelversatz im Gitter (`suspected`); native Prüfung offen wegen SAV-Schreibsperre.

### 5.4bz Nachtrag 110 – Ishar 1: Taverne (`ITAVERNE.IO` / `FRISE.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-tavern-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Einstieg, Menü & Zahler-Gate:** `MAIN.IO` ermittelt `t` über Ortstabelle `0x3f94` (`0x425b == 1`) und startet `ITAVERNE.IO`. Menü-Mapping liegt direkt in `ITAVERNE.IO` (`0x0006f`–`0x000f9`: `(x / 80) + 1` bei `62 < y < 72` → `1` Zuhören, `2` Essen, `3` Rasten, `4` Rekrutieren; Exit `-1` bei `74 < y < 101`, `277 < x < 299`). Zahler-Gate: alle Slots mit `Klasse != -1` zahlen mit (**kein `HP > 0`-Gate** bei der Zahlung; Zwei-Pass-Zahlung über `L_00ade` mit Borgen).
- **known – Essen, Rasten, Uhr & Nacht-Ereignis:** Preise `P = 500 + 40·t` (Essen) bzw. `900 + 80·t` (Rasten; bei `t = 14` nicht-kanonisches Paar `(1, 1020)`). Effekte nur für `HP > 0`: Essen Sättigung (`> 60 → 100`, sonst `+40` bis `100`); Rasten Sättigung `+15` (Cap `100`), Mental (`> 50 → 100`, sonst `+50` bis `100`), HP `+= (maxHP − HP) div 5`. **Keine Uhr-Änderung beim Rasten** (weder `ITAVERNE.IO` noch `MAIN.IO L_03a12` schreiben Zeitfelder). Nacht-Ereignis nach Rasten: Deserteurwahl (`rnd(3) == 0` → erster Slot mit NPC-ID in `{21, 28, 15, 10}`, sonst erster ohne `rel > -2`), Diebstahl des ersten Rucksack-Slots `-57 < Code < -19` je anderem Mitglied, `Save 728+d = 1`, `HP = 0`, `NPC = -1`, danach Räumung durch `FRISE.IO L_00a37` → `L_00a76`.
- **known – Zuhören, Rekrutieren & Entlassen:** Zuhören zeigt Meldung `100 + t` (0 Writes). Rekrutieren ist kostenlos über Pool `Save 5046 + 8t + p` (`15 × 8`), Signal `24` an `FRISE.IO`: Voll-Gate `live_count >= 5`, Abstimmung über Klassen-/Rassenmatrix `0x379c`/`0x3eb2` (`yes >= no`), Ziel-Slot ist erster Slot mit `HP == 0` (leer oder tot), Pool-Austrag `-1` bei `n != 27`. Entlassen liegt global in `FRISE.IO L_0176c` (`rel[j][t] < 0` → Ja, `yes >= no`, Räumung über `L_00a76`/`L_06dbe`, bei `n == 27` `Save 20 = 2`).
- **known – Korrekturen zum älteren Ishar-1-Vertrag & Unterschiede zu Ishar 2:** schließt bzw. korrigiert Menü-Mapping, fehlenden Uhr-Vorschub, `Klasse = 1`-Räumung, Rekrutierungs-Link und Entlassen-Vorzeichen (`rel < 0` = Ja). Unterschiede zu Ishar 2: Ortstabelle statt Zell-Scan, kein Uhr-Write beim Rasten, eigene Offsets und andere Rekrutierungs-/Entlassen-Abstimmung.
- **known – Kit-Abgleich (`d4fa015`):** `original-tavern.ts` und `original-tavern-dialogue.ts` sind auf Ishar 2 gebunden; eine Ishar-1-Tavernenabbildung fehlt. Synthetische Testfälle T1–T12.
- **suspected / offen:** fehlender Ortstabellen-Treffer (`0x3f94`), Divisionsrichtung beim Borgen (`suspected`), fehlende `taverne.IO` (`unknown`); native Prüfung offen wegen SAV-Schreibsperre.

### 5.4ca Nachtrag 111 – Ishar 1: Bewegung, Uhr, Hunger, Gift, Status & Tod (`GERDEP.IO` / `FRISE.IO` / `DEAD.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-movement-clock-death-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Bewegung & Gates (`GERDEP.IO`):** Save-Felder `X` (`Save 3`, `0..53`), `Y` (`Save 5`, `0..89`), Blick (`Save 7`, `1..4`), Zone (`Save 9`), Post-Step-Reset `Save 4778..4780` und Gefahrenzonen-/Szenenflags (`Save 23`/`25`). Vor-Gate `L_0049e` (Bogen, Cursor, Gebäude, Sperrflag) und Kollisions-Gate `L_00c38` (Schlaf/Lähmung `0x15ec`, Kacheln `< 0`, Tür-/Richtungsbarrieren, Entitäten, 50-Einträge-Hindernis-Array). Bei blockiertem X-Zonenwechsel rollen `L_00a67`/`L_00bbd` `Zone`, `X` und globales `0x3646` exakt zurück (0 Positions-Writes).
- **known – Keine Spieluhr, Hunger & Umgebung:** Ishar 1 hat **keine** persistenten Uhr-/Stunden-/Tages-/Tick-Felder im Save. Hunger zählt alle 5 Translationsversuche `{1, 2, 5, 9}` (**inkl.** blockierter Schritte, exkl. Drehungen) über `dirb(0x1b)`/`dirb(0x1c)` (`0..29`, `mod Konstitution == 0`) auf Sättigung `Save 773+c` bzw. bei `0` Verhungern `-1 HP`. **Kein Mental-Drain und keine passive HP-/Mental-Regeneration** (Ausnahme: aktiver Unverwundbarkeits-Timer `0x39ae` setzt `HP = maxHP`). Gefahrenzone (`Save 23 != 0`): alle 25 `GERDEP`-Frames `-5 HP` bei Schutzflag `Save 5031+c == 0`.
- **known – Gift & Status-Timer (`FRISE.IO`):** Gift-Tick über transienten 250-Frame-Countdown `locw(0x0106)`: `HP -= Giftstärke` (`Save 718+2c`), bei `< 0` Clamp auf `0` und Löschung von Gift. Periodischer ALIS-Interrupt `0x07e42` dekrementiert die 8 persistenten Status-Timer (`0x161c`, `0x15ec`, `0x164c`, `0x15f8`, `0x1604`, `0x1628`, `0x1640`, `0x39ae`) in fester Reihenfolge.
- **known – Zweistufiger Tod & Game Over:** Stufe 1 (`L_06c57`/`L_06dbe`) räumt Flags, Status-Timer, Rasterzelle und **nullt bereits die XP** (`Save 458+2c = 0`; bei NPC `27` `Save 20 = -1`), belässt aber Klasse, NPC-ID, Gold, Inventar und Stapel. Stufe 2 (`L_00a37`/`L_00a76`, nach X/Y-Wechsel oder `0x399e == 1`) räumt `HP = 0`, `NPC = -1`, `Klasse = -1`, `Gold = (0, 0)`, lässt aber Inventar und Stapel unangetastet. Bei `0` Lebenden sendet `FRISE` Signal `18` an `MAIN L_030b7` → `DEAD.IO` (0 Save-Writes).
- **known – Unterschiede zu Ishar 2 & Kit-Abgleich (`d4fa015`):** Unterschiede u. a. keine Save-Uhr, kein Mental-Drain/keine passive Regen, 250-Frame-Gift, XP-Nullung in Stufe 1 und X-Zonen-Rollback. Im Kit `d4fa015` existiert für Ishar 1 nur `ishar1-save-layout.ts`; Laufzeit-Abbildungen fehlen. Synthetische Testfälle TF-01..TF-08.

### 5.4cb Nachtrag 112 – Ishar 1: Welt-Item-Nutzung, Türen & Schlüssel (`SOURIS.IO` / `PCAVE.IO` / `MORGU.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-world-item-use-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Keine Negativ-Code-Trigger in `SOURIS.IO`:** Ishar 1 besitzt kein Gegenstück zu Ishar-2-`L_00a1f`. Bei `0x1506 < 0` im Normalmodus (`0x2339 == 0 && 0x3d08 == 0`) scheitert `0x0076a` sofort: 0 Save-Writes, 0 Signale, Cursor bleibt unverändert (kein unbeabsichtigter Cursor-Verlust).
- **known – Alchemie-Weltrezept Code `31` → Signal `26` (`MORGU.IO`):** Bei `0x1506 == 31`, `0x399e == 0`, `cmatent == 1`, `slot == 29`, `Save 10..11 == 1011` und `Save 12..13 == 1000` sendet `SOURIS.IO` Signal `26` an `MORGU.IO` (`Save 4391..4392 = 0`, `Save 3717 = 100`) und nullt danach `Save 10..13` (Cursor bleibt `31`, kein Boden-Drop).
- **known – Schlüssel `1..16`, Hebel & schlüsselloses Öffnen (`PCAVE.IO`):** Positive Schlüsselcodes `1..16` (`0x1506 == (cmatent & 31)` auf Maske `32`, Formen `0..15`) senden Signal `19` an `PCAVE.IO` (`Save 4613 + door_id = 1`) und werden **verbraucht (`0x1506 = 0`)**; falscher Code erzeugt 0 Writes und belässt den Schlüssel am Cursor. Hebel (Maske `64`, leerer Cursor) senden Signal `20` (`Save 4663 + idx` und gekoppelte Türflags `0x3b64`). Bei `0x3d08 == 1` öffnen `FRISE.IO`/`SOURIS.IO` Türen/Schalter über `0x3d2c[c]` ohne Schlüsselverbrauch.
- **known – Übergabe `32 → -65` & passiver `-24`-Check:** Bei `0x2339 == 1`, `0x1506 == 32` und `0x22f2[slot] == 23` spawnt `SOURIS.IO` nach Cursor-Leerung `OBJET.IO` (`-65`, `0x403a[1] = 1`). `PCAVE.IO` öffnet `door_id == 40` (`Save 4653 = 1`) passiv ohne Item-Verbrauch, sobald alle lebenden Slots `-24` in Slot `11` tragen.
- **known – Unterschiede zu Ishar 2 & Kit-Abgleich (`d4fa015`):** Kein `L_00a1f`, Schlüssel positiv + verbraucht (statt negativ + erhalten), kein Podest/keine Nische/kein Szenenmodus `L_00c3e`, Signal `26` statt `34`. Im Kit `d4fa015` deckt `door-mechanics.ts` nur Ishar 2 ab; für Ishar 1 fehlt eine Laufzeit-Abbildung. Synthetische Testfälle TF-01..TF-07.

### 5.4cc Nachtrag 113 – Ishar 2: Welt-Item-Interaktionen (`SOURIS.IO`) nativ (Hoth, Welle 18 abgeschlossen)

Bericht: `docs/reconstruction/grok-reports/hoth/world-item-use-native.md` (ersetzt den früheren Teilbericht). **Ishar 2, native Abnahme** gegen den statischen Vertrag Nachtrag 98 in 13 synthetisch gepatchten Läufen (`WIU1B`–`WIU11D`, jeweils `In -> N -> R` mit 0 Fachwrites im Reload `N -> R`; alle 311 Originaldateien unverändert). Statischer Kit-Abgleich gegen **`6e4ee7c`** (keine native Kit-Abnahme).

- **known (nativ) – Nische (`WIU1B`, `WIU1BP`, `WIU2`):** Drop von Code `17` auf `A == 78, B == -34 (map == 5)` schreibt `WorldRow/Col/Map[17]` auf Partyzelle (`Delta 0/0`), `WorldFac[17] = 1` und **`Save[7455] (0x4ad8[24]): 0 -> 1`**. Pickup löscht `WorldRow/Col/Map[17] -> 0` (`WorldFac` bleibt `1`), legt `17` in `c0 bp0` und setzt `Save[7455] -> 0`. Negativkontrolle Code `9` lässt `Save[7455]` auf `0`.
- **known (nativ) – Zell-Trigger T5/T6 (`WIU3`, `WIU3B`, `WIU4`, `WIU5`):** `B == 71, facing == 4` verbraucht `-19` und schreibt `Save[8102] = 4`; mit aktiver Szene `35` (`ANIMALS.IO`) zusätzlich `Save[7442] (0x4ad8[11]) = 1` und `Save[7392] (0x4aa4[11]) = 1` (falsche Blickrichtung `facing == 2` verbraucht nichts). `B == 89, facing == 3` verbraucht `-20` (reiner `SOURIS.IO`-Verbrauch `known`, `ANIMALS.IO`-Folge-Spawn nativ `unknown`).
- **known (nativ) – Adler-Trigger (`WIU6`, `WIU7`):** `-14` bei `scene == 9, 0x4fc2 == -1` setzt `Save[36..37] (0x4fc2): -1 -> 1` und verbraucht `-14`; bei `0x4fc2 == 0` kein Verbrauch und kein Write.
- **known (nativ) – Actor Typ `30` (`DRUIDE2`) & Quirk (`WIU8D`–`WIU10D`):** Auf `map != 1` erfordert Distanz-0-Klick `0x35ce == facing`. `-18` → `Save[77] (0x50a8) = 1`, `-27` → `Save[77] = 2` (jeweils verbraucht). **Quirk nativ bestätigt (`WIU10D`):** Fremd-Item `-89` (`< -9`) lässt `Save[77]` auf `0` (kein Signal), wird aber durch den Epilog `L_00b4f..L_00b74` **still am Cursor zerstört**.
- **known (nativ) – Actor Typ `41` (`ENT2`, `WIU11D`):** Alchemie-Flasche `16` mit `Save[10..11] = 2100`, `Save[12..13] = 1000` leert beide Wörter auf `0`, setzt `Save[79] (0x50aa) = 1` und **behält Flasche `16` am Cursor**.
- **unknown (nativ):** Tür-Formen T1–T3 (`mat 66..69`), Innenraum-Zweig `0x4aa0 == 1` und `ANIMALS.IO`-Folge-Spawn zu `B == 89` ohne isolierte Instanz/Szene nicht nativ ansteuerbar.
- **known – Statischer Kit-Abgleich (`6e4ee7c`):** `door-mechanics.ts` bildet Nischen-Regeln und Tür-Formen `66..68` ab (`original-ground-runtime.ts` aber auf `map === 1` und Codes `9, 10` begrenzt); Zell-Trigger `B == 71/89`, Adler `-14`, `DRUIDE2` (inkl. `-89`-Quirk) und `ENT2` fehlen im Kit-Stand `6e4ee7c`.

### 5.4cd Nachtrag 114 – Ishar 1: Party-Aufnahme, Entlassung, Abstimmung & Wiederkehr (`FRISE.IO` / `ITAVERNE.IO` / `TEXTIN.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-party-recruit-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Alle 3 Aufnahmewege in `FRISE.IO L_0100d`:** (1) Taverne (`ITAVERNE.IO` Signal `24`, `dirb(0x8c) = 1`), (2) Welt-NPC-Begegnung (`FRISE.IO` Aktionsmenü + Zielwahl `cmatent == 1`, `Save 3688 + n ∈ {15, 100}`, `dirb(0x8c) = 0`), (3) Skript-Ereignis NPC `27` (`TEXTIN.IO` bei `Save 20..21 == 2`, setzt `Save 20..21 = 1` + Signal `24, 27`). Alle drei Wege sind kostenlos.
- **known – Bypass NPC `27`, Slot-Wahl, Write-Reihenfolge & Rest-Quirk:** NPC `27` (`0x01012`) überspringt Vorschau, Voll-Gate (`live_count < 5`), Abstimmung (`yes >= no`) und Endbestätigung. Ziel-Slot ist der erste Slot `s ∈ 0..4` mit `HP == 0` (leer oder tot). Write-Reihenfolge: `L_03543` (Charakterblock, Sättigung/Mental = `100`, Inventar `k = 0..2` aus Stammdaten, `k = 3..11 = 0`, Zauber, 8 Fertigkeiten) → `Save 4028 + s = n` → `Save 1728 + 2n = 0` (`ckill` bei Welt-NPC) → symmetrische Beziehung `Save 4003` → Raster `Save 3758` → Pool-Austrag `Save 5046 + 8t + p = -1` (Taverne, `n != 27`). **Rest-Quirk:** `L_03543` überschreibt weder Inventarslot **`k = 12`** noch Stapelzähler **`0x3e22` (`Save 4971 + 10s + j`)**.
- **known – Entlassung, Abstimmung & Goldverlust (`FRISE.IO L_0176c`):** Gates `t != -1`, besetzt, lebend, `t != Akteur`; keine NPC-Sondervetos. Alle lebenden `j != t` stimmen direkt über `Save 4003 + 5j + t` (`< 0` Ja, `== 0` Enthaltung, `> 0` Nein; angenommen bei `yes >= no` + Endbestätigung). `L_00a76` + `L_06dbe` nullen `HP`, `NPC = -1`, `Klasse = -1`, **Gold `(0, 0)` (verloren, kein Transfer)**, XP, Timer/Flags und Rasterzelle; Inventar und Stapel bleiben im Slot stehen.
- **known – Wiederkehr:** Bei Entlassung (`n != 27`), Desertion und Tod erfolgt kein Rückschreiben in Pool oder `0x1b22` (keine Wiederkehr). Einzige Ausnahme ist **NPC `27`**: Entlassung setzt `Save 20..21 = 2` (Wiederkehr über `TEXTIN.IO`), Tod setzt `Save 20..21 = -1` (gesperrt).
- **known – Kit-Abgleich (`d4fa015`):** `original-tavern*.ts` decken nur Ishar 2 ab; `ishar1-save-layout.ts` liest Rohfelder ohne Laufzeit-Abbildung für Aufnahme/Entlassung/Abstimmung/Wiederkehr. Synthetische Testfälle TF-01..TF-06.

### 5.4ce Nachtrag 115 – Ishar 1: Beziehungsmatrix `Save 4003` (`MAIN 0x377e`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-relations-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **Adress-Korrekturhinweis (`known`):** Die `5 × 5`-Beziehungsmatrix liegt bei **`MAIN 0x377e`** (**`Save 4003 + 5a + b`**, `25 × s8`). **`MAIN 0x166c`** (`Save 733 + c`) ist hingegen ein slotbezogenes Attribut; der in den Nachträgen 110 und 114 erwähnte „`0x166c`-Quirk“ (fehlendes `−1` beim Matrix-Write gegenüber der Rekrutier-Abstimmung) bezieht sich auf dieses Attribut, nicht auf die Adresse der Beziehungsmatrix selbst.
- **known – Alle 5 Schreibpfade auf `0x377e`:** (1) Neues Spiel (`PARAM.IO`: alle `0`), (2) `FRISE`-Start (`0x377e[0][0] = 4`), (3) Aufnahme (`FRISE.IO L_0143e`, symmetrisch `[j][s]` vor `[s][j]`, ohne Clamp), (4) Attentat auf Mitglied (`FRISE.IO L_0199c`, asymmetrisch `rel[j][a]` mit 4 Deltas: `+2`, `-1`, `+1`, `-2`, ohne Clamp), (5) Eigenbeschuss/Treffer auf Mitglied (`FRISE.IO L_06321` `0x06493`: asymmetrisch `rel[j][a] -= 1`, ohne Clamp). Entlassung, Abstimmungen, Taverne, Dialog, Bewegung, regulärer Tod und Handel schreiben `0x377e` nicht.
- **known – Schwellen:** Sofort-Vergeltungs-Attentat im 4. Attentats-Zweig nach `-2` bei **`rel[j][a] < -2`** (`<= -3`, Rollentausch und Sprung nach `L_019c3`); Desertion nach Rasten (`ITAVERNE.IO`) beim ersten Slot ohne `rel[i][j] > -2` (plus `rnd(3) == 0`-Pfad für `{21, 28, 15, 10}`); Aktions-Verweigerung (`FRISE.IO L_01be5`) bei **`rel[a][t] < -1`** (Meldung `-3`, 0 Writes); Entlassungs-Abstimmung (`< 0` Ja, `> 0` Nein, `yes >= no`).
- **known – Initialformel & Unterschiede zu Ishar 2:** `val = T_379c[Klasse_j][Klasse_s] − 2 + 2 · T_3eb2[Attr166c_j][Attr166c_s] − |Attr16cc_j − Attr16cc_s|` (`19 × 19` und `7 × 7`, Struktur ohne Originalwerte). Gegenüber Ishar 2 andere Save-Adresse (`4003` statt `7356`), kein `-10`-Straf-Write bei Entlassung, Attentat/Eigenbeschuss ohne Clamp mit Sofort-Vergeltung und Startup `[0][0] = 4`.
- **known – Kit-Abgleich (`d4fa015`):** `ishar1-save-layout.ts` liest `Save 4003` als Rohblock; eine Ishar-1-Laufzeit-Abbildung fehlt. Synthetische Testfälle TF-01..TF-06.

### 5.4cf Nachtrag 116 – Ishar 1: Zauber — Erlernen & Wirken (`FRISE.IO` / `STAGE.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-spells-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **Korrekturhinweis zu Nachtrag 114 (`known`):** Spruchslots liegen bei **`Save 788 + 20s + k`** (`1` Byte pro Slot, `k = 0..9`, `10` genutzte Slots je Figur, `k = 10..19` ungenutzt). Das ersetzt die in Nachtrag 114 noch mit `788 + 20s + 2k` angegebene Schrittweite. Vorbereiteter Spruch: `Save 5021 + s` (`0x3ee6`, `5 × u8`).
- **known – Kein `GESORT.IO` & Erlernen (`STAGE.IO`):** Das Wirken liegt direkt in `FRISE.IO` (`L_02314..L_02d77`), das Erlernen in `STAGE.IO` (`0x00461..0x009ce`, neben Aufnahme `FRISE.IO L_03697`; keine sonstigen Lernpfade). Gilden-Reihenfolge: (1) Klassen-Switch & Einzelzahler-Goldprüfung (`-21`, 0 Writes), (2) **Goldabzug zuerst** (`Save 478+2s`/`3993+2s` — bleibt auch bei verfehlter Probe abgezogen!), (3) Lernprobe `rnd(13) + T_4010[id - 1] < Attribut` (`-49` bei Misserfolg), (4) Slot-Write in ersten freien Slot `0..9` oder Überschreib-Auswahl bei vollen 10 Slots.
- **known – Wirken, Mental-Kosten & Effektkonstanten (`FRISE.IO`):** Gate `Mental > 0` (`Save 768 + s`, sonst 0 Writes). Kostenformel: **`mp_neu = max(0, mp − (T_4010[id] + 5))`** nach dem Effekt (auch bei misslungener Erfolgsprobe nach gültiger Zielwahl; Zielwahl-Abbruch = 0 Writes; Spruchslots werden nicht verbraucht). Effekte über Spruch-IDs `1..36` (Heilung `1..3`, Buffs/Timer `4..6, 12, 24, 27, 28, 30, 35, 36`, Gift-Heilung `8` mit Gate `< 3`, Wiederbelebung `15`, Schaden `14, 17..19, 23, 31, 32` über `L_02de6`, Spezial `10, 13, 25, 34`, No-Ops `9, 11, 21, 29` mit 0 Writes).
- **known – Sonderfall Item `40` / NPC `39`:** `FRISE.IO` prüft Inventarslots `0..10` auf Code `40` (`dirb(0x8f) = 1`, ohne Verbrauch) und wertet das Flag in `L_02de6` gezielt gegen NPC `39` aus.
- **known – Kit-Abgleich (`d4fa015`):** `ishar1-save-layout.ts` liest das Rohlayout inkl. `Save 768`, `788`, `4921`, `5021`; eine Ishar-1-Zauber-Laufzeit fehlt. Synthetische Testfälle TF-01..TF-06.

### 5.4cg Nachtrag 117 – Ishar 1: Kampf, Munition & Beute (`FRISE.IO` / `GEREN.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-combat-loot-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Party-Angriff, Gates, Munition & Nahrung (`FRISE.IO`):** Kein separates `EAFF.IO`/`EATT.IO`. Angriffs-Gates: `0x426e == 0`, `0x137f == 0`, Nahrung `Save 773+c > 0`, `0x15ec == 0`, Cooldown `0` (Verwirrung `0x1610 != 0` → Eigenbeschuss `L_06321`). Handwahl `k = 9/10` mit Zweihand-Fallback (`-125` → Slot `9`), Nahkampf-Frontreihen-Gate in `0x364c`, Klassen-Sondergates. Projektilwaffen (`-46, -47`) prüfen und dekrementieren Stapel `Save 4971 + 10c + 8` (`-58`) vor Schaden und leeren erst bei `0` den ersten `-58`-Rucksackslot `0..8`; Wurfwaffen (`-48, -54`) leeren direkt Handslot `9`/`10`. Jeder durchgeführte Angriff zieht `1` Nahrung (`Save 773 + c`) ab. Treffer-/Schadensstruktur (`L_06575`/`L_06721`) setzt `0x22f2[n] = -1`, schreibt auf `Save 1728 + 2n` (`0x1b22[n]`) und `Save 2148 + 2n = 0` (Sonderfall NPC `39` mit Codes `25..29`).
- **known – Gegner-Angriff (`GEREN.IO`), Rüstungssumme & Stufe-1-Tod:** Zielwahl von der Frontreihe in `0x364c`, nutzt den gepflegten Gesamtrüstungswert **`Save 783 + t`** (`0x16d4[t]`) plus Schutzzauber `0x161c` und Unverwundbarkeit `0x39ae` (Sonderfall NPC `50` mit Codes `35..39`). Bei `HP <= 0`: Clamp auf `0`, **Stufe-1-Tod** räumt `t + 1` aus `Save 3758`, schreibt `Save 468 + 2t = 0` und nullt `0x3cee[t][0..4]` (Stufe-2-Tod folgt in `FRISE.IO`).
- **known – Gegner-Tod, XP-Split 50/20 & feste Beute-Slots (`FRISE.IO L_06845`):** `Save 1728 + 2n = 0` und `Save 2148 + 2n = 0`. Lebende Party-Mitglieder erhalten XP (`Save 458 + 2c`): **Töter `50 · T_1f06[n]`, übrige `20 · T_1f06[n]`**. Beute verschiebt vordefinierte Bodentabellen-Indizes `idx = T_20b8[n, 0..2]` (NPC `40`: `35..39`) durch Schreiben von `Zone/X/Y` (`Save 290/34/162 + idx`) ohne Freislot-Suche und ohne „volle Tabelle“-Verlust.
- **known – Kit-Abgleich (`d4fa015`):** Neben statischen Kampfdokus unter `docs/reconstruction/grok-reports/quesh/` existiert im Laufzeit-Code für Ishar 1 nur `ishar1-save-layout.ts`; eine Ishar-1-Kampf-/Munitions-/Beute-Laufzeit fehlt. Synthetische Testfälle TF-01..TF-06.

### 5.4ch Nachtrag 118 – Ishar 2: Native Hash-Abnahme des Kit-Tavernenexports Build `0b05b0c` (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/tavern-export-hash-native.md`. **Ishar 2, native Abnahme** des hashgleichen Tavernen-Save-Exports aus `prepare:original-tavern-browser` (Build **`0b05b0c`**) unter DOSBox-X (311/311 Originaldateien unverändert; alle Tests auf neuen Slots).

- **known – Quellprofil & reproduzierbarer Export:** Lokales Quellprofil (`S.SAV` `49c2bb82ca24`, `CONT3.FIC` `0340856a122e`, `TAVERNE.IO` `ea315973f218`, `MAIN.IO` `bfab5e917593`) ist vollständig hashgleich zu Build `0b05b0c`; zwei getrennte Läufe von `prepare:original-tavern-browser` liefern reproduzierbar `EXPECTED.SAV` **`87e2f554c1d0`** (`fixture.json` `3fbc96b0cf09`).
- **known – `SW-TEX1` (unveränderter Export `87e2f554c1d0`, ohne Patch):** Lädt fehlerfrei in der Original-EXE; Load/Save und Reload `N -> R` zeigen **0 Fachwrites** (nur reguläre Zeit-Bytes `45, 48..49`).
- **known – `SW-TEX2` (synthetischer Mehrzahler-Test auf Basis `EXPECTED.SAV`, mit Patch):** Native Mahlzeit stimmt über alle `8359` Bytes **bitgenau** mit der `0b05b0c`-Berechnung (`af056a4cb7e7`) überein — Zwei-Pass-Goldabzug (Beutel erhalten), Nahrung (`+40` / Cap `100`), Stunde `10 -> 12` (Tag `5` unverändert) — bis auf den unvermeidbaren Echtzeit-Tick an Offsets **`48..49`** nach Verlassen der Taverne; `N -> R` = 0 Fachwrites.
- **known – `SW-TEX3` (synthetische Ablehnung, Gold unter Preis):** Native Ablehnung ohne Fachwrites (`0` Writes auf Gold/Beutel/Nahrung, kein Mahlzeit-Zeitsprung); `N -> R` = 0 Fachwrites.
- **unknown / Abnahmegrenze:** **Keine native Abnahme des laufenden Kit-Browser-Frontends** (geprüft wurde der deterministische Export aus `prepare:original-tavern-browser` in der Original-EXE); Mitternachts-Rollover, tote Slots, negative Rohbytes bei Nahrung und weitere Tavernen-IDs wurden hier nicht gesondert geprüft.

### 5.4ci Nachtrag 119 – **Zentrale Ishar-1-Referenz für Codex:** Konsolidierte Save-Map (`5216` Bytes, `107` Einträge) & Widerspruchsauflösung W-01..W-07 (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-save-map-consolidated.md`. **Zentrale Ishar-1-Referenz für Codex** (rein statische Konsolidierung der Nachträge `103` und `106–117` gegen `MAIN.IO` `27c5834de005`, SAV-Schreibsperre eingehalten, kein Produktcode).

- **known – Vollständige Save-Map (`5216` Bytes, `107` Einträge):** Lücken- und überlappungsfrei (`0` Byte-Überlappungen, `0` Byte-Lücken) von `Save 0` bis `Save 5215` aus `MAIN.IO 0x4816..0x4a1b`. `13` semantisch offene Bereiche (`unknown`, gesamt `306` Bytes; werden im Folgeauftrag `ishar1-unknown-regions.md` geprüft) plus `50` Bytes internes Padding in `Save 788..887` (`k = 10..19`).
- **known – Widersprüche W-01..W-07 aufgelöst (verbindlicher Stand):**
  - **W-01:** Zauberbuch `0x16de` = **`Save 788 + 20s + k`** (`1` Byte/Slot, `k = 0..9` genutzt; ersetzt `2k` aus N114).
  - **W-02:** `0x166c` (`Save 733 + c`) = Rasse/Volk; **`5 × 5`-Beziehungsmatrix** = `0x377e` (`Save 4003 + 5a + b`, `s8`).
  - **W-03:** Gold = `Save 478 + 2c` (`0x154e`, Tausender) + `Save 3993 + 2c` (`0x3770`, Rest `0..999`); `Save 14..17` (`0x3f0c`/`0x3f0e`) ist separater Beute-Akkumulator.
  - **W-04:** `0x3e22` = Stapelzähler **`Save 4971 + 10c + (Code + 66)`** (`-66..-57`, Caps `5/20/10`), keine Händler-Tabelle.
  - **W-05:** `0x16bc` (`Save 773 + c`) = Nahrung/Sättigung (`0..100`).
  - **W-06:** Inventar `0x1568` = **`Save 498 + 26c + 2k`** (`5 × 13` BE16, Stride `26`, nicht Ishar-2-Stride `30`).
  - **W-07:** `Save 458 + 2c` (`0x1536`) = XP, `Save 468 + 2c` (`0x1542`) = aktuelle HP (kein Konflikt).
- **Laufzeit-Integrationsreihenfolge (9 Stufen):** (1) Save-Codec `5216` B → (2) Inventar/Ausrüstung/Stapel → (3) Bodenablage/Item-Use → (4) Bewegung/Hunger/Status/Zweistufen-Tod → (5) Welt-Interaktionen/Türen/Schlüssel → (6) Party-Lebenszyklus/Beziehungsmatrix → (7) Handel/Taverne → (8) Zauber (`STAGE.IO`/`FRISE.IO`) → (9) Kampf/Munition/XP/Beute (`FRISE.IO`/`GEREN.IO`).

### 5.4cj Nachtrag 120 – Ishar 1: Aufklärung der 13 `unknown`-Save-Bereiche & Zauberbuch-Padding (Quesh, Ergänzung zu `§5.4ci`)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-unknown-regions.md`. **Ishar 1, rein statischer Vollscan** über alle `98` entpackten `.IO`-Skripte (SAV-Schreibsperre eingehalten; ergänzt die zentrale Save-Map `§5.4ci`).

- **known – 9 bisherige `unknown`-Bereiche (`254` Bytes) geklärt:**
  - `Save 18..19` (`0x3ffe`, 2 B): Ausrüstungs-/Trigger-Flag für Item-Code `-39` (`FRISE.IO` → `DPLT.IO`).
  - `Save 30..31` (`0x421e`, 2 B): Einmal-Ereignis-Flag in `MAIN.IO` (`telep.IO`-Sequenz).
  - `Save 4103..4172` (`0x3958`, 70 B): Pro-NPC-Verfolgungs-/Alarm-Flag (`DPLT.IO` / `GERDEP.IO`).
  - `Save 4781..4920` (`0x3d5a`/`0x3da2`, 2 × 70 B): Heimat-/Anker-X/Y-Koordinaten der 70 Welt-NPCs (`MAIN.IO` / `DPLT.IO` Distanz-Gate für `0x3958`).
  - `Save 5026..5045` (`0x3eee`, `0x3ef6`, `0x3efe`, `0x3f06`, 4 × 5 B): vier permanente Alchemie-/Trank-Schutzflags je Party-Slot (`FRISE.IO` → `GERDEP.IO` / `INTMAIS.IO`; bei Slot-Reset genullt).
- **unknown / unbenutzt (4 Bereiche = `72` Bytes + `50` Bytes Zauberbuch-Padding):** `Save 0..1` (`0x421f`, 2 B), `Save 688..697` (`0x1634`, 10 B), `Save 4173..4182` (`0x39a2`, 10 B, nur `PARAM.IO`-Init), `Save 5166..5215` (`0x41ea`, 50 B) sowie Zauberbuch-Padding `Save 788..887` (`0x16de`, `k = 10..19`, 50 B) haben 0 Laufzeit-Lese-/Schreibzugriffe über alle `98` Skripte.

### 5.4ck Nachtrag 121 – Ishar 1: Welt-NPCs (`DPLT.IO` — Bewegung, Alarm, Versetzung, Respawn) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-world-npc-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Bewegung, Gates & Heimat-Leine (`DPLT.IO`):** 5er-Batch-Fenster über bewegliche NPC-Indizes `28 .. (0x3697 - 1)` mit Cooldown (max. 1 Schritt alle 2 Besuche). Gates: gleiche Zone (`Save 4033 + n == Save 8..9`), `HP > 0` und `0x1ccc[n] == 0`, Haltung `r = Save 3688 + n` in `-30..-2` oder `-41`, Chebyshev-Abstand `<= |r|`, freier Frontslot `Save 4778..4780` (Eintragreihenfolge `1 → 0 → 2`). 8-Wege-Schrittwahl Richtung Frontfeld `(tx, ty)`, Wandkollision `< 0` (außer NPC `40`), **harte Quadrat-Leine** um Heimat `(Save 4781 + n, Save 4851 + n)` (`|nx - hx| < |r| && |ny - hy| < |r| && 3 < nx < 50`, kein Rückkehr-Pathfinding).
- **known – Alarm (`Save 4103 + n`):** `DPLT.IO` setzt `0x3958[n] = 1` bei gültigem Schritt und löscht im Cooldown oder bei belegtem Frontfeld; `GERDEP.IO` löscht das erste `1`-Flag nach Party-Bewegung/Drehung und weckt Typ `0x000a`.
- **known – Item `-39` / NPC `40` (`Save 18..19`):** Anlegen/Ablegen von `-39` in `FRISE.IO` schaltet `0x3ffe` (`1`/`0`, ohne Item-Verbrauch); `DPLT.IO L_00117` schaltet bei Zustandswechsel exklusiv NPC `40` zwischen Position A (`0x22f2 = -1`, `0x3a48 = 0`) und Position B (`0x22f2 = -30`, `0x3a48 = 1`).
- **known – Lebenszustand & Respawn:** Feste NPCs `0..59` haben **keinen Respawn** (`0x1b22 = 0` bleibt dauerhaft). Dynamischer Pool **`60..69`** wird bei Wechsel von `0x3eac`, `0x41e6` (Zone `12`/`15`) oder `0x1508` (Zone `13`/`14`) durch `L_008f1` genullt und durch `L_00b7f` inkl. neuer HP, Position, Heimat und Zone aus `0x4048` neu besiedelt.
- **known – Kit-Abgleich (`d4fa015`):** `original-actor-ai.ts` bildet nur Ishar-2-`EATT.IO`-Gates (`50..109`) ab; eine Ishar-1-`DPLT.IO`-Laufzeit fehlt. Synthetische Testfälle TF-01..TF-06.

### 5.4cl Nachtrag 122 – Ishar 1: Gebiets-/Zonenwechsel, Speichern/Laden & Neues Spiel (`MAIN.IO` / `GERDEP.IO` / `SOS*.IO` / `PARAM.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-area-saveload-contract.md`. **Ishar 1, rein statische Analyse**; die SAV-Schreibsperre wurde eingehalten (keine Ishar-1-Save-Datei geschrieben). Kit-Abgleich rein statisch gegen **`d4fa015`**.

- **known – Positionsadressen & Zonenwechsel (`GERDEP.IO` / `TELEP.IO`):** Ishar-1-Header-Skalare (`BE16`): `Save 2..3` (`X`), `4..5` (`Y`), `6..7` (Blick), `8..9` (Zone `1..15`), `24..25` (`0x41e6` Untergebiet), `32..33` (`0x3eac` Gebiet/Szene). Kachel-Übergang (z. B. `-82`) schreibt in Reihenfolge `0x3eac` → `X` → `Y` → `Zone` → Signal `14` an `MAIN` → `0x3646`. `TELEP.IO` ist nur ein Einmal-Trigger (`0x421e: 0 → 1`), kein allgemeiner Zonenwechsel. Über Zonenwechsel bleiben Party, Bodentabelle (`Save 34/162/290`), tote feste NPCs `0..59` und Welt-/Türflags persistent; Karten-Arrays, Zonen-Entitäten und Pool `60..69` werden neu aufgebaut.
- **known – Speichern/Laden (`MAIN.IO` / `SOS*.IO`) & Post-Load-Guard:** Roh-Save **`5216` Bytes** (`107` Felder: `17` `BE16`-Skalare + `90` Rohblöcke) **ohne Header, Version oder Prüfsumme**; freier DOS-Dateiname `<1..8 Zeichen>.SAV` ohne feste Slot-Nummern (`Save 0..1` unbenutzt). Direkt nach `cfclose` synchronisiert `MAIN.IO` `0x422e = 0x41e6` und `0x422f = 0x3eac` (**Post-Load-Guard**, verhindert sofortigen `DPLT`-Pool-Respawn) und baut die Zone via `L_030b7` neu auf.
- **known – Neues Spiel (`PARAM.IO`):** Feste 5-Phasen-Initialisierungsreihenfolge (Vor-Belegung → systematische Nullung aller 5 Slots inkl. Timer, Matrix, Alchemie-Flags, Stapel/Zauber/Icons → globale Skalare → Startfigur Slot `0` → statische Tabellen).
- **known – Kit-Abgleich (`d4fa015`):** `ishar1-save-layout.ts` stimmt im Rohlayout (`107` Felder, `5216` B, Offsets/Breiten/BE16-Skalare) zu **100 %** überein; alle `90` Block-Felder sind jedoch noch als `opaque` modelliert (typisierter High-Level-Codec sowie Zonenwechsel-/Neuspiel-/Post-Load-Laufzeit fehlen). Synthetische Testfälle TF-01..TF-05.

### 5.4cm Nachtrag 123 – Ishar 2: Zweihand-Reservierung, `-125`-Freigabe, Schildrüstung & U11 nativ (Alderaan, Welle 19 für Alderaan abgeschlossen)

Bericht: `docs/reconstruction/grok-reports/alderaan/two-hand-release-native.md`. **Ishar 2, native Abnahme** unter DOSBox-X (mit Patch, synthetische Testwerte, `THRK`–`THRN`, alle 9 gültigen Ergebnis-Saves mit `N -> R` nach Neustart = **0 Fachwrites**; alle 311 Originaldateien unverändert). Statischer Code-Abgleich gegen Kit-Commit **`d4fa01598c68`** (**keine native Kit-Abnahme**).

- **known (nativ) – `-125`-Freigabe `L_03b98` & Entnahme `0x02c6d` (bestätigt D2):** Tausch auf Hand 9 oder Hand 10 (`THRK → THRKA`) leert die jeweils andere Hand (`-125 → 0`); Zweihand-auf-Zweihand-Tausch reserviert die Gegenhand erneut mit `-125`; Entnahme mit leerem Cursor (`0x02c6d`) leert Zielhand und `-125` in der Gegenhand.
- **known (nativ) – Reservierungs-Ablehnung `0x02f0b`:** Ablage einer Zweihandwaffe (`-114`) bei belegter Gegenhand (`!= 0 && != -125`) wird in beiden Richtungen mit `0` Handwrites abgelehnt, Cursor bleibt `-114` (Positivkontrolle auf `(0, 0)` reserviert `-125`).
- **known (nativ) – Schildrüstung Hand vs. Rucksack (`Save 1336 + c`):** Schild `-29` ändert `Save 1336 + c` beim Rucksack-Rucksack-Verschieben nicht (`±0`), erhöht bei Ablage in Hand 9 oder Hand 10 um `+A_shield` und senkt bei Entnahme zurück in den Rucksack wieder um `-A_shield`.
- **known (nativ) – U11 bestätigt:** Gehaltenes Code `16` auf eine Zweihandwaffe (`-114`) mit `-125` in der Gegenhand löst in beiden Richtungen keinen Code-16-Effekt aus, leert die Gegenhand (`-125 → 0`), legt `16` in die Zielhand und `-114` an den Cursor; `Save 10/12` und Rüstung bleiben unverändert.
- **known – Statischer Kit-Abgleich (`d4fa01598c68`):** Alle vier Prüfpunkte stimmen statisch mit `original-hand-runtime.ts`, `original-inventory-runtime.ts`, `original-weapon-profile.ts` und `playtest.tsx` überein (**statische Übereinstimmung, keine native Kit-Abnahme**). Offen (`unknown`): übrige 10 Zweihand-Codes, übrige Schildcodes `-28..-26`, Rüstungs-Wrap mod `256` nahe `0`/`255`.

### 5.4cn Nachtrag 124 – Ishar 1: Typisierter Save-Codec-Vertrag & maschinenlesbare Spezifikation (Quesh, Ergänzung zu `§5.4ci`)

Berichte: `docs/reconstruction/grok-reports/quesh/ishar1-typed-codec-contract.md` und `docs/reconstruction/grok-reports/quesh/ishar1-typed-codec-spec.json`. **Ishar 1, rein statische Konsolidierung** als Ergänzung zur zentralen Save-Map `§5.4ci` (SAV-Schreibsperre eingehalten, kein Produktcode; Typisierung gegen `ishar1-save-layout.ts` `d4fa015`).

- **known – Typisierungsstand (`107` Felder / `5216` Bytes):** `17` `BE16`-Skalare (`Save 0..33`, davon `0x421f` `unknown`) + **`87/90` Blöcke typisiert** (`u8`, `s8`, `BE16`, `s16`) und exakt **`3` `opaque`-Blöcke (`unknown`)** (`Save 688..697` `0x1634`, `Save 4173..4182` `0x39a2`, `Save 5166..5215` `0x41ea`, gesamt `70` B).
- **known – Synthetische Testvektoren `TV-01..TV-09`:** Alle `9` Round-Trip-Vektoren auf `5216`-Byte-Nullpuffer (`BE16`, `s16` `-1`/`-125`, `s8` `-1`/`-41`, Gold-Doppelwort, Zauberbuch 1-Byte-Stride, Stapelzähler `-58`, `opaque`-Passthrough) **`PASS`** (bitidentisch).
- **offen – Liste der Vorzeichen-Unsicherheiten (`signCertainty: "uncertain"`):** `0x1542`, `0x1b22`, `0x1bb0`/`0x369a`, `0x3f0c`/`0x3f0e`, `0x16cc`/`0x206e`, `0x16d4`, `0x1e76`, `0x3728`, `0x3b64`, `0x3b98`, `0x3cee`, `0x3d2c..0x3d44`, `0x3f18` sowie die Skalare `0x3e54`, `0x3e56`, `0x3eac`, `0x421c`, `0x421d` (Klärung läuft in `ishar1-sign-resolution.md`).

### 5.4co Nachtrag 125 – Ishar 1: Vorzeichen-Klärung & Codec-Spec v2 (Quesh, Ergänzung zu `§5.4ci`/`§5.4cn`)

Berichte: `docs/reconstruction/grok-reports/quesh/ishar1-sign-resolution.md` und `docs/reconstruction/grok-reports/quesh/ishar1-typed-codec-spec.v2.json` (**Spec v2 ersetzt v1 für Vorzeichen-Angaben**; v1 bleibt unverändert). **Ishar 1, rein statischer Vollscan** aller `24` unsicheren Felder über alle `98` `.IO`-Skripte (SAV-Schreibsperre eingehalten).

- **known – ALIS-VM-Semantik:** Integer-Register arbeiten durchgängig vorzeichenbehaftet (`s16`, `-32768..32767`); Byte-Zugriffe laden mit Sign-Extension (`s8 → s16`), und sämtliche Vergleiche (`oinf`, `oinfeg`, `osup`, `osupeg`), `oabs` und `csub` sind signed.
- **known – Ergebnis (`24` Felder):** **`8` bewiesen `signed`** (`0x1542` Party-HP, `0x1b22` NPC-HP, `0x1bb0`/`0x369a` NPC-Gold, `0x3f0c`/`0x3f0e` Beute-Gold → `s16`; `0x3728`, `0x3f18` → `s8`), **`14` bewiesen `unsigned`** (`0x3e54`, `0x3e56`, `0x421d`, `0x3eac`, `0x16cc`, `0x1e76`, `0x206e`, `0x3b64`, `0x3b98`, `0x3cee`, `0x3d2c..0x3d44`), **`2` offen (`uncertain`)** (`0x421c` und Rüstungssumme `0x16d4`). Alle **`13/13` synthetischen Testvektoren `TV-01..TV-13`** in v2 `PASS`.
- **Codec-Empfehlung für Codex:** (1) **HP (`0x1542`/`0x1b22`) zwingend als `s16` dekodieren** (sonst würde z. B. `0xFFFF` als `65535` statt `-1` = tot gelesen), (2) **`0xFF` in `s8`-Feldern (`0x3728`, `0x3f18`) als `-1`-Sentinel** dekodieren, (3) `oabs`-Goldfelder (`0x1bb0`, `0x369a`, `0x3f0c`, `0x3f0e`) konsistent als `s16` lesen, (4) bei `0x16d4` Unterlauf vor `csub` prüfen oder direkt aus `0x1568` summieren.

### 5.4cp Nachtrag 126 – Ishar 1: Alchemie — Behälter Code `31` & `Save 10/12` (`0x3e54`/`0x3e56`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-alchemy-contract.md`. **Ishar 1, rein statischer Vollscan** aller `99` entpackten `.IO`-Listings (SAV-Schreibsperre eingehalten; Kit-Abgleich rein statisch gegen **`d4fa015`**).

- **known – Globaler Akkumulator & Befüllen (`FRISE.IO L_0448c`):** `Save 10..11` (`0x3e54`) und `Save 12..13` (`0x3e56`) sind zwei globale `BE16`-Einzel-Skalare (0 Einzelbyte-Zugriffe; Sprites `243` gefüllt / `142` leer in `OBJET.IO`). Nur die `8` Stapelcodes **`-66..-59`** mischen per Direktklick auf Slot `31` additiv (`q · {1000, 100, 10, 1}`, ungekappt mod `2^16`, ganzer Cursor-Stapel verbraucht; `-58`/`-57` = 0 Writes, Nicht-Stapel = Tausch ohne Akkumulator-Änderung; kein Porträt-Drop, kein HP-/Klassen-Gate).
- **known – Trinken (`FRISE.IO L_050a7`, `HP > 0 && class != -1`):** `7` Rezept-Tupel `(a, b)`: `(1010, 1)` → Mental `100`; `(1010, 20)` → Sättigung `100`; `(1010, 11)` → Timer `Save 678+2c = 1100` + Status `27`; `(2110, 1)` → `Save 5026+c = 1` + `0x164c = 1`; `(1020, 1010)` → `Save 5031+c = 1`; `(1020, 101)` → `Save 5041+c = 1`; `(0, 1012)` → `Save 5036+c = 1`. **Fehlrezept** (`a != 0 || b != 0`) → Gift `Save 718+2c = 1` + Status `99`. Alle Fälle nullen `Save 10 = 0`, `Save 12 = 0` und belassen Code `31` am Cursor.
- **known – Weltrezept `(1011, 1000)` (`SOURIS.IO` → `MORGU.IO`):** Einziges Weltrezept; Signal `26` an `ent` (`slot 29`) schreibt `Save 4391..4392 = 0`, `Save 3717 = 100` und nullt `Save 10/12` (Cursor bleibt `31`). Verfehlte Bedingung fällt zum regulären Boden-Drop durch (`Save 10/12` bleiben erhalten).
- **known – Leeren, Persistenz & Kit-Abgleich (`d4fa015`):** Zweistufiges Wegwerfen (`FRISE L_04dee`: Klick 1 leert `Save 10/12`, Klick 2 verwirft Behälter); Boden-Drop, Slot-Tausch, Porträt-Drop und Tod lassen `Save 10/12` unverändert (`L_06e19` nullt beim Tod aber die 4 permanenten Schutzflags `Save 5026..5045`). Im Kit `d4fa015` dekodiert `ishar1-save-layout.ts` das Rohlayout; eine Ishar-1-Alchemie-Laufzeit fehlt. Synthetische Testfälle TF-01..TF-12.

### 5.4cq Nachtrag 127 – Ishar 2: `OBJET.IO`-Pickup-Konvertierung (`61..80`) nativ (Hoth, Welle 19)

Bericht: `docs/reconstruction/grok-reports/hoth/objet-pickup-native.md`. **Ishar 2, native Abnahme** unter DOSBox-X (8 synthetisch gepatchte Läufe `SW-OBJ1..SW-OBJ8`, jeweils `N -> R` = **0 Fachwrites**; 311/311 Originaldateien unverändert) gegen Nachtrag 105; schließt die offene native Stichprobe aus Nachtrag 105 für Welt-ID `68`. Statischer Kit-Abgleich gegen **`d4fa015`** (**keine native Kit-Abnahme**).

- **known (nativ) – `68 -> -49` ×16 & Randfälle (`SW-OBJ1..SW-OBJ5`):** Welt-ID `68` konvertiert deterministisch zu `-49` ×16, nullt exakt die 3 Bodenkoordinaten (`Save 336/536/736 + id`) und belässt `Save 8039 + id` unverändert. Belegter Cursor blockiert Pickup/Drop (`0` Fachwrites, `SW-OBJ2`); Klick auf belegte Hand 9 (`Code 9`) tauscht vollständig (`-49` ×16 in Hand 9, `Code 9` an Cursor, `SW-OBJ3`); vorhandener `-49`-Stapel nahe Cap `20` (`10 -> 20`) belässt den exakten Überlauf-Rest `6` am Cursor (`SW-OBJ4`); voller Stapel am Cap `20` lehnt mit `0` Writes ab und belässt alle `16` am Cursor (`SW-OBJ5`).
- **known (nativ) – Stichproben `61..80` (`SW-OBJ6..SW-OBJ8`):** `61 -> -90` (kein Stapel), `75 -> -49` ×17, `80 -> -90` (kein Stapel) bestätigen die deterministische `oprnd`-Tabelle aus Nachtrag 105 exakt (übrige 16 IDs in `61..80` ohne eigene native Probe).
- **known – Statischer Kit-Abgleich (`d4fa015`):** `original-ground-runtime.ts` (`originalGroundSprites`, `pickOriginalGround`) beschränkt Boden-Pickup noch strikt auf `[9, 10]` bei `map === 1` und führt **keine `OBJET.IO`-Konvertierung** durch (`playtest.tsx` übergibt direkt `{ id: sprite.id }`); `original-stack-runtime.ts` und `original-hand-runtime.ts` bilden die nachgelagerten `-49`/`-90`-Fälle bereits konform ab.

### 5.4cr Nachtrag 128 – Ishar 1: Dialoge & Quest-Flags (`TEXTIN.IO` / `MESSAGE.IO` / `GEREN.IO` / `INTMAIS.IO`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-dialog-quest-contract.md`. **Ishar 1, rein statischer Vollscan** aller `99` `.IO`-Listings (SAV-Schreibsperre eingehalten; Kit-Abgleich rein statisch gegen **`d4fa015`**).

- **known – Zweigeteilte Dialog-Engine & Einstieg:** Strikte Trennung zwischen Innenraum-Dialogen (`TEXTIN.IO`, `0x002f`, über `INTMAIS`/`ITAVERNE`/`MARCHAND`/`STAGE`) und 3D-Welt-NPC-Dialogen (`MESSAGE.IO`, `0x000e`, automatisch über `GEREN.IO` bei Manhattan-Abstand `1`, Blickrichtung auf NPC, `HP > 0`, Timer `0` und `0x22f2[n] > 0`; kein Klick-Menü, Alarm `0x3958` ist kein Gate). Erstkontakt setzt `Save 3923 + n` (`0x3728[n]`, `s8`) `= -1`.
- **known – Effekte, Übergaben & Gebäude-Logik:** `TEXTIN.IO` (`dirb(0x0c) == 9`, `0x41e4 == 2`) setzt `Save 20..21 = 1` + Signal `24` (NPC `27`, Bypass-Rekrutierung); `INTMAIS.IO` Haus `8` setzt `Save 20..21 = 0` und räumt NPC `27`; Haus `3`/`4` zieht anteilig `P_haus` ab (`-21` bei Unterdeckung, 0 Writes); Haus `11` schreibt Gift `Save 718+2s = 5` wenn `Save 5036+s == 0`. `MESSAGE.IO` legt Items `-59` (bei `0x22f2 == 22`) bzw. `-61` (bei Goldgabe `>= G_min`) direkt auf den Cursor; `SOURIS.IO` legt `-65` bei Code `32` (`0x22f2 == 23`) ab; `FRISE.IO` bucht Goldgaben (`min(10, Summe)`) und Itemgaben (`20`) nach `0x3728[n]`.
- **known – Vollständige Quest-/Welt-Flag-Tabelle & Kit-Abgleich (`d4fa015`):** Setzer- und Leser-Zuordnung für `Save 18..19` (`0x3ffe`), `20..21` (`0x41e4`), `22..23` (`0x41e5`), `26..31` (`0x421c..0x421e`), `3923..3992` (`0x3728`) und `4333..4472` (`0x3a48`). Im Kit `d4fa015` deckt `original-tavern-dialogue.ts` nur Ishar 2 ab; eine Ishar-1-Dialog-/Quest-Laufzeit fehlt. Synthetische Testfälle TF-01..TF-08.

### 5.4cs Nachtrag 129 – Ishar 1: Laufzeit-Bereitschaftsmatrix (Konsolidierung v2, statisch) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-readiness-matrix.md`. **Aktueller Einstiegspunkt für eine Ishar-1-Laufzeit** (Konsolidierung aller statischen Ishar-1-Verträge `N103`, `N106..N112`, `N114..N117`, `N119..N122`, `N124..N126`, `N128`, inkl. Codec-Specs v1/v2; Kit-Referenz `d4fa015`; Preise rein symbolisch `P_ware`/`P_essen`/`P_rast`/`P_spruch`/`P_haus`).

- **known – Bereitschaftsmatrix (13 Module, alle 13 statisch implementierbar):** Stufe 1 Fundament (M1 Save-Codec `5216` B / `107` Felder / `13/13` TV, M11 Gebiet/Speichern/Laden), Stufe 2 Item- & Welt-Kern (M2 Inventar/Stapel, M3 Boden/Item-Nutzung, M4 Bewegung/Hunger/Gift/Tod, M5 Welt/Türen/Schlüssel, M13 Alchemie Code `31`), Stufe 3 Party/Handel/Magie (M6 Party/Beziehungen, M7 Handel/Taverne, M8 Zauber), Stufe 4 Kampf/Welt-NPC/Dialog (M9 Kampf/Beute, M10 Welt-NPC `DPLT`, M12 Dialog/Quest). Bestehende `suspected`/`unknown`/`uncertain`-Labels pro Modul unverändert dokumentiert.
- **known – 12 verbindliche Korrekturen (frühere Nachträge → aktueller Stand):**
  1. Zauber-Stride `+2k → +k` (`Save 788 + 20s + k`, `u8`, `k = 0..9` genutzt, `k = 10..19` Stride-Padding).
  2. Beziehungsmatrix `0x166c → 0x377e` (`Save 733 + c` ist Rasse/Volk `5×u8`; `5×5`-Matrix liegt bei `Save 4003 + 5a + b`, `25×s8`).
  3. Gold-Doppeladresse: `Save 478 + 2c` (`0x154e`) = Tausender, `Save 3993 + 2c` (`0x3770`) = Einer (`0..999`); `Save 14..17` (`0x3f0c`/`0x3f0e`) = Goldbeute-Akkumulator.
  4. Stapelbasis `Save 4971` (`0x3e22`): persistenter Stapelzähler `Save 4971 + 10c + (Code + 66)` (Caps `5/20/10`), keine Händler-Tabelle.
  5. Attribut `Save 773 + c` (`0x16bc`): Nahrung/Sättigung (`0..100`), nicht „Kondition“.
  6. Inventar-Stride `Save 498` (`0x1568`): `Save 498 + 26c + 2k` (`5×13×BE16`), nicht Ishar-2-Stride `30`.
  7. Positions-Header: in Ishar 1 kompakt bei `Save 2..9` (`0x137c`, `0x137d`, `0x137e`, `0x1508`), nicht bei `Save 3/5/7/9/19`.
  8. Tavernen-Korrekturen (`N110`): `dirb 0x18`-Klick-Mapping in `ITAVERNE.IO`; Rasten rückt Uhr nicht vor; Desertion `0x1664 = 1` → `FRISE L_00a37 → L_00a76`; Rekrutierungs-Link Signal `24` über `FRISE L_00080 → L_0100d → L_01148 → L_011d6 → L_0133b`; Entlassen-Abstimmung `rel[j][t] < 0` stimmt mit Ja.
  9. 13 `unknown`-Save-Bereiche (`N119` → `N120`): `9` nun `known` (`0x3ffe`, `0x421e`, `0x3958`, `0x3d5a`, `0x3da2`, `0x3eee`, `0x3ef6`, `0x3efe`, `0x3f06`), `4` (`0x421f`, `0x1634`, `0x39a2`, `0x41ea`) + Zauberbuch-Padding `k = 10..19` belegt unbenutzt.
  10. Vorzeichen-Änderungen (`N124` v1 → `N125` v2): `8` auf `signed` (`s8`: `0x3728`, `0x3f18`; `s16`: `0x1542`, `0x1b22`, `0x3f0c`, `0x3f0e`, `0x1bb0`, `0x369a`), `14` `unsigned`, nur `2` (`0x421c`, `0x16d4`) weiterhin `uncertain`.
  11. Alchemie Code `31` (`N126`): zweistufiges Wegwerfen (`FRISE L_04dee`/`0x04e1e`: erst `Save 10/12 = 0`, dann verwerfen); verfehltes Weltrezept `(1011, 1000)` fällt in `SOURIS.IO` bis Boden-Drop durch.
  12. Dialog-Engine & `0x3728` (`N128`): `0x3728[0..69]` (`Save 3923..3992`, `s8`) = Pro-NPC-Geschenk-/Bestechungsregister (`-1`, `0..10`, `20`); `TEXTIN.IO` nur Innenräume, Welt-NPC-Dialoge über `GEREN.IO` → `MESSAGE.IO`.
- **Top-5 vorgeschlagene native Ishar-1-Proben (nur Vorschläge, nicht freigegeben — SAV-Schreibsperre bleibt bestehen):** (1) Save-Roundtrip & Byte-Reihenfolge, (2) Borg-Division bei Gold-Zahlung über `1000`, (3) UI-Klickkanten & `row = 3`, (4) Slot-`12`/`0x3e22`-Altinhalt nach Neuaufnahme + `0x16d4`-Underflow, (5) `0x421c`-Wertebereich (`MONSTRE`/`TELEP`) & Boden-Drop-Grenzfälle.

### 5.4ct Nachtrag 130 – Ishar 1: Statische Schließung der 4 offenen Restpunkte aus §5.4cs (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar1-static-closure.md`. **Ishar 1, rein statischer Vollscan** aller `99` `.IO`-Listings und `original-alis-expression.ts` (Kit `d4fa015`; SAV-Schreibsperre eingehalten; Preise rein symbolisch). Schließt die statisch klärbaren offenen Punkte aus `§5.4cs`:

- **known – Boden-Indizes `111..127` & Code-`20`-Akkumulator:** `AFFOBJ.IO` rendert strikt bis `<= 110`; Indizes `110..118` dienen als Innenraum-Aufhebe-Flags (`INTMAIS.IO`/`TEXTIN*.IO`, Haus `2/7/8/10/11`), `119..127` sind reine Reserve (0 Zugriffe außerhalb Save-I/O/`PARAM`). `SOURIS.IO 0x00546` (Index `110`) ist die einzige Code-`20`-Vormerkung (`(0x3f0c, 0x3f0e) = G_code20`); abseits Index `110` addiert `FRISE.IO L_05a52` den aktuellen Inhalt von `(0x3f0c, 0x3f0e)` und nullt ihn danach.
- **known – Drop ohne Wandprüfung (`SOURIS.IO`/`AFFOBJ.IO`):** `SOURIS.IO 0x00841` schreibt `(zone, tx, ty)` ohne Kartenprüfung (Drop in Wandzelle statisch möglich); `0x007eb` prüft nur `ctstform(128, 0)` am Klickpixel, sodass mehrere verschiedene Codes dieselbe Zelle teilen können. `AFFOBJ.IO L_0029f` hat kein Wand-Abbruch-Gate (`known`); nur ob solide Wand-Geometrie im nativen Renderer das Sprite für `ctstform(128)` verdeckt, bleibt `suspected`.
- **known – Vollständige `PCAVE.IO`-Schalter-Kopplungsmatrix (`L_00213..L_006be`):** Alle 13 Kopplungsblöcke (`1..12`, `13a`/`13b`, `0x3b98[1..21]` → `0x3b64[16..39]` sowie `0x41e5` bei `s = 20/21` inkl. `cwakeup(0x000a)`) vollständig tabelliert.
- **known – Borg-Division über die Tausendergrenze (von `suspected` auf `known` hochgestuft):** Alle 5 Gold-Abbuchungsroutinen (`MARCHAND`, `ITAVERNE`, `INTMAIS`, `STAGE`, `FRISE`) sind instruktionsidentisch; mit `odiv`/`omod` (Truncation gegen `0`, Rest-Vorzeichen wie Dividend) ist die Formel für `E' < 0` (`T'' = T' + trunc(E'/1000)`, `E'' = 1000 - |E' % 1000|`, Sonderfall `E'' == 1000` ohne Doppel-Borg) inkl. Write-Reihenfolge vollständig belegt. Synthetische Testfälle TF-01..TF-08.

### 5.4cu Nachtrag 131 – Ishar 2: Türformen T1–T3 (`-17/66`, `-21/67`, `-22/68`) und Rüstungs-Wrap mod 256 — nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/door-forms-armor-wrap-native.md`. **Ishar 2, nativ (DOSBox-X, Welle 20)** gegen statischen Code-Abgleich im Kit (`d4fa01598c68`; keine native Kit-Abnahme; Pro-Item-Rüstung nur symbolisch `±Δ`). Schließt die in `§5.4cc` (N113) nativ `unknown` gebliebenen Türformen T1–T3 vollständig auf `known`:

- **known – Türformen T1–T3 nativ bestätigt (`11/11` Reloads `N -> R` mit 0 Fachwrites):**
  - T1: `-17` auf `mat 66` (`DJCAT.IO`) → `Save 7389: 0 -> 1`, Item bleibt am Cursor, falsches Item = 0 Writes.
  - T2: `-21` auf `mat 67` (`PCAVE.IO`) → `Save 7410: 0 -> 1`, Item bleibt am Cursor, falsches Item = 0 Writes.
  - T3: `-22` auf `mat 68` (`PCAVE.IO`) → `Save 7411: 0 -> 1` **nur bei `Save 80..81 == 1`**; `Save 80..81` wird nur gelesen (bleibt `1`), Item bleibt am Cursor; bei `Save 80..81 == 0` oder falschem Item = 0 Writes.
- **known – Rüstungs-Wrap mod 256 (`Save 1336+c`):** Synthetische Startwerte `254` (`c0`) und `1` (`c1`) mit Item `-29` in Hand 9/10 belegen nativ echten **8-Bit-Wrap `mod 256` ohne Clamp** in beide Richtungen (Überlauf über `255`, Unterlauf unter `0`, exakter Rück-Wrap).
- **known – Statischer Kit-Abgleich (`d4fa01598c68`):** Rüstungs-Wrap (`& 255` in `original-inventory-runtime.ts:31,60`) passt. **Kit-Lücke:** Die T1–T3-Fachregeln in `src/lib/ishar/door-mechanics.ts:92–103` (`useOnDoorForm`) passen zwar, aber `useOnDoorForm` ist im Stand `d4fa01598c68` **nicht an Runtime oder UI verdrahtet** und schreibt noch nicht in `Save 7389`/`7410`/`7411` (inkl. `Save 80..81`-Kopplung).

### 5.4cv Nachtrag 132 – Ishar 2: Codex-Testvertrag für `OBJET.IO`-Pickup-Konvertierung (`P1–P26`, Kit-Lücke „Pickup nur `[9, 10]`“) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/objet-pickup-test-contract.md`. **Ishar 2, rein statischer Codex-Testvertrag** (Synthese aus N105, N102, N127 und Hoth-Vornachweisen gegen Kit `d4fa015` per `git show`; vollständig synthetische Testwerte; alle noch nicht nativ geprüften Bereiche als `pending` markiert):

- **known – 26 synthetische Testfälle (`P1–P26`):** `12` nativ belegt (`P3`, `P4`, `P7`, `P10` aus früheren Hoth-Läufen sowie `P14–P17`, `P22–P25` aus N127 `SW-OBJ1..8`), `14` statisch aus N105 / nativ `pending` (`P1`, `P2`, `P5`, `P6`, `P8`, `P9`, `P11–P13`, `P18–P21`, `P26`, da `objet-pickup-native-2.md` noch aussteht). Inklusive deterministischer `oprnd`-Referenz für `61..80` und exakter Write-Reihenfolge (`Save 736/336/536+id -> 0`, `Save 8039+id` unverändert, `0x2d16` / `T4bbc` / `Save 14..17`).
- **known – Exakte Kit-Lücke „Pickup nur `[9, 10]`“ (`d4fa015`):**
  - `src/lib/ishar/original-ground-runtime.ts`: `originalGroundPickupBounds` (Z. 8–13), `originalGroundSprites` (Z. 18–27, harter Filter `![9, 10].includes(item.id)` und `view.map !== 1`), `pickOriginalGround` (Z. 28–34, keine `OBJET.IO`-Konvertierung / kein `T4bbc` / kein `Save 14/16`), `dropOriginalGround` (Z. 39–49) und `receiveOriginalGround` (Z. 51–74).
  - `src/routes/playtest.tsx`: `originalGroundLayer`/`select` (Z. 1025–1038, setzt `setOriginalHeld({ id: sprite.id, ... })` ohne Konvertierung und ohne `quantity`), Porträt-/Hand-Ablage (Z. 1000, Sonderpfad nur für `id === 10`), Ablege-Button (Z. 1310, `[9, 10]`).
  - Nachgelagerte Module (`save-world-items.ts`, `original-stack-runtime.ts`, `original-hand-runtime.ts`) decken `-49` (Cap `20`, Teil-Transfer, Hand-Swap) und `-90` laut N127 bereits ab; Codex kann die Lücke direkt an den obigen Stellen schließen.

### 5.4cw Nachtrag 133 – Ishar 2: Codex-Testvertrag für Welt-Trigger und Türformen (`W1–W27`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/world-trigger-test-contract.md`. **Ishar 2, rein statischer Codex-Testvertrag** (Synthese aus N98, N113 und N131 gegen Kit `d4fa015` per `git show`/`git grep`; vollständig synthetische Testwerte, keine Item- oder Figurennamen):

- **known – 27 synthetische Testfälle (`W1–W27`):** `19` nativ belegt (`W1–W7` T1–T3 inkl. Gegenproben aus N131; `W8–W10`, `W12`, `W14–W15`, `W17–W22` aus N113), `6` statisch aus N98 (`W11` T4-Ablehnung, `W23–W24` Sockel `mat 69`, `W25–W27` Szenenmodus `L_00c3e` & Normalmodus-Randbereich), `2` `pending` (`W13` T5 ohne aktive Szene `35`, `W16` T6-Folgeaktion `0x008a` Modus `2` inkl. `facing`-Abgleich `2` vs. `3` — Alderaan in Arbeit).
- **known – Exakte Kit-Lücken mit Zeilennummern (`d4fa015`):**
  - `src/lib/ishar/door-mechanics.ts`: `useOnDoorForm` (Z. 92–103) und `nicheObject` (Z. 63–73) ohne Aufrufer im gesamten `src/` (`playtest.tsx` Z. 38 importiert beide nicht), keine Save-Writes nach `Save[7389/7410/7411]` bzw. `Save[7431+|B|-10]` und kein Lesen von `Save[80..81]`.
  - `src/lib/ishar/original-ground-runtime.ts` (Z. 19, 22, 40, 52) & `src/routes/playtest.tsx` (Z. 957, 1000, 1025–1038, 1310): fest auf `map === 1` und Codes `[9, 10]` beschränkt; kein Dispatcher für `L_00a1f`, Türformen, Nischen (`map == 5`, `17..22`), Sockel oder Akteur-Übergaben.
  - `src/lib/ishar/original-actor-signal.ts` (Z. 1–60): deckt ausschließlich `EATT.IO` ohne Save-Writes ab; T4 (Typ `30` inkl. Quirk `< -9`) und Typ `41` (Code `16`) fehlen vollständig.
  - T5 (`B == 71`), T6 (`B == 89`), T7 (`scene == 9`), Sockel (`mat 69`) und Szenenmodus `L_00c3e` (`0x4aa0 == 1`) fehlen im gesamten `src/` vollständig.

### 5.4cx Nachtrag 134 – Ishar 2: Priorisiertes Kit-Lückenregister (Konsolidierung für Codex, Stand `d4fa015`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-kit-gap-register.md`. **Aktuelle Ishar-2-Lückenübersicht / Arbeitsliste für Codex** (rein statische Konsolidierung gegen `origin/workbench/playable-slice` Commit `d4fa015`; 29 Einträge: `8` bereits umgesetzt `R01–R08` + `21` offene Lücken `G01–G21` — `5` `abweichend`, `2` `Helper unverdrahtet`, `14` `fehlt`):

- **known – Bereits umgesetzt (nicht doppelt bauen, `R01–R08` bis `d4fa015`):**
  - `R01` (`97a7367`): Waffentransfer, Zweihand-Reservierung (`-125`), Rüstungs-Wrap `& 255`.
  - `R02` (`c3df950`, `e6b463e`, `83852b4`, `0aa3c12`): Stapel-Hand-Transfer (`-59..-49`, Cap `10`/`20`), Single-Stack-Pickup, `-125`-Write-Reihenfolge.
  - `R03` (`83d51c0`, `324043d`): Ausrüstungsslot `12` (`-89..-82`, Code `+1`/`-1`, Rüstung `& 255`).
  - `R04` (`1e1948e`): Händler Buy-Only-Scope & Basis-Kaufpfad.
  - `R05` (`05e2a02`, `a55cdc3`, `d5f3e99`, `7aa9e34`, `0c414d6`, `f2a77b9`): Taverne Mahlzeit, Mehrzahler & Lauschen.
  - `R06` (`f2a77b9`, `da466ac`, `6e4ee7c`): **D1** (Nicht-Stapel-Tausch auf Code `16`), **D2** (`-125`-Freigabe Gegenhand), Code-`16`-Zulassung & Zutaten-Zugabe (`Save 10/12`).
  - `R07` (`78326d8`): **U10** Rucksack-Direktablage/-Tausch `0..8` (inkl. Code-`16`-Zugabe im Rucksack).
  - `R08` (`d4fa015`): Formationsgitter (`Save 7111..7135`, `col*5 + row`).
- **known – Top-10-Priorisierung für Codex (Item-Fluss → Welt → NPC/Handel):**
  1. `G01` Boden-Pickup `1..110` + `OBJET.IO`-Konvertierung (`P1–P26`, N132)
  2. `G02` Boden-Drop `1..110` / Code `16` / `map != 1` (`SW-GND1–7`)
  3. `G05` Ausrüstungsplätze `11`, `13`, `14` + Code `-31`
  4. `G03` Inventar-Benutzen / Verbrauchen (`L_03ccf`, `L_03e06`)
  5. `G04` Code-`16`-Verwerfen & Alchemie-Rezept-Auswertung
  6. `G06` Party-Gold-Transfer (`signed16` ohne Clamp, N104)
  7. `G08` Türformen T1–T3 (`useOnDoorForm` verdrahten + `Save 7389/7410/7411`, `Save 80..81`, `W1–W7`)
  8. `G09` Nische `17..22` (`nicheObject` verdrahten + `map == 5` Drop/Pickup, `W20–W22`)
  9. `G10–G12` Welt-Trigger T5/T6/T7 + Akteur Typ `30`/`41` (`W8–W19`)
  10. `G16–G18` Taverne Schlafen/Rekrutieren & Party-Entlassung
  *(Nachgelagert: `G07` Porträt-Sonderziele, `G13` Sockel/Szenenmodus, `G14` Bewegung/Uhr/Hunger, `G15` Magie/Status/Gift, `G19–G21` Händler-Restpfade, Tempel, Bank.)*

### 5.4cy Nachtrag 135 – Ishar 2: Codex-Testvertrag für Boden-Drop (`G02`, `D1–D13`) & Ausrüstungsslots `11/13/14` (`G05`, `E1–E16`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/drop-equip-test-contract.md`. **Ishar 2, rein statischer Codex-Testvertrag** zu den Lücken `G02` und `G05` aus `§5.4cx` gegen Kit `d4fa015` per `git show` (vollständig synthetische Testwerte; Rüstungsdeltas rein symbolisch `±Δ`, Wert-Gate-Schwellen symbolisch `S_min(code)`):

- **known – 29 synthetische Testfälle (`D1–D13` für `G02`, `E1–E16` für `G05`):** `23` nativ belegt (`9` aus `D1–D9`, `14` aus `E1–E14`), `6` statisch (`D10–D13`, `E15–E16`), `0` `pending`.
- **known – Exakte Kit-Abweichungen (`d4fa015`):**
  - `src/lib/ishar/original-ground-runtime.ts` (Z. 39–49, insb. Z. 40, 43): `dropOriginalGround` sperrt hart auf `[9, 10]` und `view.map === 1`; Z. 43 blockt zudem bei belegtem Bodenslot (`336/536/736 + id != 0`, bewusster Duplikatschutz ggü. Original-Überschreiben in `D11`).
  - `src/routes/playtest.tsx`: Z. 957, 1310 (Drop-UI nur `[9, 10]`); Z. 1326, 1331, 1333 (blendet Slots `11`, `13`, `14` aus, verdrahtet nur Slot `12`).
  - `src/lib/ishar/original-equipment-runtime.ts` (Z. 3–4, 11, 19): fest auf Slot `12` (`-89..-82`); Slots `11`, `13`, `14`, Wert-/Flag-Gates, Band-Umleitung und `-31`-Toggle (`a = 90..109`) fehlen.
  - `src/lib/ishar/original-inventory-runtime.ts` (Z. 6–9): `simpleOriginalInventoryCode` fehlen `-48..-40` (Slot `13`) und `-39..-30` inkl. `-31` (Slot `14`). Rüstungs-Wrap `& 255` ist bereits konform.
- **Kandidaten für gezielte native Proben:** `D10` (Code `16` auf `map != 1`), `D11` (belegter Bodenslot), `E15` (Slot-`11`-Rüstungs-Wrap beim Tausch), `E16` (Slot-`11/13/14`-Klick bei `HP <= 0`).

### 5.4cz Nachtrag 136 – Ishar 2: Codex-Testvertrag für Benutzen/Verbrauchen (`G03`, `C1–C13`) & Code-`16`-Alchemie/Verwerfen (`G04`, `A1–A13`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/use-alchemy-test-contract.md`. **Ishar 2, rein statischer Codex-Testvertrag** zu `G03` und `G04` aus `§5.4cx` gegen Kit `d4fa015` per `git show` (vollständig synthetische Testwerte; Rezept-Tupel und Effektkonstanten aus `FRISE.IO`/`SOURIS.IO`):

- **known – 26 synthetische Testfälle (`C1–C13` für `G03`, `A1–A13` für `G04`):** `24` nativ/Referenz (`C1–C12`, `A1–A12`, `A13` Fall A), `2` statisch/gemischt (`C13`, `A13` Fall B), `0` `pending`. Deckt `L_03ccf` (`-57`, `-51`, `-50`, `16`), `L_01f41` (Status-Icons `Save 7579+10c+j`), alle 5 Konsum-Rezepte + beide Fallbacks (`a > 0` / `a <= 0`), zweistufiges Verwerfen (`L_03a01`) und beide Weltrezepte (`T3d2e == 41` `(2100,1000)` / `T3d2e == 25` `(11,10)`) ab.
- **known – Exakte Kit-Lücken (`d4fa015`):** Zutaten-Zugabe (`A1`) ist in `original-hand-runtime.ts:26–37` bereits umgesetzt; **es fehlen vollständig:** Benutzen/Verbrauchen (`L_03ccf..L_03f21`), `L_01f41`, UI-Trigger/Dispatcher im Charakterblatt (`playtest.tsx:1318–1339`), alle 5 Konsum-Rezepte + Fallbacks, zweistufiges Verwerfen (`L_03a01`) sowie beide Weltrezepte (`SOURIS.IO 0x00810..0x00867`).
- **Native Kandidaten:** `C13` Fall B (`L_01f41` bei 10 vollen Status-Slots), `A13` Fall B (Code `16` bei `HP == 0`), `A8`-Variante mit negativem `a = -1`.

### 5.4da Nachtrag 137 – Ishar 2: Welttrigger T6 (`B == 89`, `-20`) und T5 ohne Szene `35` (`B == 71`, `-19`) — nativ (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/world-trigger-followup-native.md`. **Ishar 2, nativ (DOSBox-X)** gegen statischen Code-Abgleich im Kit (`d4fa01598c68`; `5/5` Reloads `N -> R` mit 0 Fachwrites; Ausgangswert `Save 895` symbolisch `M_159`). Schließt **`W13` und `W16` aus N133** sowie die in **N113 (`§5.4cc`) offene T6-Folgeaktion** vollständig auf `known`:

- **known – T6 (`B == 89`, `facing == 2`, Item `-20`) komplett geschlossen:** `SOURIS.IO L_00bc5` verbraucht `-20` und startet `ANIMALS.IO` (`0x008a`) Modus `2` (nur geladen in `scene 35`/`51`). Bei `Save 895 != 0` spawnt `ANIMALS.IO` die Klickform `cforme 0` (`mat 159`); deren Klick per `SOURIS.IO L_00558` löscht `Save 895/495/695 = 0` (`WorldMap/Row/Col[159]`), sendet `csend 10` an `ANIMALS.IO` und legt **Item `-21`** auf den Cursor (kein Szenenwechsel, keine Tür-/Schalter-Writes). Gegenproben (falsches Item `-17`, falsches `facing = 4`) erzeugen 0 Fachwrites.
- **known – T5 ohne Szene `35` (`B == 71`, `facing == 4`, Item `-19`):** `SOURIS.IO L_00b83` prüft nicht auf `scene == 35`; bei `scene = 30` wird `-19` **trotzdem verbraucht**, während `Save 7442` (`0x4ad8[11]`) und `Save 7392` (`0x4aa4[11]`) `0` bleiben (Vergleich `scene = 35` setzt beide auf `1`).
- **known – Kit-Lücke (`d4fa01598c68`):** Weder T6 (`ANIMALS.IO` Modus `2` / `mat 159` / `L_00558`) noch T5 (`B == 71` / `ANIMALS.IO` Modus `1`) sind in `src/lib/ishar/` portiert.

### 5.4db Nachtrag 138 – Ishar 2: Codex-Testvertrag für Party-Gold-Transfer (`G06`, `T1–T8`) & Taverne / Party (`G16–G18`, `K1–K17`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/gold-tavern-test-contract.md`. **Ishar 2, rein statischer Codex-Testvertrag** zu `G06` und `G16–G18` aus `§5.4cx` gegen Kit `d4fa015` per `git show` (vollständig synthetische Testwerte; Kosten rein symbolisch `P_rast`/`P_mahlzeit`, Rekrutierungs-Malus symbolisch `-M_vote`):

- **known – 25 synthetische Testfälle (`T1–T8` für `G06`, `K1–K17` für `G16–G18`):** `22` nativ belegt (`7` aus `T1–T7` N104, `15` aus `K1–K5`/`K7–K16` N79/N81/N82/N84/N85), `3` statisch (`T8`, `K6`, `K17`), `0` `pending`.
- **known – Exakte Kit-Abweichungen (`d4fa015`):**
  - **Signed-Gold-Fehler:** `original-commerce.ts:13`, `original-tavern.ts:33–34` (`getUint16`) und `save-codec.ts:48–49` (`readU16`) lesen Gold unsigned statt `signed16` → Fehlinterpretation nach `signed16`-Überlauf (`0x8000` → `32768` statt `-32768`).
  - **G06 Party-Gold-Transfer:** `originalNpcGoldTransfer` (`original-npc-gold.ts:20–35`) schreibt nur Akteur-Gold; der Party-Transfer-Pfad (`L_0401c` → Cursor `-7` → Gate `0x043a0` → `Save 1006/1026`) fehlt vollständig.
  - **G16–G18 Taverne/Party:** Schlafen/Rasten (`+8` h, Tages-Wrap, `HP -> MaxHP`, `0x2eee -> 100`, Nacht-Ereignis/Desertion), Rekrutieren (`TAVERNE L_0091e`/`FRISE 0x01446`) und Entlassen/Zweistufen-Tod (`L_01a94`/`L_01b88`/`L_00c12`) fehlen vollständig.
- **Native Kandidaten:** `T8` (Party-Teiltransfer mit Borgen über `1000`), `T3`-UI-Anzeige für `-32768` nach Reload, `K17` (Nachzug einer Tavernen-Desertion durch `FRISE L_00ae6`).

### 5.4dc Nachtrag 139 – Ishar 2: Codex-Testvertrag für Restlücken (`G07`, `G14`, `G15`, `G19`, `G20`, `G21`) & Vollabdeckung `G01–G21` (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/remaining-gaps-test-contract.md`. **Ishar 2, rein statischer Codex-Testvertrag** (vollständig synthetische Testwerte, Preise symbolisch `P_ware`/`P_ein`/`P_aus`; Fall-IDs für `G07` zur Kollisionsvermeidung mit `R01–R08` von `R1–R7` auf `PD1–PD7` umbenannt). **Damit verfügen alle 21 offenen Lücken `G01–G21` aus `§5.4cx` über einen vollständigen Codex-Testvertrag:**

- **known – 41 neue Testfälle für die 6 Restlücken:** `G07` Porträt-Drop (`PD1–PD7`), `G14` Bewegung/Uhr/Hunger/Gift-Tick (`M1–M6`), `G15` Zauberbuch/`GESORT.IO`/Statusliste (`S1–S9`), `G19` Händler-Handel (`H1–H7`), `G20` `VTEMPLE.IO`/`PPECHAP.IO` (`V1–V5`), `G21` Bank-Dienst `PP3BAN.IO` (`B1–B7`). `G13` war bereits in N133 (`W23–W27`) abgedeckt.
- **known – Gesamtabdeckung `G01–G21` (6 Codex-Testverträge, `174` Fälle):** `21/21` offene Lücken aus `§5.4cx` abgedeckt (`N132`, `N133`, `N135`, `N136`, `N138`, `N139`). Mit der N137-Schließung von `W13`/`W16` (`G10` nicht mehr `pending`) beträgt die effektive Bilanz **`135` nativ, `25` statisch, `14` `pending` (nur `G01` `objet-pickup-native-2.md`), `174` gesamt**.
- **known – Kit-Abweichungen (`d4fa015`):** `G07` (`receiveOriginalGround` auf `[9,10]`, `id === 10` statt `abs(id) === 10`), `G14` (`hourTick` unverdrahtet, kein Schlaf-/Kartenschutz-/Hunger-/Gift-Tick), `G15` (`save-codec.ts:132` Fehlzuordnung, kein `GESORT.IO`), `G19` (`original-commerce.ts:24` wirft Fehler bei `objectCode < -89`, `getUint16`), `G20`/`G21` (kein `PPECHAP.IO`-/`PP3BAN.IO`-Adapter). Native Kandidaten: `PD7`, `M1–M5`, `B7`.

### 5.4dd Nachtrag 140 – Ishar 2: Native Probenwarteschlange & aktualisierte Abdeckung `G01–G21` (Planung) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-native-probe-queue.md`. **Ishar 2, reine Planungs- und Konsolidierungsunterlage** (keine neue Evidenz, keine Emulator-Läufe, keine Vertragsänderung):

- **31 native Kandidaten (4 in Arbeit bei Alderaan `D10/D11/E15/E16`, 27 offen):**
  - **Bündel Hoth (6 Proben, `map = 1`):** `P1`, `P2`, `P5`, `P8`, `P12`, `PD7` (`G01`-Kernklassen + Abschluss `G07`).
  - **Bündel Alderaan (5 Proben, Charakterblatt, nach `D10/D11/E15/E16`):** `C13-B`, `A13-B`, `A8-neg`, `T8`, `T3-UI` (Abschluss `G03`, `G04`, `G06`).
  - **Restwarteschlange (16 offen):** Bündel 3a (`P6`, `P9`, `P11`, `P13`, `P18`), Bündel 3b (`P19`, `P20`, `P21`, `P26`), Bündel 4 (`M1–M5`), Bündel 5 (`K17`, `B7`).
- **Aktualisierte Abdeckung nach N137:** `21/21` Lücken abgedeckt (`174` Fälle: `135` nativ, `25` statisch, `14` `pending` — ausschließlich `G01`).

### 5.4de Nachtrag 141 – Ishar 2: Native Verifikation `OBJET`-Pickup-Fortsetzung (`61..80` 20/20 & Handtausch-Grenzen 1a/1b/1c) (Hoth)

Bericht: `docs/reconstruction/grok-reports/hoth/objet-pickup-native-2.md`. **Ishar 2, nativ (DOSBox-X, Welle 20, `11/11` Reloads `N -> R` mit 0 Fachwrites)** gegen statischen Kit-Abgleich (`d4fa01598c68`; keine native Kit-Abnahme). Schließt die offenen Punkte aus **N127 (`§5.4cq`)** und belegt die `61..80`-`pending`-Fälle in **`G01` (N132)** nun vollständig nativ (`20/20`):

- **known – Handtausch-Grenzen 1a/1b/1c (`SW-OBJ9..14`):**
  - **1a Sentinel `-125`:** Klick auf Zweihandwaffe `-114` (`SW-OBJ9`) tauscht gegen `-49` ×16 und gibt `-125 -> 0` frei. Klick direkt auf Sentinel `-125` (`SW-OBJ10`) bestätigt nativ den Engine-Quirk: Hände bleiben `-114`/`-125`, `Stack[c0, -49]` wird dennoch früh auf `16` gesetzt, und der Cursor behält **`-49` mit Menge `0`** (anschließender Porträt-Drop auf `c1` schreibt `c1, s0 = -49` bei `Stack = 0`).
  - **1b Stapel in der Hand:** Fremdstapel `-55` ×5 (`SW-OBJ11`) tauscht vollständig; Gleichstapel `-49` ×10 (`SW-OBJ12`) mergt bis Cap `20` mit Rest `6` am Cursor.
  - **1c Code `16` in der Hand (`Save 10/12 = 1234/5678`):** Eingehendes `-49` ×16 (`SW-OBJ13`) bricht ohne Writes ab; Nicht-Stapel `-90` (`SW-OBJ14`) tauscht regulär bei unveränderten `Save 10..13`.
- **known – Welt-IDs `61..80` jetzt `20/20` nativ verifiziert (`SW-OBJ15..19`):** Alle 20 IDs stimmen exakt mit `OBJET.IO` `oprnd` überein (`68: 16`, `69: 15`, `70: 14`, `75: 17`, `76: 15`, `77: 14`, übrige `-90`); Gegenprobe `SW-OBJ19` (`Save[8039+69] = 99`, `facing = 4`) beweist, dass die Menge rein deterministisch aus dem Bytecode stammt.
- **known – Kit-Abgleich (`d4fa01598c68`):** 1a-Waffe, 1b und 1c sind in `original-hand-runtime.ts` konform; **neue Kit-Abweichung:** im 1a-Sentinel-Folgeschritt (`SW-OBJ10`) lehnt das Kit den anschließenden Drop des `quantity: 0`-Cursors über `quantity < 1` ab, während das Original den Porträt-Drop durchlässt. `original-ground-runtime.ts` bleibt auf `[9, 10]`/`map === 1` begrenzt.

### 5.4df Nachtrag 142 – Ishar 2: Statische Patch-Rezepte für die Restwarteschlange (Planung, ergänzt N140) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-probe-patch-recipes.md`. **Ishar 2, reine Planungsunterlage** (ergänzt N140 `ishar2-native-probe-queue.md`; keine neue Evidenz, keine Emulator-Läufe; alle Patch-Werte rein synthetisch):

- **16 Patch-Rezepte für 15 Proben der Restwarteschlange:** Bündel `3a` (`P6`, `P9`, `P11`, `P13`, `P18`), Bündel `3b` (`P19`, `P20`, `P21`, `P26`), Teil-Bündel `4A` (`M1`, `M4`, `M5`), Teil-Bündel `4B` (`M2`, `M3-A`, `M3-B`) und Bündel `5a` (`K17`), jeweils mit Save-Offsets, Aktionen, Messkriterien, Gegenproben und Abbruchkriterien.
- **Konfliktprüfung & Risiken:** `3a`, `3b`, `4A` und `5a` sind jeweils konfliktfrei (0 Offset-Überschneidungen; `5a`/`K17` auch mit `4A` kombinierbar); `4B` erfordert getrennte Einzelpatches mit Reset. Risiken dokumentiert (`P20`/`P21` `> 110` ggf. render-/hitbox-abhängig, `M4` abhängig von `dirb(0x1d)`, `M5` von `0x4fcc`, `M3-B` keine `A == 0`-Zelle wählen).
- **Kurz-Notiz zu `B7` (`G21` `PP3BAN.IO`):** Fall A (`T6`) ist per Save-Patch + regulärem Bank-Eintritt prüfbar; **`B7-T7` (`Save 88`) ist per reinem Save-Patch nicht isoliert erreichbar**, sondern nur über den `MAIN.IO`-Ereignispfad mit `olocb(0x51bc) == -54` (`0xca`).

### 5.4dg Nachtrag 143 – Ishar 2: Native Drop- & Ausrüstungs-Proben `D10`, `D11`, `E15`, `E16` (Welle 22) (Alderaan)

Bericht: `docs/reconstruction/grok-reports/alderaan/drop-equip-native-probes.md`. **Ishar 2, nativ (DOSBox-X, Welle 22, `7/7` Reloads `N -> R` mit 0 Fachwrites)** gegen statischen Code-Abgleich im Kit (`d4fa01598c68`; keine native Kit-Abnahme; Rüstungsdeltas rein symbolisch `±Δ`, Wert-Gates symbolisch `S_min`). Schließt **`D10`/`D11` und `E15`/`E16` aus N135 (`§5.4cy`)** vollständig nativ auf `known` und erweitert den nativen 8-Bit-Rüstungs-Wrap aus **N131 (`§5.4cu`, Hand 9/10)** nun nativ auf Slot `11`:

- **known – `D10` (`16` auf `map != 1`):** Regulärer Boden-Drop auf aktueller Zelle `(r, c)`, Cursor `0`, `Save 10..13` unverändert `(1101, 1)`.
- **known – `D11` (belegter Bodenslot `World[9]`):** Überschreibt die 4 Bytes direkt an Index `9` still ohne Ablehnung oder Freiliste.
- **known – `E15` (Slot-`11`-Rüstungs-Wrap `mod 256`):** Echter 8-Bit-Wrap ohne Clamp auf `Save 1336+c` beim Anlegen, Tausch und Ablegen (Überlauf ab `254`, Rück-Wrap auf `254`, Unterlauf ab `1`) — konsistent zu Hand 9/10 in N131.
- **known – `E16` (Slots `11..14` bei `HP = 0`):** Charakterblatt öffnet regulär; Entnahme aus allen vier Slots `11..14` gelingt ohne `HP > 0`-Gate, Rüstung wird regulär vermindert.
- **known – Kit-Abgleich (`d4fa01598c68`):** `D10` ist eine Lücke (`original-ground-runtime.ts:40` sperrt auf `[9,10]`/`map===1`); `D11` ist eine bewusste Abweichung (Fail-Closed-Duplikatschutz in `original-ground-runtime.ts:42–43`); bei `E15`/`E16` sind Wrap-Arithmetik (`& 255`) und fehlendes `HP > 0`-Gate konform, aber nur Slot `12` ist abgebildet (`original-equipment-runtime.ts`, `playtest.tsx:1326`).

### 5.4dh Nachtrag 144 – Ishar 2: Priorisiertes Kit-Abweichungsregister für Codex (gegen `d4fa015`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-kit-deviation-register.md`. **Arbeitsliste für Codex: priorisierte Kit-Abweichungen gegen `d4fa015`** (rein statische Konsolidierung ohne Patches und ohne Produktdateiänderungen; **ausdrücklich keine native Kit-Abnahme**):

- **known – Bereits konforme Bereiche (`vorhanden` in `d4fa015`, keine Änderung nötig):** Rüstungs-8-Bit-Wrap `& 255` (Hand `9/10` & Slot `12`), Entnahme ohne `HP > 0`-Gate auf Slot `12`, `D2`/`-125`-Freigabe, Stapel-Handtausch & Code `16` auf Hand `9/10` (`SW-OBJ11–14`), Taverne-Mahlzeit/Mehrzahler, Formationsgitter.
- **known – 15 nativ belegte Abweichungen (`DEV-N01`–`DEV-N15`, Top 10 mit textlichen Änderungsvorschlägen):**
  1. `DEV-N01` (`G01`): Pickup-Whitelist `[9,10]`/`map===1` öffnen + `OBJET.IO`-Konvertierung (`61..80` `oprnd`, `25 -> -57`, `35..60 -> -10`).
  2. `DEV-N02` (`G02`): `dropOriginalGround` für `1..110`, Code `16` & `map != 1` (aktuelle Zelle `(r, c)`) öffnen.
  3. `DEV-N03` (`G01/G07`, N141 `SW-OBJ10`): Folge-Drop bei `quantity === 0` (Sentinel-Restfall) statt `quantity < 1`-Ablehnung zulassen.
  4. `DEV-N04` (`G02`, `D11` — **bewusste Abweichung**): Fail-Closed-Guard in `original-ground-runtime.ts:42–43`; **Empfehlung laut Projektregel: originalgetreue Variante** (direktes Überschreiben an Index `id`).
  5. `DEV-N05` (`G03/G04`): `FRISE L_03ccf`, `L_01f41` & zweistufiges Code-`16`-Verwerfen anlegen/verdrahten.
  6. `DEV-N06` (`G05`): Ausrüstungsslots `11/13/14` (bei Erhalt von `& 255` & fehlendem `HP > 0`-Gate) und Code `-31` ergänzen.
  7. `DEV-N07` (`G19`, `H2`): `original-commerce.ts:24` Untergrenze von `-89` auf `-116` erweitern.
  8. `DEV-N08` (`G08`): `useOnDoorForm` verdrahten + `Save 7389/7410/7411` & `Save 80..81`.
  9. `DEV-N09` (`G09`): `nicheObject` für `map == 5` (`17..22`) + `Save 7431+|B|-10` verdrahten.
  10. `DEV-N10` (`G10`): Zell-Trigger T5 (inkl. szene-unabhängigem Verbrauch) & T6 (`ANIMALS.IO` Modus `2` / `mat 159` → `Save 895=0`, `-21`).
  *(Danach `DEV-N11`–`DEV-N15`: T4/Typ `41`/T7, Party-Gold-Transfer, `GESORT.IO`/Gift-Tick, Taverne Schlafen/Rekrutieren/Entlassen, `PPECHAP.IO`/`PP3BAN.IO`.)*
- **known statisch – 5 statische Abweichungen ohne nativen Beleg (`DEV-S01`–`DEV-S05`):** `DEV-S01` (`getUint16` → `getInt16` in `original-commerce.ts:13`), `DEV-S02` (`save-codec.ts:132` Status-Icons vs. Spruchbuch), `DEV-S03` (`Math.abs(id) === 10`), `DEV-S04` (Sockel `mat 69`/Szenenmodus `L_00c3e`), `DEV-S05` (`hourTick`/Bewegungs-Gates/Hunger).

### 5.4di Nachtrag 145 – Ishar 2: Statischer Risikoabbau für Restwarteschlange (`B7-T7`, `P20/P21`, `M4/M5`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-probe-derisk.md`. **Ishar 2, rein statische Bytecode-/Kartenanalyse** (Planung/Risikoabbau, keine Emulator-Läufe; Bank-Bonus symbolisch `G_bank`). **Korrigiert und präzisiert N142 (`§5.4df`):**

- **known – `B7-T7` hat nun ein vollständiges Rezept (korrigiert N142):** `-54` ist der Karten-Ebene-B-Eingangscode (`CONT3.FIC`, `map = 3`, `A == -5, B == -54`), den `GERDEP.IO 0x00ea4` per `csend 17, -54` an `MAIN.IO` liefert; Einmal-Gate ist `Save 88..89 == 0` (`MAIN.IO L_02d00`), Wirkung in `PP3BAN.IO`: `Save 88..89 -> 1`, `+G_bank` auf `goldThousands`, Meldung `12`. Per Save-Patch + 1 Vorwärtsschritt direkt testbar.
- **known – Bündel `3b` verkleinert auf `P19`/`P26`; `P20`/`P21` als eigene Szenen-Proben ausgelagert:** `AFFOBJ.IO` läuft strikt bis `id <= 110`; reine Boden-Patches auf `152`/`160` sind zwar absturzsicher, aber unsichtbar ohne Hitbox. `mat 152` (`P21`) stammt aus `PP3MN.IO`, `mat 160` (`P20`) aus `RELICMAN.IO` — beide werden als eigene Szenen-Proben (analog `ANIMALS.IO`/`mat 159` in N137) ausgelagert.
- **known statisch – Deterministische Startzustände `M4`/`M5`:** `M4` (`dirb(0x1d)` nicht im Save) startet nach sauberem Emulator-Neustart bei `0` (`Save 1301 = 1, Save 1326 = 4`, Messung nach 4 vs. 5 Translationen); `M5` (`0x4fcc` ist `600` oder `1000` je nach `omodel`) wird mit `Save 48..49 = 995` (`23/10/995/3`) unter beiden Schwellen deterministisch ausgelöst (optionale Kalibrierung mit `610`).

### 5.4dj Nachtrag 146 – Ishar 2: Szenen-Proben-Rezepte für `P21 / PP3MN` & `P20 / RELICMAN` (`Bündel S1`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-scene-probe-recipes.md`. **Ishar 2, reine Planung / statische Rezepte** (keine Emulator-Läufe, keine SAV-Writes; **ergänzt N145 / `§5.4di`**):

- **known statisch – `P21 / PP3MN` (`mat 152 -> -15`):** Außenkarte `map = 3`, Eintritt ausschließlich über `A == -5, B == -55` (`B == -56` gehört zu `mat 158`); Minimal-Patch 6 Offsets (`Save 26..27 = -1` / `0xffff`, `90..91 = 1`, `1036..1037 = -16`, Sentinels `488/688/888 = 1`). Erwartet Cursor `-15` ohne `T4bbc`-Write, `488/688/888 -> 0`, Einmal-Gate `Save 26..27: -1 -> 0` (Gegenprobe: kein Respawn).
- **known statisch / `suspected` – `P20 / RELICMAN` (`mat 160 -> 6`):** Unverbrauchtes `scene == 12`-Basis-Save (`vhouse1.IO`/`ville.IO`/`relicman.IO`, aktiver Akteur `0x43ba[slot] > 0`, `0x449a[slot] != 0`), 6 Offsets (`Save 18..19 = 12`, `86..87 = 1`, Sentinels `496/696/896/742 = 1`), Distanz `0` → Klick `mat 160`. Erwartet Cursor `6` ohne `T4bbc`-Write, `496/696/896/742 -> 0` und Einmal-Gate `MAIN 0x449a[slot] -> 0` (exakter `slot`-Offset nativ im Diff ablesbar).
- **known – `Bündel S1` (2 Teile mit Hard-Reset) & Risiken:** Patch-Offsets sind zu 100 % disjunkt (`P21 ∩ P20 = ∅`, 0 Konflikte), wegen der unterschiedlichen Szenen-Kontexte (`map = 3` vs. `scene == 12`) aber nur mit Hard-Reset / Basis-Save-Wechsel zwischen Teil A (`P21`) und Teil B (`P20`) ausführbar. Risiken: unverbrauchtes `scene == 12`-Save (`suspected`), Verwechslung `B == -55` vs. `-56` (`known`), möglicher Folgekonsum von `-16` (`suspected`), BE16-Vorzeichen `0xffff` für `Save 26..27` (`known`).

### 5.4dk Nachtrag 147 – Ishar 2: Native Use-/Alchemie- und Gold-Proben (`C13-B`, `A13-B`, `A8-neg`, `T8`, `T3-UI`) (Alderaan, Welle 23)

Bericht: `docs/reconstruction/grok-reports/alderaan/use-gold-native-probes.md`. **Ishar 2 nativ (DOSBox-X, `5/5` Reloads mit `0` Fachwrites, `0` ungültige Versuche, `311/311` Originaldateien bitidentisch; alle Goldbeträge symbolisch `(T, E)`/`Δ_G`)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt `C13-B`, `A13-B` und `A8-neg` aus N136 (`§5.4cz`) sowie `T8` und `T3-UI` aus N138 (`§5.4db`) nativ auf `known` ab und ergänzt N144 (`§5.4dh`):**

- **known nativ – `C13-B` (Status-Slots voll, `Save 1266`):** Code `-51` (`q = 1`) auf `c0` bei voll belegten `Save 7579..7588 = [1..10]` schreibt `Save 1266..1267: 0 -> 10` (`q * 10`), setzt Cursor auf `0` und führt **0 Status-Slot-Writes** aus (kein Überlauf auf `Save 7589`).
- **known nativ – `A13-B` (`HP = 0`-Guard) & `A8-neg` (Code-`16`-Fallback):** Bei `c1` mit `HP = 0` und gültigem Rezept `(1101, 0)` bricht `L_03ccf` ab (`0` Effekt-Writes, `Save 10..13` unverändert, Cursor bleibt `16`). Bei `Save 10..13 = (-1, 2)` (`a < 0, b != 0`) greift Fallback `L_03ec9 -> L_03efa`: `Save 1266..1267: 0 -> 5`, `Save 7579: 0 -> 99`, `Save 10..13 -> (0, 0)`, Cursor bleibt `16`.
- **known nativ – `T8` (Party-Gold-Transfer & Borgen über `1000`) & `T3-UI` (Tausender `signed16` ausgeblendet):** Gehaltene `+`-Schaltfläche (`0x04524`) beschleunigt die Schrittweite; bei `Δ_G > E_0` borgt `L_0689c` über `1000` (`c0 -> (T_0 − 1, E_0 + 1000 − Δ_G)`, `c1 -> (T_1, E_1 + Δ_G)`, `Save 14..17` bleibt `0`). Bei `Save 1008..1009 = 0x8000` (`< 0`, signed16) zeigt `L_06c22` (`0x06c33: T > 0`) im Charakterblatt ausschließlich `E_1` ohne Tausenderstelle und ohne Minuszeichen (Save-Bytes unverändert).
- **Kit-Abgleich `d4fa01598c68` & Ergänzung zu N144 (`§5.4dh`):**
  - Benutzen/Konsum (`C13-B`, `A13-B`, `A8-neg`): Lücke im Kit (`DEV-N05`) nativ bestätigt (kein `L_03ccf`/`L_01f41`/Code-`16`-Konsum-Handler).
  - `T8`: als neue Kit-Lücke ergänzt (`original-npc-gold.ts:20–35` schreibt Akteur-Gold, kein Party-zu-Party-Transfer auf `Save 1006/1026`).
  - `T3-UI`: Abweichung **`DEV-S01` (`original-commerce.ts:13` `getUint16` / `save-codec.ts:48–49` `readU16` statt `signed16`) ist nun nativ belegt** (Wechsel von statisch `S01` auf nativ).

### 5.4dl Nachtrag 148 – Ishar 2: Kit-Abnahme-Testspezifikation für Codex (`DEV-N01`–`DEV-N10`, `DEV-N16`, `DEV-N17`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-kit-acceptance-spec.md`. **Testbare Abnahmekriterien für Codex** zur Arbeitsliste N144 (`§5.4dh`) mit 12 kompakten JSON-Pseudo-Fixtures gegen `origin/workbench/playable-slice` Commit `d4fa015` (rein statisch per `git show`, **keine native Kit-Abnahme**; Gold/Preise rein symbolisch, Transferbetrag in `DEV-N16` einheitlich `Δ_G`):

- **known – 12 Pseudo-Fixtures (Top 10 `DEV-N01`–`DEV-N10` + 2 neue aus N147):** Kompakte, direkt in Kit-Tests übersetzbare Spezifikationen mit Vorbedingung, Aktion, erwarteten Original-Writes, aktuellem Kit-Verhalten (`d4fa015`) und Abnahmegrenzen; vollständige Fallmatrizen aus N132–N139 werden nur referenziert.
- **known – Neu aus N147 (`DEV-N16`, `DEV-N17`) & Bestätigung `DEV-N05`:**
  - **`DEV-N16` (`T8`):** Party-Gold-Teiltransfer auf `Save 1006+2c/1026+2c` inkl. Borgen über `1000` (`E_0 < Δ_G < 1000`) und gehaltener `+`-Beschleunigung (`0x04524`).
  - **`DEV-N17` (`T3-UI`, ersetzt `DEV-S01`):** `Save 1006+2c` als `signed16` (`getInt16`) lesen; Charakterblatt-UI blendet bei `T <= 0` (inkl. `0x8000`) Tausenderstelle und Vorzeichen aus und zeigt nur `E_1` (`0` Save-Writes).
  - **`DEV-N05`:** Durch `C13-B`, `A13-B` und `A8-neg` aus N147 nativ bestätigt (volle Deckung mit `FRISE.IO`).
- **known – Wichtiger Hinweis zu `DEV-N04` (`D11`):** Markiert als `policy: "conscious-deviation-original-overwrite"` (stilles Überschreiben wie im Original); bestehende Kit-Tests auf `d4fa015`, die `null` bei belegten Bodenslots erwarten, müssen bei der Umstellung explizit angepasst werden.

### 5.4dm Nachtrag 149 – Ishar 2: Native Verifikation `OBJET.IO`-Pickup-Bündel N140 (`P1/P2/P5/P8/P12/PD7`) & Zweihand-Sentinel `2a/2b` (Hoth, Welle 21)

Bericht: `docs/reconstruction/grok-reports/hoth/objet-pickup-native-3.md`. **Ishar 2 nativ (DOSBox-X, alle Läufe mit Patch, alle `N -> R`-Reloads mit `0` Fachwrites, `311/311` Originaldateien unverändert)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt `P1`, `P2`, `P5`, `P8`, `P12` aus N132 (`§5.4cv`) sowie `PD7` aus N139 (`§5.4dc`) nativ auf `known` ab (`G07` vollständig nativ geschlossen) und bestätigt `DEV-N01`, `DEV-N03` sowie `DEV-S03` (`id === 10`) aus N144 (`§5.4dh`) nativ:**

- **known nativ – N140-Bündel (`SW-OBJ20/22/24/30/31`):** `P1` (`1 -> -59, q=1`, `Save 7629: 0 -> 1`), `P2` (`7 -> -107`, mittig-erhöhte Sprite-Hitbox), `P5` (`11 -> -58, q=1`, `Save 7630: 0 -> 1`), `P8` (`23 -> -108`, mittig-erhöhte Sprite-Hitbox), `P12` (`35 -> -10`, `Save 14..17 = (10, 0)`) und `PD7` (Porträt-Drop `-10` auf `c1` mit vollem Rucksack schreibt `+(10, 0)` in `Save 1008..1009/1028..1029`, `Save 14..17 -> (0, 0)`, Rucksack unverändert). Alle Pickups löschen exakt `336/536/736+id -> 0` bei unverändertem `8039+id`. **`G07` ist damit vollständig nativ abgeschlossen.**
- **known nativ – Zweihand-Sentinel-Fälle `2a/2b` (`SW-OBJ25–29`):** Nicht-Stapel `-90` auf Sentinel `h10 = -125` (`SW-OBJ25`) oder gespiegelt `h9 = -125` (`SW-OBJ28`) wird sauber mit `0` Writes ohne Phantom-Write abgelehnt. Stapel `-49 ×16` auf gespiegeltem Sentinel `h9 = -125` (`SW-OBJ26`) zeigt exakt denselben symmetrischen Engine-Quirk wie `SW-OBJ10` (`Save 7639: 0 -> 16`, Menge-`0`-Cursor, Porträt-Drop auf `c1` akzeptiert). Handtausch auf Waffenhand `h10 = -114` bei `h9 = -125` (`SW-OBJ27`/`SW-OBJ29`) räumt `h9` symmetrisch auf `0`.
- **Kit-Abgleich `d4fa01598c68` (statisch) & N144-Bestätigung:**
  - **`DEV-N01` bestätigt:** `original-ground-runtime.ts` weiter auf `[9, 10]` beschränkt; alle fünf Konvertierungen (`1/7/11/23/35`) sowie erhöhte Sprite-Hitboxen (`id = 7, 23`) fehlen.
  - **`DEV-S03` nun nativ bestätigt:** `originalPortraitItemDestination` und `receiveOriginalGround` prüfen `id === 10` statt `Math.abs(id) === 10` (blockiert `-10` aus Welt-ID `35`).
  - **`DEV-N03` bestätigt:** `quantity < 1`-Ablehnung blockiert nach dem symmetrischen `-49`-Quirk (`SW-OBJ26`) den Porträt-Drop mit `quantity === 0`; Sentinel-Ablehnung für `-90` und gespiegelter Handtausch (`h9 <-> h10`) passen statisch.

### 5.4dn Nachtrag 150 – Ishar 2: Abdeckungsmatrix-Update nach N141/N143/N147/N149 & Partition der 26 offenen Fälle (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-coverage-update.md`. **Ersetzt die Summen aus N139 (`§5.4dc`) und N140 (`§5.4dd`) als aktueller Abdeckungsstand** (rein statische Fortschreibung, keine native Kit-Abnahme; `Δ_G` symbolisch):

- **known – Aktueller Abdeckungsstand (`G01–G21`):**
  - **Altmatrix-Kern (`174` Fälle):** **`148` nativ** (`+13`), **`17` statisch** (`-8`), **`9` pending** (`-5`, alle `G01`) → **`26` offen** (`148 + 17 + 9 = 174`).
  - **Gesamt inkl. `SW-OBJ10` (N141):** **`175` Fälle** (`149` nativ, `17` statisch, `9` pending).
  - **100 % nativ abgeschlossene Lücken:** `G03` (13/13), `G04` (13/13), `G05` (16/16), `G06` (8/8) und `G07` (7/7).
- **known – Vollständige 1:1-Partition aller `26` offenen Fälle (`0` ohne Bündel, `0` Doppelzuordnungen):**
  - **Hoth (`7` pending):** `3a` (`P6, P9, P11, P13, P18`) und `3b` (`P19, P26`).
  - **Alderaan (`2` pending):** `S1` (`P21 / PP3MN`, `P20 / RELICMAN`).
  - **Noch unvergeben (`17` statisch):** `4A` (`M1, M4, M5`, wie in N142), `4B` (`M2, M3` [2 Teilrezepte `M3-A`/`M3-B`], wie in N142), `5a` (`K17`), `B7` (`PP3BAN.IO`, N145) und **Bündel `6`** (`6a`–`6d`: `D13, W11, H4, W23, W24, D12, W25, W26, W27, K6`).

### 5.4do Nachtrag 151 – Ishar 2: Bündel-6-Patch-Rezepte (`6a`–`6d`: `D12/D13`, `W11`, `W23–W27`, `H4`, `K6`) (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-bundle6-recipes.md`. **Ishar 2, reine Planung / statische Rezepte** (kein Emulator-Lauf, keine SAV-Writes, keine native Kit-Abnahme; `P_ware`/`P_rast`/`G_start` symbolisch) für alle `10` verbleibenden `statisch`-Fälle aus N150 (`§5.4dn`) in `4` Teil-Bündeln mit hartem Basis-Save-Reset zwischen Einzelproben (`0` unkontrollierte Offset-Konflikte):

- **known statisch – `6a` (`D13`, `W11`, `H4`) & `6b` (`W23`, `W24`, `D12`):** Direkt per Save-Patch auf Standard-/Händler- bzw. Sockel-`mat 69`-Basis-Save isolierbar (`D13`: ID `111` außerhalb `AFFOBJ.IO`; `W11`: T4-Ablehnung auf Nicht-Typ-`30`-Akteur; `H4`: Händler-Kauf Stapel `-50, q=5`; `6b`: `mat 69` Positiv/Ablehnung/Boden-Drop-Sperre).
- **known – `6c` (`W25`, `W26`, `W27-B`) nicht per Save-Patch isolierbar:** `MAIN 0x4aa0` ist ein reines Laufzeit-Byte (nicht im Save serialisiert); `W25` (`AIGLE.IO`, `scene == 9`, `mat 100`), `W26` (`PUIT.IO`, `scene == 1`, `mat 101`) und `W27-B` erfordern den **natürlichen Szeneneinstieg** kombiniert mit Save-Patches auf Ziel-Flags und Inventar (nur `W27-A` im Normalmodus `0x4aa0 == 0` ist direkt per Save-Patch isolierbar).
- **known – `6d` (`K6`, Taverne Quirk `t = 14`) Freigabe:** `t = abs(B) - 1` ist nicht im Save serialisiert. **Freigegeben ist ausschließlich Weg A (Laufzeit-Eingriff per DOSBox-X-Debugger auf `TAVERNE.odirb(0x0c) = 14`, strikt als Laufzeit-Eingriff im Protokoll gekennzeichnet; `0` Originaldatei-Änderungen). Weg B (geänderte `CONT*.FIC`-Kopie) wird nicht verfolgt.**

### 5.4dp Nachtrag 152 – Ishar 2: Native Szenen-Proben `Bündel S1` (`P21 / PP3MN` geschlossen, `P20 / RELICMAN` offen) (Alderaan, Welle 24)

Bericht: `docs/reconstruction/grok-reports/alderaan/scene-probes-s1.md`. **Ishar 2 nativ (DOSBox-X, mit Patch, Hard-Reset zwischen `P21` und `P20`, `311/311` Originaldateien bitidentisch)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Ergänzt N146 (`§5.4dj`) und das Abweichungsregister N144 (`§5.4dh`):**

- **known nativ – `P21 / PP3MN` (`mat 152 -> -15`) vollständig geschlossen:** Auf `map = 3` vor `(A == -5, B == -55)` (`CONT3.FIC`, `idx = 1270`, Stride `60`) spawnte `mat 152` reproduzierbar; Klick lieferte Cursor **`-15`** (`Save 1038..1039: 0 -> 0xfff1`, `0` `T4bbc`-Writes), löschte alle Sentinels **`Save 488/688/888: 1 -> 0`** und setzte das Einmal-Gate **`Save 26..27: -1 -> 0`**. **`-16` (`c0 bp[0]`) wurde nicht verbraucht.** Reload `SPSCAR`: `0` Fachwrites; Gegenprobe (erneutes Betreten bei `Save 26..27 == 0`): **kein Respawn**.
- **statisch `known` / nativ `unknown` – `P20 / RELICMAN` bleibt offen (Nachprobe freigegeben):** Im einzigen vorhandenen `scene == 12`-Basis-Save (`SW-SPS-2`) ist Akteur-Slot `69` (`0x3d2e[69] == 24`) auf `Save 6850` (`MAIN 0x449a[69]`) bereits **verbraucht (≠ Spawnwert `12`)**; gemäß N146 §2.7 sauber abgebrochen, nichts erzwungen. **Freigegeben ist eine gezielte Nachprobe mit synthetischem Patch von `Save 6850` auf den Spawnwert `12`.**
- **Kit-Abgleich `d4fa01598c68` (ergänzt Abweichungsregister N144):** Beide Szenen-Pickups **`P21 / PP3MN`** (`mat 152`, `0x4fbd`) und **`P20 / RELICMAN`** (`mat 160`, `0x519d`, `Save 742`) fehlen im Kit als neue Kit-Lücken (`original-ground-runtime.ts` deckt nur `AFFOBJ` `id <= 110` ab; `original-actor-ai.ts:11` prüft das Szenen-Gate `0x449a`, besitzt aber keinen `RELICMAN`-Handler).

### 5.4dq Nachtrag 153 – Ishar 2: Native `P20`-Nachprobe (`RELICMAN`) & `Bündel 4A` (`M1`, `M4`, `M5`) (Alderaan, Welle 25)

Bericht: `docs/reconstruction/grok-reports/alderaan/wave25-p20-bundle4a.md`. **Ishar 2 nativ (DOSBox-X, alle Läufe mit Patch, alle maßgeblichen Reloads `N -> R` mit `0` Fachwrites, `0` ungültige Versuche, `311/311` Originaldateien bitidentisch)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt `P20` (`Bündel S1` damit komplett) und `Bündel 4A` (`M1`, `M4`, `M5`) nativ auf `known` ab und ergänzt das Abweichungsregister N144 (`§5.4dh`):**

- **known nativ – `P20 / RELICMAN` geschlossen (`S1` damit komplett):** Auf einer Wegwerf-Kopie mit freigegebenem Patch **`Save 6850 = 12`** (Akteur-Slot per Patch reaktiviert) + 6 N146-Patches erschien `mat 160` auf Distanz `0`; Klick lieferte Cursor **`6`** (`0` `T4bbc`-Writes), löschte **`Save 496/696/896: 1 -> 0`**, **`Save 742: 1 -> 0`** und **`Save 6850: 12 -> 0`** (`Save 86..87` blieb `1`). Reload `WVFAAR`: `0` Fachwrites, **kein Respawn**.
- **known nativ – `Bündel 4A` (`M1`, `M4`, `M5`) komplett geschlossen & `M5`-Schwelle `0x4fcc == 1000` belegt:**
  - **`M1`:** 1 `X`-Vorwärtsschritt (`Save 3: +1`, `Save 5` unverändert) nullt achsen-selektiv **`Save 67: 1 -> 0`** (`0x5077`) bei unverändertem `Save 69 = 1` (`0x50a4`); 6 reine Drehungen neutral (`0` Writes).
  - **`M4`:** `dirb(0x1d)` ist rein transient (nicht im Save, nach Neustart `0`); bei `Save 1301 = 1, Save 1326 = 4` bleibt `Save 1326` nach 6 Drehungen und nach 4 Translationen bei `4` und fällt exakt beim **5. Schritt** auf **`3`**.
  - **`M5`:** `0x4fcc` ist rein transient und in DOSBox-X eindeutig **`1000`** (`Save 48..49`-Messwerte `762`, `830`, `629` widerlegen `600`); Rollover ab `995` und `610` schreibt `Save 44..45: 23 -> 0`, `Save 46..47: 10 -> 11`, `Save 90..91` bleibt `3`, `Save 48..49` wrapt über `1000`.
- **Kit-Abgleich `d4fa01598c68` (ergänzt N144):** **`P20`**, **`M1`**, **`M4`** und **`M5`** sind als neue Kit-Lücken bestätigt (kein `RELICMAN`-Handler, kein `GERDEP.IO`-Schritt-/Achsen-Marker- oder Hungerzähler-Handler, kein laufender `MAIN.IO 0x03f95`-Uhr-Tick).

### 5.4dr Nachtrag 154 – Ishar 2: Native Verifikation Bündel `3a` (`P6/P9/P11/P13/P18`) & Bündel `3b` (`P19/P26`) (Hoth, Welle 24)

Bericht: `docs/reconstruction/grok-reports/hoth/objet-bundle-3a.md`. **Ishar 2 nativ (DOSBox-X, alle Läufe mit Patch, alle `N -> R`-Reloads mit `0` Fachwrites, `311/311` Originaldateien unverändert)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Bündel `3a` und `3b` sind damit nativ abgearbeitet:**

- **known nativ – Bestätigt (`P6`, `P9`, `P11`, `P13`-Endzustand, `P26`):** `P6` (`15 -> -58, q=1`, `Save 7630: 0 -> 1`), `P9` (`24 -> -18`, `0` Stapelwrites), `P11` (`30 -> -51, q=1`, `Save 7637: 0 -> 1`, bodennah; **genaue Hitbox-Grenze `suspected`**), `P13` (`60 -> -10` → Porträt-Drop `c0`: Gold-Tausender `+10`, `Save 14..17 = (0, 0)`, kein Inventarslot-Write; **Zwischenstand `Save 14..17 = (10, 0)` vor dem Drop nicht gespeichert, `unknown`**) und `P26` (Welt-ID `68` bei `r+2`: `0` Writes, nach 1 Vorwärtsschritt regulär `-49 ×16`).
- **known nativ / Ursache `unknown` – Offener Befund `P18` (`81`) & `P19` (`110`):** Beide Sprites werden hoch im Sichtfeld gerendert und gehen beim Klick an den Cursor (folgen der Maus, sogar über Save/Reload), **aber** es erfolgen **0 Fachwrites**: weder Bodenlöschung (`417/617/817` bzw. `446/646/846` bleiben belegt) noch Ablage ins Inventar. Erwartung aus N132/N142 nativ **nicht bestätigt**; die statische Ursachenanalyse läuft.
- **Kit-Abgleich `d4fa01598c68` (statisch):** Pickup weiter auf `[9, 10]` beschränkt (`15/24/30/60`-Konvertierungen und Hitboxen fehlen); `originalPortraitItemDestination`/`playtest.tsx` prüfen weiter `id === 10` statt `abs(id) === 10`; `worldItemViewCandidate` (`id <= 110`) und `depth === 0` passen prinzipiell zu `P19`-Sichtbarkeit bzw. `P26`.

### 5.4ds Nachtrag 155 – Ishar 2: Native Verifikation Bündel `4B` (`M2`, `M3-A`, `M3-B`) & Bündel `5a` (`K17`) (Alderaan, Welle 26)

Bericht: `docs/reconstruction/grok-reports/alderaan/wave26-bundle4b-5a.md`. **Ishar 2 nativ (DOSBox-X, alle Läufe mit Patch, `4/4` Reloads mit `0` Fachwrites, `0` ungültige Versuche, `311/311` Originaldateien bitidentisch)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt Bündel `4B` und `5a` nativ auf `known` ab — damit ist der gesamte Block `M1–M5` sowie `K17` vollständig nativ geschlossen — und ergänzt das Abweichungsregister N144 (`§5.4dh`):**

- **known nativ – `M2` (Hunger beim Wandlauf):** 5× Vorwärts gegen Wand `A = -1` auf `map = 1`: `0` Positions-Writes, `Save 67/69` bleiben `1`, aber **`Save 1326: 4 -> 3`** (blockierte Translationen erhöhen `dirb(0x1d)`).
- **known nativ – `M3-A` (Schlaf-Gate) & `M3-B` (Kartenschutz `map == 4`):** `Save 1186..1195 = 5 × 200` blockiert trotz freier Frontzelle global (`0` Positions-Writes); ein einziger freier Slot (`c0 = 0`) hebt die Sperre auf. Auf `map = 4` vor `(43, 8)` (`A != 0, B > 87`) löst `Save 7734..7738 = 0` **Meldung `51`** aus (`0` Positions-Writes, keine Todesfalle); Gegenprobe `= 1` erlaubt den Schritt.
- **known nativ – `K17` (Räumung erst beim Schritt, nicht beim Laden):** `FRISE.IO L_00ae6` initialisiert den Positions-Cache `dirb(0x67/0x68)` beim Laden und räumt bei unveränderter Position **nicht** (`WSXFA`: `0` Fachwrites; 2 Drehungen `WSXFG`: `0` Fachwrites). Erst 1 Vorwärtsschritt (`WSXFB`) triggert `L_00ae6 -> L_00c12`: `Save 1277: C_1 -> 255` (`-1`), `c1`-Gold `(T_1, E_1) -> (0, 0)`, `Save 7112: F_1 -> 0`, `Save 8035: A_aux -> 0`.
- **Kit-Abgleich `d4fa01598c68` (ergänzt N144):** Neue Kit-Lücken für alle vier Fälle (`M2` Hungerzähler, `M3-A` Schlaf-Gate `0x2e26`, `M3-B` in `cont-grid.ts:124` explizit als unmodelliert dokumentiert, `K17` fehlender `FRISE.IO L_00ae6/L_00c12`-Räumungshandler).

### 5.4dt **KORREKTUR** — Nachtrag 156 – Ishar 2: Statische Klärung `P18`/`P19` (`81..110`) & `P11`-Hitbox (Quesh)

Bericht: `docs/reconstruction/grok-reports/quesh/ishar2-p18-p19-analysis.md`. **KORREKTUR zu N132 (`§5.4cv`), N142 (`§5.4df`), N144 (`§5.4dh`), N148 (`§5.4dl`) und N150 (`§5.4dn`)** (rein statische Bytecode-Analyse von `OBJET.IO`, `SOURIS.IO`, `AFFOBJ.IO`, `PARAM.IO`; keine neuen Emulator-Läufe):

- **known — KORREKTUR `DEV-N01` (N144 & N148): Pickup-Bereich ist `1..7, 9..80`, NICHT `1..110`:** `AFFOBJ.IO` iteriert zwar bis `110`, aber **`OBJET.IO` (`51ec1fdf24be`) hat keinen einzigen Zweig und keine Pickup-Form (`0x0200 | id`) für `8` und `81..110`** (endet bei `0x00a74: csleep`), und `PARAM.IO` legt Welt-Items nur bis `74` (+ Szenen-IDs `154/155/159`) an. Das Nicht-Aufheben von `81..110` ist **reguläres Originalverhalten**.
- **known — Hinweis für Codex:** Das Kit darf Welt-IDs **`81..110` NICHT aufhebbar machen** — dies ist originalgetreu. Nur **`1..7` und `9..80`** sind reguläre Boden-Pickups.
- **known — KORREKTUR `P18`/`P19` (N132/N142) & Coverage (N150):** `P18` (`81`) und `P19` (`110`) sind **Negativ-/Grenzproben mit `0` Fachwrites** (Gegenprobe: `id = 80` als letzte implementierte ID). Hoths Beobachtung in **N154 (`§5.4dr`: `0` Fachwrites, Boden bleibt belegt)** ist damit nativ als **konsistentes Originalverhalten** zu werten. In der Abdeckung (**N150**) sind damit **`P6`, `P9`, `P11`, `P13`, `P18`, `P19` und `P26` sämtlich nativ** (`G01`-`3a`/`3b` komplett).
- **known — `P11` (ID `30`) Hitbox belegt:** `OBJET.IO L_004db` (`cput 232`, `cforme 59`, `@0x10396`) ergibt Bildschirm-Box **`x ∈ [120, 137]`, `y ∈ [109, 128]`** (`18 × 20 px`). Die Frontzellenmitte `(128, 118)` liegt exakt mittig darin (ebenso Hoths Treffer `(122, 112)`); eine erhöhte Hitbox liegt nicht vor.

### 5.4du Nachtrag 157 – Ishar 2: Native Verifikation Bündel `6b` (`W23`, `W24`, `D12`) & Bündel `6d` (`K6`) (Alderaan, Welle 27)

Bericht: `docs/reconstruction/grok-reports/alderaan/wave27-bundle6b-6d.md`. **Ishar 2 nativ (DOSBox-X `2025.02.01`, alle Läufe mit Patch, Reloads `WSYAAR`/`WSYBAR` mit `0` Fachwrites, `311/311` Originaldateien bitidentisch)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt Bündel `6b` nativ ab (`W24-B` nur statisch) und ergänzt das Abweichungsregister N144 (`§5.4dh`):**

- **known nativ – Bündel `6b` geschlossen (`W23`, `W24-A`, `D12` + `D12`-Gegenprobe):**
  - **`W23` (`mat 69` positiv):** Code `3` schreibt exakt `Save 107: 0 -> 3` (erster freier Slot in `MAIN 0x50ae`, `Save 106` bleibt `2`, `108..110` bleiben `0`) + 4-Feld-Drop auf `(r_0, c_0, map=4, dir_0)`, Cursor `0`.
  - **`W24-A` & `D12`:** Fremdcode `9` auf `mat 69` erzeugt **0 Fachwrites** (`Save 106..110`, `World[9]` und Nachbar-Sentinels `World[10]` unverändert; `SOURIS.IO 0x008cb -> L_00a1b` überspringt den Boden-Drop).
  - **`W24-B` (statisch `known`, nativ `unknown`) & `D12`-Gegenprobe (`known`):** Bei `Save 106..110 = [2..6]` schließt `DRUIDE4.IO 0x0009b..0x000fb` die Sockel-Phase bereits beim Laden ab (`Save 83: 0 -> 1`) und entfernt `mat 69` vor jedem Klick; der anschließende Klick auf dieselbe Zelle `(r_0, c_0)` droppt regulär auf `World[3]` und belegt damit die **`D12`-Gegenprobe** (nur aktives `mat 69` sperrt den Boden-Drop).
- **statisch `known` / nativ `unknown` – `K6` (`TAVERNE.IO` `t = 14`, Nachprobe freigegeben):** Das installierte DOSBox-X-Binary (`2025.02.01`) ist ohne einkompilierten Debugger (`C_DEBUG`) gebaut; Weg B ist ausgeschlossen, daher sauber abgebrochen. **Freigegeben ist eine Nachprobe mit einem lokalen DOSBox-X-Debug-Build (Weg A, Laufzeit-Eingriff im Protokoll gekennzeichnet).**
- **Kit-Abgleich `d4fa01598c68` (ergänzt N144):** Neue Kit-Lücken für **Sockel `mat 69` / `MAIN 0x50ae`** (`W23/W24/D12`) und **Taverne Schlafen (`odirb(0x12) == 3`)** (`K6`, `original-tavern.ts` / `playtest.tsx:1343` kennen nur Lauschen und Essen).

### 5.4dv Nachtrag 158 – Ishar 2: Native Verifikation Bündel `6a` (`D13`, `W11`, `H4`), `B7-T7` & `P13`-Zwischenstand (Hoth, Welle 25)

Bericht: `docs/reconstruction/grok-reports/hoth/wave25-bundle6a-b7.md`. **Ishar 2 nativ (DOSBox-X `2025.02.01`, alle Läufe mit Patch, alle `N -> R`-Reloads mit `0` Fachwrites, `311/311` Originaldateien hash-identisch; `P_ware`, `B_menge` und `G_bank` symbolisch)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt Bündel `6a` und `B7-T7` nativ auf `known` ab und ergänzt das Abweichungsregister N144 (`§5.4dh`):**

- **known nativ – Bündel `6a` geschlossen (`D13`, `W11`, `H4`):**
  - **`D13`:** Drop positiver ID `111` auf Frontzelle schreibt `Save 447 = r_f, 647 = c_f, 847 = 1, 8150 = facing`, `Inv[c0, s0]: 111 -> 0`; Gegenprobe: kein klickbares Boden-Sprite.
  - **`W11`:** `-18` auf friedlichen Nicht-Typ-`30`-Akteur bei Distanz `0` ergibt `0` Fachwrites (`Save 76..77` bleibt `0`, `-18` bleibt erhalten; `Save 7577: 0 -> L_val` per Kontroll-Ladelauf als Ladeeffekt getrennt).
  - **`H4`:** Händler-Kauf Stapel `-50` (`q = B_menge`) schreibt `Save 1036..1037: 0 -> -50`, `Save 7638: 0 -> B_menge` (übrige Stapel `0`), Gold `c0` exakt um `P_ware` verringert.
- **known nativ – `B7-T7` geschlossen (`+G_bank`):** Vorwärtsschritt auf Sondereingangszelle (`facing = 4`) schreibt `Save 88..89: 0 -> 1`, erhöht Gold-Tausender `c0` um `+G_bank`, Meldung sichtbar. Gegenprobe (`Save 88..89 == 1`): `0` Fachwrites nativ `known` (direkte Gate-Auslösung `suspected`).
- **unknown – `P13`-Zwischenstand (`Save 14..17 = (10, 0)` vor Porträt-Drop):** Bleibt offen, bis ein DOSBox-X-Debug-Build vorliegt (kein Debugger in der eigenen Instanz).
- **Kit-Abgleich `d4fa01598c68` (ergänzt N144):** **`D13`** (`dropOriginalGround` nur `[9, 10]`) und **`B7`** (Bank-Sondereingang `-54` mit `Save 88..89` / `+G_bank`) sind neue Kit-Lücken; **`H4` ist konform** (`receiveOriginalPurchase` addiert Sortimentsmenge auf `7629 + (code + 59) = 7638` und zieht Preis ab).

### 5.4dw Nachtrag 159 – Ishar 2: Native Verifikation `K6` (Debug-Build / Laufzeit-Eingriff) & `W24-B` (Alderaan, Welle 28)

Bericht: `docs/reconstruction/grok-reports/alderaan/wave28-k6-w24b.md`. **Ishar 2 nativ (lokaler DOSBox-X-Debug-Build `2025.02.01`, `--enable-debug=heavy` — lokales Werkzeug, nicht committet; alle Reloads `N -> R` mit `0` Fachwrites, `311/311` Originaldateien bitidentisch; Gold/Preise rein symbolisch)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt `K6` und `W24-B` nativ auf `known` ab — damit ist Bündel `6` bis auf `6c` vollständig — und ergänzt das Abweichungsregister N144 (`§5.4dh`):**

- **known nativ (`K6`, mit Laufzeit-Eingriff per Weg A):** Über `SM 1F00:0006 0E` (`TAVERNE.odirb(0x0c) = 14`) wurde das unnormalisierte Preispaar **`(1, P_E >= 1000)`** (`TAVERNE.IO 0x001cd` zieht nur einmal `1000` ab) direkt im RAM bestätigt. Bei `G_start = (2, E_0) < P_rast_14` lässt Gate `0x00239` durch (`1 < 2`) und leert `c0`-Gold vollständig (`(2, E_0) -> (0, 0)` mit unbezahltem Fehlbetrag; Rast ausgeführt). Zwei Gegenproben bestätigt: (A) `T_party == 1` (`(1, E_max)`) → Ablehnung `-21` (`0` Gold-Writes); (B) `t = 13` (`0D`) → normalisiertes `(1, P_E_13 < 1000)`, positives Restgold `Δ_rest = G_start - P_rast_13`.
- **known nativ (`W24-B`, Sockel `mat 69` Abschluss-Phase):** Übergang `4-von-5 -> 5-von-5` (`Save 106..110 = [2,3,4,5,0]` + Code `6`) schreibt `Save 110: 0 -> 6`, setzt **`Save 83: 0 -> 1`** (`MAIN 0x50b4`), räumt über **`DRUIDE4.IO L_001d9`** `WorldMap[2..6]` (`Save 738..742 -> 0`) und entfernt `mat 69` unmittelbar zur Laufzeit. Gegenprobe `3-von-5 -> 4-von-5` behält `Save 83 == 0`, `WorldMap[5] = 4` und aktives `mat 69`.
- **Kit-Abgleich `d4fa01598c68` (ergänzt N144):** Neue Kit-Lücken für **Tavernen-Schlafen (`odirb(0x12) == 3`) samt `t = 14`-Quirk** (`original-tavern.ts` deckt nur Mahlzeiten ab und wirft bei unnormalisiertem Restwort) sowie **Sockel-Abschluss `mat 69` (`Save 106..110`, `Save 83`, `DRUIDE4.IO L_001d9`)**.

### 5.4dx Nachtrag 160 – Ishar 2: Native Messung `P13`-Zwischenstand (Speicherlese-Zugriff) (Alderaan, Welle 29)

Bericht: `docs/reconstruction/grok-reports/alderaan/wave29-p13-intermediate.md`. **Ishar 2 nativ (DOSBox-X-Debug-Build `2025.02.01`, reiner Speicherlese-Zugriff ohne schreibenden Eingriff, alle Reloads `N -> R` mit `0` Fachwrites, `311/311` Originaldateien bitidentisch; Gold symbolisch `(T_pick, E_pick)`)** gegen statischen Kit-Abgleich `d4fa01598c68` (keine native Kit-Abnahme). **Schließt `P13` nun vollständig inkl. Zwischenstand nativ auf `known` ab und bestätigt `DEV-S03` (`-10` vs. `id === 10`):**

- **known nativ – `P13`-Zwischenstand & Endzustand vollständig belegt:** Nach Aufnahme von Welt-ID `60` auf der Frontzelle stehen im Live-RAM exakt **`MAIN 0x2d16 = -10`** (Cursor) und **`MAIN 0x4c94/0x4c96` (`Save 14..17`) `= (T_pick, E_pick)`** (entspricht dem `OBJET.IO`-Bytecode `0x00822..0x0082e`), während `c0`-Gold noch unverändert ist. Nach Porträt-Drop auf `c0` erhöht `FRISE.IO L_04825..0x0486f` `c0`-Gold-Tausender um **`+T_pick`** und setzt `Save 14..17` auf `(0, 0)` zurück (`Save 396/596/796 -> 0`, `0` Inventar-/Stapel-Writes).
- **known nativ – Gegenprobe Welt-ID `9` (Nicht-Gold):** `MAIN 0x2d16 = 9`, `MAIN 0x4c94/0x4c96` bleibt `(0, 0)`, Ablage in `c0 bp[0]` (`0` Gold-Writes).
- **Kit-Abgleich `d4fa01598c68` (`DEV-S03` bestätigt):** `original-ground-runtime.ts` beschränkt Anzeige/Drop/Pickup auf `[9, 10]` und befüllt `Save 14..17` beim Pickup nicht; `originalPortraitItemDestination` (`original-inventory-runtime.ts:13`) und `playtest.tsx:991` prüfen strikt `id === 10` statt `-10` / `abs(id) === 10`.

### 5.5 Danach

- Save-Map Ishar 1 komplett in `save-maps.ts`:
  - `minLength` ist 5216.
  - Level liegt bei `738+c`, Psi bei `768+c`, Rasse bei `733+c`.
  - Details stehen im Bericht `HOTH_GESAMTBILD_KIT_ABWEICHUNGEN`.
- Taverne und Party Ishar 1 (TV01–TV10, PA03–PA11).

## 6. CONT-Formate

- **Ishar 1:**
  - `CONT1..6.FIC` sind ungepackt: 54×90 Zellen zu je 1 Byte signed, Index `x·90+y`, gelesen ab Datei-Offset 0. `0x0080` und `0x234a` sind RAM-Puffer.
  - Die Zonen 1–6 laden CONT1–6, die Zonen 12–15 laden CONT2–5.
  - MAIN-Module: 1/3/4 PLAINE, 2/5 Wald, 6 TEMPLE, 12/15 Höhle, 13/14 VILLE.
- **Ishar 2:** CONT ist 60×180. Layer B liegt bei `5400+r·60+c`.
- **Sprites:** Index in die .IO-Ressourcentabelle; Kompositformat `0xFF` (`io-komposit-format`).

## 7. Offene Punkte

1. Der Outdoor-Renderer für Ishar 1 ist nicht fertig (suspected).
2. Die Sprite-Indizes für VILLE und TEMPLE sind unknown. Für MCAVE sind sie bekannt.
3. Die Bedeutung der Zellwerte 78–81 ist unknown.
4. Alderaan T1 ist blockiert, weil Monster die Route versperren.
5. Alderaan T6 mit Item: Das Spiel fror zweimal ein, der Punkt ist offen. T6 mit Patch ist geklärt: Die Tür wird geschlossen gezeichnet und der Schritt blockiert.
6. Quesh muss SG06 in seinen Verträgen nachtragen. SG04 ist known.
7. Hoth braucht weitere Tests, unter anderem den Zonenwechsel in Ishar 2 mit Wandermonstern im Lauf und die Kauf-Diff beim Gold.
8. Die Kit-Probe muss gegen die 250 Vektoren neu laufen.

## 8. Wiederaufnahme

- Die Arbeit ruht seit 2026-11-03. Neue Lieferungen kommen als Nachtrag 27 ff. auf `grok/reports-2026-10-18`, jeweils nach strenger Prüfung gegen die Public/Private-Grenze.
- Fixtures-Updates kommen auf `grok/hoth-contract-fixtures`.
- Die Originaldateien waren beim letzten Abgleich hash-identisch (311 Dateien).
