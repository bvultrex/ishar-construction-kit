# Ishar 2 – Priorisiertes Kit-Lückenregister (Konsolidierung für Codex)

Stand: rein statische Konsolidierung ohne neue Forschung, ohne Produktänderungen und ohne Emulator-Läufe. Alle Verweise beziehen sich auf den aktuellen Remote-Stand von `origin/workbench/playable-slice` (**Commit `d4fa015`**) und `origin/grok/reports-2026-10-18` (**Commit `c7a1e8d`**); der lokale Clone-`HEAD` bleibt unverändert auf `bb42748`. Keine Originalwerte, keine Item-, Akteur- oder Figurennamen.

---

## 1. Branch-Abgleich (`origin/workbench/playable-slice`)

- **Aktueller Commit:** **`d4fa015`** (`Add original formation grid with browser persistence`)
- **Neuer als `d4fa015`?** **Nein** (`git log d4fa015..origin/workbench/playable-slice` ist leer).
- **Konsequenz für N127, N131, N132 (`objet-pickup-test-contract.md`) und N133 (`world-trigger-test-contract.md`):** Alle dort gegen `d4fa015` festgestellten Kit-Lücken gelten unverändert weiter.
- **Berichts-Branch (`origin/grok/reports-2026-10-18`):** `c7a1e8d` (inkl. N131 `048cf6c`, N132 `c7a1e8d`).

---

## 2. Bereits umgesetzte Verträge (keine doppelte Arbeit)

Folgende Ishar-2-Verträge sind auf `origin/workbench/playable-slice` bis `d4fa015` bereits umgesetzt und per `git log`/`git show` im Quelltext verifiziert (**Status: `vorhanden`**):

| Ref | Fachregel / Bereich | Commit(s) | Kit-Datei:Zeilen (`d4fa015`) | Quell-Nachtrag & Testvertrag |
|---|---|---|---|---|
| `R01` | Waffentransfer & Zweihand-Reservierung (`-125`), Rüstungs-Wrap `& 255` | `97a7367` | `src/lib/ishar/original-inventory-runtime.ts:31,42-63`; `src/lib/ishar/original-weapon-profile.ts` | N123, N131 (nativ `known`) |
| `R02` | Stapel-Hand-Transfer (`-59..-49`, Cap `10`/`20`), Single-Stack-Pickup, Write-Reihenfolge bei `-125` | `c3df950`, `e6b463e`, `83852b4`, `0aa3c12` | `src/lib/ishar/original-stack-runtime.ts:1-29`; `src/lib/ishar/original-hand-runtime.ts:50-65` | N127 (`P24–P25`, nativ `known`) |
| `R03` | Ausrüstungsslot `12` (`-89..-82`, Code `+1` / `-1`, Rüstung `& 255`) | `83d51c0`, `324043d` | `src/lib/ishar/original-equipment-runtime.ts:1-25` | N59, Slot-12-Bericht (nativ `known`) |
| `R04` | Händler Buy-Only-Scope & Basis-Kaufpfad | `1e1948e` | `src/lib/ishar/original-commerce.ts:1-45`; `src/lib/ishar/original-merchants.ts:1-43` | N65, N70 (nativ `known`) |
| `R05` | Taverne Mahlzeit, Mehrzahler-Ablauf & Lauschen | `05e2a02`, `a55cdc3`, `d5f3e99`, `7aa9e34`, `0c414d6`, `f2a77b9` | `src/lib/ishar/original-tavern.ts:1-86`; `src/lib/ishar/original-tavern-dialogue.ts` | N63, N118 (nativ `known`) |
| `R06` | **D1** (Nicht-Stapel-Tausch auf Code `16`), **D2** (`-125`-Freigabe Gegenhand), Code-`16`-Zulassung & Zutaten-Zugabe (`Save 10/12`) | `f2a77b9`, `da466ac`, `6e4ee7c` | `src/lib/ishar/original-hand-runtime.ts:26-37`; `src/lib/ishar/original-inventory-runtime.ts:6` | N69, N102 (`U1–U9, U11–U13`), N123 (nativ `known`) |
| `R07` | **U10** Rucksack-Direktablage/-Tausch `0..8` (inkl. Code-`16`-Zugabe im Rucksack) | `78326d8` | `src/lib/ishar/original-hand-runtime.ts:16-47`; `src/routes/playtest.tsx:975,1330` | N96, N102 (`U10`, nativ `known`) |
| `R08` | Formationsgitter (`Save 7111..7135`, `col*5 + row`, Entnahme/Tausch) | `d4fa015` | `src/lib/ishar/original-formation.ts:1-34`; `src/routes/playtest.tsx:1007` | N99 (nativ `known`) |

---

## 3. Offenes Kit-Lückenregister (`G01–G21`, Stand `d4fa015`)

Geordnet nach dem Ziel-Fluss: **Domäne A (Item-Fluss) → Domäne B (Welt) → Domäne C (NPC/Handel)**.

### Domäne A: Item-Fluss (Cursor / Stapel / Transfer / Pickup / Drop / Use / Alchemie / Code `16`)

| ID | Fachregel | Quell-Nachtrag | Kit-Datei:Zeilen (`d4fa015`) | Status | Evidenz | Testvertrag |
|---|---|---|---|---|---|---|
| `G01` | Boden-Pickup über `[9, 10]`/`map === 1` hinaus (`1..110`) inkl. `OBJET.IO`-Konvertierung (`61..80` `oprnd` `-90`/`-49`, `25 -> -57`, `1/11..15/30..34`, `35..60 -> -10` + `Save 14/16`) | N105, N127, N132 | `src/lib/ishar/original-ground-runtime.ts:8-34` (Z. 10–12, 19, 22, 29, 32); `src/routes/playtest.tsx:1025-1038` (Z. 1031–1032) | **`abweichend`** | nativ (N127, `SW-GND5–7`) + statisch (N105) | `P1–P26` (N132) |
| `G02` | Boden-Drop über `[9, 10]`/`map === 1` hinaus (Code `16`, Codes `17..22`, `map != 1` auf aktueller Zelle `(r, c)`) | N67, N95, N100 | `src/lib/ishar/original-ground-runtime.ts:39-49` (Z. 40); `src/routes/playtest.tsx:957,1310` | **`abweichend`** | nativ (N67, N100) | `SW-GND1–7` (N95/N100) |
| `G03` | Inventar-Benutzen / Verbrauchen (`FRISE L_03ccf`, `L_03e06`: Stapel-Konsum, Heil-/Nahrungs-Effekte, Code-`16`-Verbrauch mit `Save 10/12 -> 0`) | N71, N75, N76, N78 | `src/routes/playtest.tsx` (kein Mund-/Benutzen-Trigger); `src/lib/ishar/` (kein Modul) | **`fehlt`** | nativ (N75, N76, N78) | N71 / N75 / N76 / N78 |
| `G04` | Code-`16` zweistufiges Verwerfen & Alchemie-Rezept-Auswertung (`Save 10..13` → Trank-Wirkung) | N67, N89, N93, N94 | `src/lib/ishar/original-hand-runtime.ts:26-37` (nur Zugabe, keine Auswertung); `src/routes/playtest.tsx` | **`fehlt`** | nativ (N67, N93, N94) | N89 / N93 / N94 |
| `G05` | Ausrüstungsplätze `11`, `13`, `14` inkl. Band-Umleitung, Slot-`13`/`-49`-Tausch & Zulassung von Code `-31` | N59, N64, N66, N73 | `src/lib/ishar/original-equipment-runtime.ts:3-4,11,19` (nur Slot `12`); `src/lib/ishar/original-inventory-runtime.ts:6` (ohne `-31`); `src/routes/playtest.tsx:1300` (blendet `11, 13, 14` aus) | **`abweichend`** | nativ (N64, N66, N73) | N59 / N64 / N66 / N73 |
| `G06` | Party-Gold-Transfer zwischen Figuren (`FRISE 0x04329..0x04474`, `signed16`-Überlauf ohne Clamp, Nullbetrag = 0 Writes, Selbst-Transfer = Netto 0) | N104 | `src/lib/ishar/original-commerce.ts` / `src/routes/playtest.tsx` (kein Party-Transfer-Pfad) | **`fehlt`** | nativ (N104) | `GLDA–GLDG` (N104) |
| `G07` | Porträt-Drop-Empfang außerhalb `[9, 10]` (z. B. `-10` Gold-Gutschrift nach `35..60`-Pickup, vollständige Ziel-Weiche) | N92, N97, N105 | `src/lib/ishar/original-ground-runtime.ts:51-74` (Z. 52); `src/lib/ishar/original-inventory-runtime.ts:12-16`; `src/routes/playtest.tsx:1000` | **`abweichend`** | nativ (N97) + statisch (N92, N105) | N92 / N97 / `P12–P13` |

### Domäne B: Welt (Trigger / Türen / Bewegung / Uhr / Magie)

| ID | Fachregel | Quell-Nachtrag | Kit-Datei:Zeilen (`d4fa015`) | Status | Evidenz | Testvertrag |
|---|---|---|---|---|---|---|
| `G08` | Türformen T1–T3 (`-17/66 -> Save 7389`, `-21/67 -> Save 7410`, `-22/68 + Save 80..81 == 1 -> Save 7411`, kein Item-Verbrauch) | N98, N131, N133 | `src/lib/ishar/door-mechanics.ts:92-103` (`useOnDoorForm`); `src/routes/playtest.tsx:38` (nicht importiert, keine Save-Writes) | **`Helper unverdrahtet`** | nativ (N131) | `W1–W7` (N133) |
| `G09` | Nischen-Ablage/-Entnahme (`17..22` auf `map == 5`, `A ∈ {78,79}`, `B ∈ -59..-11` → `Save 7431 + |B| - 10`) | N98, N113, N133 | `src/lib/ishar/door-mechanics.ts:63-73` (`nicheObject`); `src/lib/ishar/original-ground-runtime.ts:19,22,40,52`; `src/routes/playtest.tsx:38` | **`Helper unverdrahtet`** | nativ (N113) | `W20–W22` (N133) |
| `G10` | Zell-Trigger T5 (`B == 71`, `facing == 4`, `-19` → `Save 7442/7392`) & T6 (`B == 89`, `-20`) | N98, N113, N133 | gesamtes `src/` (kein Modul, kein Dispatcher in `playtest.tsx`) | **`fehlt`** | nativ (N113; T5 o. Sz. `35` & T6-Folge `pending`) | `W12–W16` (N133) |
| `G11` | Szenen-Trigger T7 (`Save 18..19 == 9`, `Save 36..37 == -1`, `-14` → `Save 36..37 = 1`) | N98, N113, N133 | gesamtes `src/` | **`fehlt`** | nativ (N113) | `W17–W18` (N133) |
| `G12` | Akteur-Übergabe Typ `30` (`SOURIS L_00b06`: `-18 -> Save 77=1`, `-27/-28/-29 -> Save 77=2`, Quirk stille Löschung `< -9`) & Typ `41` (`L_007c6`: Code `16` + `(2100,1000) -> (0,0)`, `Save 79=1`) | N98, N113, N133 | `src/lib/ishar/original-actor-signal.ts:1-60` (deckt nur `EATT.IO`, kein `SOURIS.IO`, keine Save-Writes) | **`fehlt`** | nativ (N113) | `W8–W11, W19` (N133) |
| `G13` | Sockel `mat 69` (`2..6 -> Save 106..110` + 4-Feld-Drop) & Szenenmodus `L_00c3e` (`0x4aa0 == 1`: `9/100 -> Save 20=3`, `-15/101 -> Save 32=1`) | N98, N133 | gesamtes `src/` | **`fehlt`** | statisch (N98) | `W23–W27` (N133) |
| `G14` | Bewegung, Spieluhr, Hunger & passive Regeneration (`GERDEP.IO` / `TIMDEP.IO`) | N101 | gesamtes `src/` (keine Save-gekoppelte Zeit-/Hunger-Fortschreibung) | **`fehlt`** | statisch (N101) | N101 |
| `G15` | Zauberbuch, Heil-/Kur-/Wiederbelebungs- & Buff-Zauber (`GESORT.IO`) inkl. Statusliste & Gift-Tick-Tod | N86, N87, N90, N91 | gesamtes `src/` | **`fehlt`** | nativ (N87, N90, N91) | N86 / N87 / N90 / N91 |

### Domäne C: NPC / Handel (Taverne / Händler / Tempel / Bank / Party)

| ID | Fachregel | Quell-Nachtrag | Kit-Datei:Zeilen (`d4fa015`) | Status | Evidenz | Testvertrag |
|---|---|---|---|---|---|---|
| `G16` | Taverne Schlafen / Rasten (`TAVERNE.IO`: Zeitfortschreibung, Regeneration, Bezahlung, Randfälle) | N74, N79, N81 | `src/lib/ishar/original-tavern.ts:1-86` (deckt nur Mahlzeit/Mehrzahler ab) | **`fehlt`** | nativ (N79, N81) | N74 / N79 / N81 |
| `G17` | Taverne & `FRISE.IO` Rekrutierung (Abstimmung, Beziehungen, freier Party-Slot) | N77, N82 | `src/lib/ishar/original-tavern.ts` / `src/routes/playtest.tsx` | **`fehlt`** | nativ (N82) | N77 / N82 |
| `G18` | Party-Entlassung, Slot-Löschung & Mord/Zweistufen-Tod (`FRISE.IO`) | N80, N84, N85 | gesamtes `src/` | **`fehlt`** | nativ (N84, N85) | N80 / N84 / N85 |
| `G19` | Händler-Handel (`MARCHAND.IO`: vollständige Kauf-/Preis- & Ablehnungspfade über den minimalen Buy-Only-Slice hinaus) | N65, N70 | `src/lib/ishar/original-commerce.ts:1-45`; `src/lib/ishar/original-merchants.ts:1-43` | **`abweichend`** | nativ (N70) | N65 / N70 |
| `G20` | Tempel-Dienste (`VTEMPLE.IO`: Heilung, Entgiftung, Wiederbelebung) & `PPECHAP.IO` | N83, N88 | gesamtes `src/` | **`fehlt`** | nativ (N88) | N83 / N88 |
| `G21` | Bank-Dienst (`PP3BAN.IO`: Ein-/Auszahlung inkl. Quirks Q1 und Q3 `50.000`-Clamp) | N68, N72 | gesamtes `src/` | **`fehlt`** | nativ (N72) | N68 / N72 |

---

## 4. Mengenbilanz nach Status (`d4fa015`)

| Status | Anzahl | Einträge |
|---|---:|---|
| **`vorhanden`** (bereits umgesetzt) | **8** | `R01–R08` (`97a7367`, `c3df950`/`83852b4`, `83d51c0`, `1e1948e`, `0c414d6`/`f2a77b9`, `da466ac`, `78326d8`, `d4fa015`) |
| **`abweichend`** (offene Lücke) | **5** | `G01`, `G02`, `G05`, `G07`, `G19` |
| **`Helper unverdrahtet`** (offene Lücke) | **2** | `G08`, `G09` |
| **`fehlt`** (offene Lücke) | **14** | `G03`, `G04`, `G06`, `G10`, `G11`, `G12`, `G13`, `G14`, `G15`, `G16`, `G17`, `G18`, `G20`, `G21` |
| **Gesamt offene Lücken** | **21** | `G01–G21` |

---

## 5. Top-10-Priorisierung & Abhängigkeiten (Item-Fluss → Welt → NPC/Handel)

| Prio | ID | Thema | Abhängigkeiten | Begründung |
|---:|---|---|---|---|
| **1** | `G01` | Boden-Pickup (`1..110` + `OBJET.IO`-Konvertierung, `P1–P26`) | baut auf `R02`/`R06`/`R07` auf | Öffnet den gesamten Item-Fluss vom Boden in Cursor/Inventar/Stapel; nativ abgesichert (N127). |
| **2** | `G02` | Boden-Drop (`1..110`, Code `16`, `map != 1` auf `(r, c)`) | parallel zu `G01` | Voraussetzung für Nische (`G09`), Sockel (`G13`) und Code-`16`-Zyklus (`G04`). |
| **3** | `G05` | Ausrüstungsplätze `11`, `13`, `14` + Code `-31` | baut auf `R01`/`R03` auf | Komplettiert alle 15 Inventar-/Ausrüstungsslots im Charakterblatt; vollständig nativ belegt (N64, N66, N73). |
| **4** | `G03` | Inventar-Benutzen / Verbrauchen (`L_03ccf`, `L_03e06`) | baut auf `R02`/`R06` auf | Kern-Schleife für Stapel- und Code-`16`-Verbrauch; nativ belegt (N75, N76, N78). |
| **5** | `G04` | Code-`16`-Verwerfen & Alchemie-Rezept-Auswertung | hängt an `G02` + `G03` | Schließt den gesamten Alchemie-Zyklus nach `da466ac`/`78326d8`. |
| **6** | `G06` | Party-Gold-Transfer (`signed16` ohne Clamp) | nutzt `original-commerce.ts` | Grundlage für alle nachgelagerten Zahlungs- und NPC-Dienste (`G16`, `G19–G21`). |
| **7** | `G08` | Türformen T1–T3 (`useOnDoorForm` + `Save 7389/7410/7411`, `Save 80..81`) | keine Vorbedingung (`Helper unverdrahtet`) | Direkt verdrahtbar, komplett nativ belegt (`W1–W7`, N131). |
| **8** | `G09` | Nische `17..22` (`nicheObject` + `map == 5` Drop/Pickup) | hängt an `G01` + `G02` | Helper existiert bereits, nativ belegt (`W20–W22`, N113). |
| **9** | `G10–G12` | Welt-Trigger T5/T6/T7 + Akteur Typ `30`/`41` (`W8–W19`) | hängt an negativem Cursor-Dispatcher in `playtest.tsx` | Schließt die nativ belegten `SOURIS.IO`-Welt-Trigger (T5 o. Sz. `35` & T6-Folge bleiben `pending`). |
| **10** | `G16–G18` | Taverne Schlafen/Rekrutieren & Party-Entlassung | hängt an `R05` + `G06` | Komplettiert den Tavernen- und Party-Lebenszyklus (`original-tavern.ts` bereits vorhanden). |

*(Danach nachgelagert: `G07` Porträt-Sonderziele, `G13` Sockel/Szenenmodus, `G14` Bewegung/Uhr/Hunger, `G15` Magie/Status/Gift, `G19–G21` Händler-Restpfade, Tempel, Bank.)*
