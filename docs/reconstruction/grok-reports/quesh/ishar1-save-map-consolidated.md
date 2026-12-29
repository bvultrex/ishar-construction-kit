# Ishar 1 — Konsolidierte Save-Map (5216 Bytes) & Konsistenzprüfung (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`MAIN.IO` `27c5834de005`, Save-Sequenz `0x4816..0x4a1b`, exakt `107` Einträge / `5216` Bytes; `FRISE.IO` `3bd158963fda`; `GEREN.IO` `60405e4537ab`; `STAGE.IO` `1b5f4b5ce722`; `MARCHAND.IO`; `ITAVERNE.IO`; `GERDEP.IO`).
- **Art des Berichts:** Reine Konsolidierung bestehender statischer Ishar-1-Verträge (Nachträge `103` und `106–117`) gegen die `MAIN.IO`-Save-Sequenz — keine neue Forschung, keine Produktcode-Änderung, strikte **Ishar-1-SAV-Schreibsperre**.
- **Evidenzregeln:** Bestehende Labels (`known`/`suspected`/`unknown`) wurden übernommen und nicht hochgestuft; bei Konflikten gilt das schwächere Label bis zur Code-Auflösung. Keine Originalwerte, Namen, Klassen-IDs, Preise oder Stammdaten.

## 0. Zuordnung der Nachträge (`103`, `106–117`)

| Nachtrag | Vertrag / Dokument | Zuordnung |
|---|---|---|
| **N103** | `ishar1-inventory-contract.md` (Inventar-Layout, Hände/Ausrüstung, Stapel) | eindeutig (Commit `cf3123d`) |
| **N106** | `ishar1-ground-drop-pickup-contract.md` (Bodenablage und Aufheben) | eindeutig (Commit `90765b1`) |
| **N107** | `ishar1-item-use-contract.md` (Gegenstände benutzen/verbrauchen) | eindeutig (Commit `9eb5de1`) |
| **N108** | `ishar1-transfer-stack-contract.md` (Porträt-Transfer & Stapel-Merge) | eindeutig (Commit `2ada233`) |
| **N109** | `ishar1-merchant-contract.md` (Händler und Handel) | eindeutig (Commit `dbe0f3d`) |
| **N110** | `ishar1-tavern-contract.md` (Taverne: Essen, Schlafen, Rekrutierung) | eindeutig (Commit `13f14ec`) |
| **N111** | `ishar1-movement-clock-death-contract.md` (Bewegung, Uhr, Hunger, Gift, Tod) | eindeutig (Commit `2a03c4e`) |
| **N112** | `ishar1-world-item-use-contract.md` (Item-auf-Welt, Türen, Schlüssel) | eindeutig (Commit `b494b87`) |
| **N113** | *(kein eigener Ishar-1-Save-Vertrag; Commit `958e93c` betrifft native Welt-Item-Prüfungen)* | offen / kein Ishar-1-Save-Nachtrag |
| **N114** | `ishar1-party-recruit-contract.md` (Aufnahme, Entlassung, Abstimmung) | eindeutig (Commit `948e2f6`) |
| **N115** | `ishar1-relations-contract.md` (Beziehungsmatrix `Save 4003`) | eindeutig (Commit `3f71127`) |
| **N116** | `ishar1-spells-contract.md` (Zauber: Erlernen und Wirken) | eindeutig (Commit `8a9e2ee`) |
| **N117** | `ishar1-combat-loot-contract.md` (Item-Fluss bei Kampf und Beute) | eindeutig (lokaler Abschlussbericht, noch nicht im Reports-Branch) |

---

## 1. Vollständige Ishar-1-Save-Map (`5216` Bytes, `107` Einträge)

16-Bit-Skalare (`0x75`) sind `BE16`; Block-Arrays (`0x78`) werden 1:1 in `MAIN`-Reihenfolge geschrieben (2-Byte-Elemente `BE16`).

| # | Save-Offset | MAIN | Breite | Typ | Bedeutung | Schreibende Pfade | Lesende Pfade | Quelle | Evidenz |
|---:|---|---|---:|---|---|---|---|---|---|
| 0 | `0..1` | `0x421f` | 2 | BE16 | Skalar 0x421f (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 1 | `2..3` | `0x137c` | 2 | BE16 | Party-X-Koordinate | GERDEP/FRISE/PARAM | GERDEP/FRISE/DPLT | N111 | `known` |
| 2 | `4..5` | `0x137d` | 2 | BE16 | Party-Y-Koordinate | GERDEP/FRISE/PARAM | GERDEP/FRISE/DPLT | N111 | `known` |
| 3 | `6..7` | `0x137e` | 2 | BE16 | Party-Blickrichtung (0..3) | GERDEP/FRISE/PARAM | GERDEP/FRISE/DPLT | N111 | `known` |
| 4 | `8..9` | `0x1508` | 2 | BE16 | Aktuelle Weltzone / Karte | GERDEP/FRISE/PARAM | FRISE/GEREN/DPLT | N106, N111, N117 | `known` |
| 5 | `10..11` | `0x3e54` | 2 | BE16 | Skalar 0x3e54 (Tages-/Uhrenstatus) | FRISE/PARAM | FRISE/MAIN | N111 | `suspected` |
| 6 | `12..13` | `0x3e56` | 2 | BE16 | Skalar 0x3e56 (Tages-/Uhrenstatus) | FRISE/PARAM | FRISE/MAIN | N111 | `suspected` |
| 7 | `14..15` | `0x3f0c` | 2 | BE16 | Gold-Beute-Akkumulator (Low/Rest) | FRISE/SOURIS/PARAM | FRISE/MAIN | N117 | `known` |
| 8 | `16..17` | `0x3f0e` | 2 | BE16 | Gold-Beute-Akkumulator (High/Tausender) | FRISE/SOURIS/PARAM | FRISE/MAIN | N117 | `known` |
| 9 | `18..19` | `0x3ffe` | 2 | BE16 | Skalar 0x3ffe (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 10 | `20..21` | `0x41e4` | 2 | BE16 | Spieluhr / Zeitzähler 1 | FRISE/ITAVERNE | FRISE | N110, N111 | `known` |
| 11 | `22..23` | `0x41e5` | 2 | BE16 | Spieluhr / Zeitzähler 2 (Stunden) | FRISE/ITAVERNE | FRISE/MARCHAND | N109, N110, N111 | `known` |
| 12 | `24..25` | `0x41e6` | 2 | BE16 | Spieluhr / Zeitzähler 3 (Tage) | FRISE/ITAVERNE | FRISE | N110, N111 | `known` |
| 13 | `26..27` | `0x421c` | 2 | BE16 | Welt-/Fortschrittsflag 0x421c | FRISE/Welt-IO | FRISE/Welt-IO | N112 | `suspected` |
| 14 | `28..29` | `0x421d` | 2 | BE16 | Welt-/Fortschrittsflag 0x421d | FRISE/Welt-IO | FRISE/Welt-IO | N112 | `suspected` |
| 15 | `30..31` | `0x421e` | 2 | BE16 | Skalar 0x421e (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 16 | `32..33` | `0x3eac` | 2 | BE16 | Skalar 0x3eac (Welt-/UI-Status) | FRISE/PARAM | FRISE/MAIN | N111 | `suspected` |
| 17 | `34..161` | `0x1382` | 128 | 128×u8 | Bodentabelle X-Koordinaten (Index 0..127) | FRISE/PARAM | FRISE/OBJET/DPLT | N106, N117 | `known` |
| 18 | `162..289` | `0x1404` | 128 | 128×u8 | Bodentabelle Y-Koordinaten (Index 0..127) | FRISE/PARAM | FRISE/OBJET/DPLT | N106, N117 | `known` |
| 19 | `290..417` | `0x1486` | 128 | 128×u8 | Bodentabelle Zone (0 = aufgenommen/inaktiv) | FRISE/PARAM | FRISE/OBJET/DPLT | N106, N117 | `known` |
| 20 | `418..457` | `0x150c` | 40 | 5×8B | Charakternamen (5 × 8 Bytes) | FRISE/PARAM | FRISE/ITAVERNE/STAGE | N110, N114 | `known` |
| 21 | `458..467` | `0x1536` | 10 | 5×BE16 | Erfahrung (XP) je Party-Slot | FRISE/PARAM | FRISE | N114, N116, N117 | `known` |
| 22 | `468..477` | `0x1542` | 10 | 5×BE16 | Aktuelle HP je Party-Slot (0 = tot) | FRISE/GEREN/ITAVERNE/GERDEP/PARAM | FRISE/GEREN/ITAVERNE | N107, N110, N111, N116, N117 | `known` |
| 23 | `478..487` | `0x154e` | 10 | 5×BE16 | Gold Tausender (gold div 1000) je Slot | FRISE/STAGE/ITAVERNE/MARCHAND/SOS* | FRISE/STAGE/ITAVERNE/MARCHAND/SOS* | N109, N110, N114, N116 | `known` |
| 24 | `488..497` | `0x155a` | 10 | 5×BE16 | Maximale HP je Party-Slot | FRISE/PARAM | FRISE/ITAVERNE | N107, N110, N114, N116 | `known` |
| 25 | `498..627` | `0x1568` | 130 | 5×13×BE16 | Inventar (0..8 Rucksack, 9..10 Hände, 11..12 Rüstung/Helm; -125 Zweihand) | FRISE/MARCHAND/ITAVERNE/PARAM | FRISE/MARCHAND/GEREN/PCAVE | N103, N106–109, N112, N114, N117 | `known` |
| 26 | `628..637` | `0x15ec` | 10 | 5×BE16 | Status-Timer 0x15ec (Betäubung/Handlungsunfähigkeit) | FRISE/PARAM | FRISE/GEREN | N111, N117 | `known` |
| 27 | `638..647` | `0x15f8` | 10 | 5×BE16 | Status-Timer 0x15f8 (Ausweich-/Schutzzauber 24/36) | FRISE/PARAM | FRISE/GEREN | N111, N116, N117 | `known` |
| 28 | `648..657` | `0x1604` | 10 | 5×BE16 | Status-Timer 0x1604 (Zauber 12, Auto-Miss Gegner) | FRISE/PARAM | FRISE/GEREN | N111, N116, N117 | `known` |
| 29 | `658..667` | `0x1610` | 10 | 5×BE16 | Status-Timer 0x1610 (Verwirrung / Zauber 16) | FRISE/PARAM | FRISE | N111, N116, N117 | `known` |
| 30 | `668..677` | `0x161c` | 10 | 5×BE16 | Status-Timer 0x161c (Schutzzauber 4/5/6/35, kodiert mod 10000) | FRISE/PARAM | FRISE/GEREN | N111, N116, N117 | `known` |
| 31 | `678..687` | `0x1628` | 10 | 5×BE16 | Status-Timer 0x1628 (Zauber 27, Auto-Miss Gegner) | FRISE/PARAM | FRISE/GEREN | N111, N116, N117 | `known` |
| 32 | `688..697` | `0x1634` | 10 | 5×BE16 | Status-Timer 0x1634 (unbelegt / kein Skriptzugriff) | MAIN | MAIN | Save-Map | `unknown` |
| 33 | `698..707` | `0x1640` | 10 | 5×BE16 | Status-Timer 0x1640 (Zauber 28) | FRISE/PARAM | FRISE | N111, N116 | `known` |
| 34 | `708..717` | `0x164c` | 10 | 5×BE16 | Status-Timer 0x164c (Blindheit, Trefferquote = 20) | FRISE/PARAM | FRISE | N111, N117 | `known` |
| 35 | `718..727` | `0x1658` | 10 | 5×BE16 | Gift-Wert je Party-Slot (Tick-Schaden; Zauber 8 heilt < 3) | FRISE/PARAM | FRISE | N107, N111, N116 | `known` |
| 36 | `728..732` | `0x1664` | 5 | 5×s8 | Klassen-Slot (-1 = leerer Party-Slot) | FRISE/PARAM | FRISE/STAGE/ITAVERNE/MARCHAND | N103, N110, N114, N116 | `known` |
| 37 | `733..737` | `0x166c` | 5 | 5×u8 | Rasse/Volk (1..5; nicht Beziehungsmatrix) | FRISE/PARAM | FRISE/ITAVERNE/MESSAGE* | N110, N114, N115 | `known` |
| 38 | `738..742` | `0x167c` | 5 | 5×u8 | Stufe (Level) je Party-Slot | FRISE/PARAM | FRISE/STAGE/GEREN | N114, N116, N117 | `known` |
| 39 | `743..747` | `0x1684` | 5 | 5×u8 | Attribut 0x1684 (Stärke / Schadenspool) | FRISE/PARAM | FRISE/GEREN | N114, N117 | `known` |
| 40 | `748..752` | `0x168c` | 5 | 5×u8 | Attribut 0x168c (Konstitution / Schadensreduktion) | FRISE/PARAM | FRISE/GEREN | N114, N117 | `known` |
| 41 | `753..757` | `0x1694` | 5 | 5×u8 | Attribut 0x1694 (Zauber-Lernprobe Typ A) | FRISE/PARAM | FRISE/STAGE | N114, N116 | `known` |
| 42 | `758..762` | `0x169c` | 5 | 5×u8 | Attribut 0x169c (Zauber-Lernprobe Typ B) | FRISE/PARAM | FRISE/STAGE | N114, N116 | `known` |
| 43 | `763..767` | `0x16a4` | 5 | 5×u8 | Attribut 0x16a4 (Geschicklichkeit / Trefferprobe) | FRISE/PARAM | FRISE/GEREN | N114, N117 | `known` |
| 44 | `768..772` | `0x16b4` | 5 | 5×u8 | Mental (MP-Ressource für Zauber, Item-Use) | FRISE/ITAVERNE/PARAM | FRISE/ITAVERNE | N107, N110, N114, N116 | `known` |
| 45 | `773..777` | `0x16bc` | 5 | 5×u8 | Nahrung / Sättigung (0..100; Taverne +, Hunger/Kampf -1) | FRISE/ITAVERNE/GERDEP/PARAM | FRISE/ITAVERNE/GERDEP | N110, N111, N114, N117 | `known` |
| 46 | `778..782` | `0x16cc` | 5 | 5×u8 | Gesinnung / Charakterwert (Beziehungs-Startformel) | FRISE/PARAM | FRISE/ITAVERNE | N110, N114, N115 | `known` |
| 47 | `783..787` | `0x16d4` | 5 | 5×u8 | Summierter Rüstungswert (aus Ausrüstungsslots 0x1568) | FRISE/PARAM | GEREN/FRISE | N103, N114, N117 | `known` |
| 48 | `788..887` | `0x16de` | 100 | 5×20×u8 | Zauberbuch (Stride 20, k=0..9 je 1 Byte Spruch-ID 1..36; k=10..19 leer) | FRISE/STAGE/PARAM | FRISE/STAGE/MESSAGE* | N114 (korr.), N116 | `known` |
| 49 | `888..1447` | `0x1746` | 560 | 70×8B | Welt-NPC-Namen (70 × 8 Bytes) | PARAM/DPLT | FRISE/ITAVERNE | N110, N114 | `known` |
| 50 | `1448..1587` | `0x1978` | 140 | 70×BE16 | Welt-NPC X-Koordinaten | DPLT/GEREN/PARAM | FRISE/GEREN/DPLT | N117 | `known` |
| 51 | `1588..1727` | `0x1a06` | 140 | 70×BE16 | Welt-NPC Y-Koordinaten | DPLT/GEREN/PARAM | FRISE/GEREN/DPLT | N117 | `known` |
| 52 | `1728..1867` | `0x1b22` | 140 | 70×BE16 | Welt-NPC HP (0 = tot / aus Welt entfernt) | FRISE/GEREN/DPLT/PARAM | FRISE/GEREN/DPLT | N114, N116, N117 | `known` |
| 53 | `1868..2007` | `0x1bb0` | 140 | 70×BE16 | Welt-NPC Gold (Einer/Rest; Beute & Aufnahme) | FRISE/PARAM | FRISE | N114, N117 | `known` |
| 54 | `2008..2147` | `0x1c3e` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x1c3e (Zauber 26, Auto-Hit) | FRISE/PARAM | FRISE/GEREN | N116, N117 | `known` |
| 55 | `2148..2287` | `0x1ccc` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x1ccc (Zauber 7/25, Auto-Hit, 0 bei Treffer) | FRISE/PARAM | FRISE/GEREN | N116, N117 | `known` |
| 56 | `2288..2427` | `0x1d5a` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x1d5a (Zauber 16) | FRISE/GEREN/PARAM | FRISE/GEREN | N116, N117 | `known` |
| 57 | `2428..2567` | `0x1de8` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x1de8 (Zauber 22, Auto-Hit/Malus) | FRISE/PARAM | FRISE/GEREN | N116, N117 | `known` |
| 58 | `2568..2637` | `0x1e76` | 70 | 70×u8 | Welt-NPC Klasse (Rekrutierung & Beziehungsformel) | DPLT/PARAM | FRISE/ITAVERNE | N110, N114 | `known` |
| 59 | `2638..2707` | `0x1ebe` | 70 | 70×u8 | Welt-NPC Rasse (Rekrutierung & Beziehungsformel) | DPLT/PARAM | FRISE/ITAVERNE | N110, N114 | `known` |
| 60 | `2708..2777` | `0x1f06` | 70 | 70×u8 | Welt-NPC Stufe / XP-Faktor (Kill: 50×/20×, Treffer) | DPLT/PARAM | FRISE/GEREN | N114, N117 | `known` |
| 61 | `2778..2847` | `0x1f4e` | 70 | 70×u8 | Welt-NPC Schadenswert (GEREN) | DPLT/PARAM | GEREN | N117 | `known` |
| 62 | `2848..2917` | `0x1f96` | 70 | 70×u8 | Welt-NPC Abwehr-/Stärke-Gegenwert (FRISE Schaden) | DPLT/PARAM | FRISE | N117 | `known` |
| 63 | `2918..2987` | `0x1fde` | 70 | 70×u8 | Welt-NPC Attributstabelle 0x1fde (Aufnahme) | DPLT/PARAM | FRISE | N114 | `known` |
| 64 | `2988..3057` | `0x2026` | 70 | 70×u8 | Welt-NPC Attributstabelle 0x2026 (Aufnahme) | DPLT/PARAM | FRISE | N114 | `known` |
| 65 | `3058..3127` | `0x206e` | 70 | 70×u8 | Welt-NPC Gesinnung (Rekrutierung & Beziehung) | DPLT/PARAM | FRISE/ITAVERNE | N110, N114 | `known` |
| 66 | `3128..3337` | `0x20b8` | 210 | 70×3×u8 | Welt-NPC Beute-Bodentabellen-Indizes (k=0..2) | DPLT/PARAM | FRISE | N117 | `known` |
| 67 | `3338..3407` | `0x218c` | 70 | 70×u8 | Welt-NPC Rüstungswert (FRISE Schaden & Aufnahme) | DPLT/PARAM | FRISE | N114, N117 | `known` |
| 68 | `3408..3477` | `0x21d4` | 70 | 70×u8 | Welt-NPC Ausweichen/Treffer-Gegenwert | DPLT/PARAM | FRISE/GEREN | N117 | `known` |
| 69 | `3478..3687` | `0x221e` | 210 | 70×3×u8 | Welt-NPC Startzauber (k=0..2 → 0x16de bei Aufnahme) | DPLT/PARAM | FRISE/GEREN | N114, N116 | `known` |
| 70 | `3688..3757` | `0x22f2` | 70 | 70×s8 | Welt-NPC Haltung/Feindseligkeit (-1 = feindlich) | FRISE/DPLT/PARAM | FRISE/GEREN | N114, N116, N117 | `known` |
| 71 | `3758..3782` | `0x364c` | 25 | 5×5×u8 | Formationsraster (0 = leer, 1..5 = Slot c+1; Stufe-1-Tod löscht) | FRISE/GEREN/PARAM | FRISE/GEREN | N111, N114, N116, N117 | `known` |
| 72 | `3783..3922` | `0x369a` | 140 | 70×BE16 | Welt-NPC Gold Tausender (Beute & Aufnahme) | DPLT/PARAM | FRISE | N114, N117 | `known` |
| 73 | `3923..3992` | `0x3728` | 70 | 70×u8 | Welt-NPC Flag-/Statusfeld 0x3728 | DPLT/FRISE | FRISE/GEREN | Save-Map | `suspected` |
| 74 | `3993..4002` | `0x3770` | 10 | 5×BE16 | Gold Rest/Einer (0..999) je Party-Slot | FRISE/STAGE/ITAVERNE/MARCHAND/SOS* | FRISE/STAGE/ITAVERNE/MARCHAND/SOS* | N109, N110, N114, N116 | `known` |
| 75 | `4003..4027` | `0x377e` | 25 | 5×5×s8 | Beziehungsmatrix (5×5, Save 4003 + 5a + b) | FRISE/PARAM | FRISE/ITAVERNE/GERDEP/TEXT* | N110, N114, N115, N117 | `known` |
| 76 | `4028..4032` | `0x3908` | 5 | 5×u8 | Charakter-Flag/Porträtfeld 0x3908 | FRISE/PARAM | FRISE | N114 | `suspected` |
| 77 | `4033..4102` | `0x3910` | 70 | 70×u8 | Welt-NPC Zone (Aufenthaltskarte) | DPLT/GEREN/PARAM | FRISE/GEREN/DPLT | N117 | `known` |
| 78 | `4103..4172` | `0x3958` | 70 | 70×u8 | Welt-NPC Zusatzfeld 0x3958 (unbelegt/offen) | DPLT/PARAM | MAIN | Save-Map | `unknown` |
| 79 | `4173..4182` | `0x39a2` | 10 | 5×BE16 | Party-Feld 0x39a2 (nur PARAM-Init) | PARAM | MAIN | Save-Map | `unknown` |
| 80 | `4183..4192` | `0x39ae` | 10 | 5×BE16 | Unverwundbarkeits-Timer (Zauber 30) | FRISE/PARAM | FRISE/GEREN | N111, N116, N117 | `known` |
| 81 | `4193..4332` | `0x39ba` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x39ba (Zauber 20) | FRISE/PARAM | FRISE/GEREN | N116 | `known` |
| 82 | `4333..4472` | `0x3a48` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x3a48 (Zauber 13/34) | FRISE/PARAM | FRISE/GEREN | N116 | `known` |
| 83 | `4473..4612` | `0x3ad6` | 140 | 70×BE16 | Welt-NPC Zustandstimer 0x3ad6 (Zauber 33) | FRISE/GEREN/PARAM | FRISE/GEREN | N116, N117 | `known` |
| 84 | `4613..4662` | `0x3b64` | 50 | 50×u8 | Welt-/Tür-/Hebel-Zustandsblock 0x3b64 | Welt-IO/FRISE/PARAM | Welt-IO/FRISE | N112 | `suspected` |
| 85 | `4663..4712` | `0x3b98` | 50 | 50×u8 | Welt-/Tür-/Hebel-Zustandsblock 0x3b98 | Welt-IO/FRISE/PARAM | Welt-IO/FRISE | N112 | `suspected` |
| 86 | `4713..4737` | `0x3cee` | 25 | 5×5×u8 | Kampf-/Haltungsflags je Slot (bei Treffer genullt) | FRISE/GEREN/PARAM | FRISE/GEREN | N117 | `known` |
| 87 | `4738..4742` | `0x3d0c` | 5 | 5×u8 | Waffen-Skill-Tabelle 0x3d0c (Nahkampf Gruppe A) | FRISE/PARAM | FRISE | N117 | `known` |
| 88 | `4743..4747` | `0x3d14` | 5 | 5×u8 | Waffen-Skill-Tabelle 0x3d14 (Nahkampf Gruppe B) | FRISE/PARAM | FRISE | N117 | `known` |
| 89 | `4748..4752` | `0x3d1c` | 5 | 5×u8 | Waffen-Skill-Tabelle 0x3d1c (Wurfwaffen) | FRISE/PARAM | FRISE | N117 | `known` |
| 90 | `4753..4757` | `0x3d24` | 5 | 5×u8 | Waffen-Skill-Tabelle 0x3d24 (Projektilwaffen) | FRISE/PARAM | FRISE | N117 | `known` |
| 91 | `4758..4762` | `0x3d2c` | 5 | 5×u8 | Skill-Tabelle 0x3d2c | FRISE/PARAM | FRISE | Save-Map | `suspected` |
| 92 | `4763..4767` | `0x3d34` | 5 | 5×u8 | Skill-Tabelle 0x3d34 | FRISE/PARAM | FRISE | Save-Map | `suspected` |
| 93 | `4768..4772` | `0x3d3c` | 5 | 5×u8 | Skill-Tabelle 0x3d3c | FRISE/PARAM | FRISE | Save-Map | `suspected` |
| 94 | `4773..4777` | `0x3d44` | 5 | 5×u8 | Skill-Tabelle 0x3d44 | FRISE/PARAM | FRISE | Save-Map | `suspected` |
| 95 | `4778..4780` | `0x3d54` | 3 | 3×u8 | Nahkampf-Feldbelegung (0..2; bei Kill genullt) | FRISE/GEREN | FRISE/GEREN | N117 | `known` |
| 96 | `4781..4850` | `0x3d5a` | 70 | 70×u8 | Welt-NPC Feld 0x3d5a (unbelegt/offen) | DPLT/MAIN | DPLT/MAIN | Save-Map | `unknown` |
| 97 | `4851..4920` | `0x3da2` | 70 | 70×u8 | Welt-NPC Feld 0x3da2 (unbelegt/offen) | DPLT/MAIN | DPLT/MAIN | Save-Map | `unknown` |
| 98 | `4921..4970` | `0x3dec` | 50 | 5×10×u8 | Aktive Status-/Buff-Icon-Liste je Party-Slot | FRISE/PARAM | FRISE | N111, N116 | `known` |
| 99 | `4971..5020` | `0x3e22` | 50 | 5×10×u8 | Stapelzähler je Figur (4971 + 10c + (Code+66), Codes -66..-57) | FRISE/MARCHAND/PARAM | FRISE/MARCHAND | N103, N108, N109, N117 | `known` |
| 100 | `5021..5025` | `0x3ee6` | 5 | 5×u8 | Vorbereiteter Zauber (Spruch-ID) je Party-Slot | FRISE/PARAM | FRISE | N116 | `known` |
| 101 | `5026..5030` | `0x3eee` | 5 | 5×u8 | Party-Feld 0x3eee (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 102 | `5031..5035` | `0x3ef6` | 5 | 5×u8 | Party-Feld 0x3ef6 (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 103 | `5036..5040` | `0x3efe` | 5 | 5×u8 | Party-Feld 0x3efe (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 104 | `5041..5045` | `0x3f06` | 5 | 5×u8 | Party-Feld 0x3f06 (unbelegt/offen) | MAIN | MAIN | Save-Map | `unknown` |
| 105 | `5046..5165` | `0x3f18` | 120 | 120×u8 | Welt-/Interaktions-/Türflags 0x3f18 | Welt-IO/FRISE/PARAM | Welt-IO/FRISE | N112 | `suspected` |
| 106 | `5166..5215` | `0x41ea` | 50 | 50×u8 | Reserveblock 0x41ea (kein Skriptzugriff) | MAIN | MAIN | Save-Map | `unknown` |

### 1.1 Überlappungen und Lücken

- **Byte-Überlappungen im Binärlayout:** **0** (`MAIN.IO 0x4816..0x4a1b` serialisiert alle `107` Einträge lücken- und überlappungsfrei von Byte `0` bis Byte `5215` = exakt `5216` Bytes).
- **Byte-Lücken im Binärlayout:** **0**.
- **Semantisch unbelegte / offene Bereiche (`unknown`, 13 Einträge, gesamt 306 Bytes):**
  - `Save 0..1` (2 B, `MAIN 0x421f`): Skalar 0x421f (unbelegt/offen)
  - `Save 18..19` (2 B, `MAIN 0x3ffe`): Skalar 0x3ffe (unbelegt/offen)
  - `Save 30..31` (2 B, `MAIN 0x421e`): Skalar 0x421e (unbelegt/offen)
  - `Save 688..697` (10 B, `MAIN 0x1634`): Status-Timer 0x1634 (unbelegt / kein Skriptzugriff)
  - `Save 4103..4172` (70 B, `MAIN 0x3958`): Welt-NPC Zusatzfeld 0x3958 (unbelegt/offen)
  - `Save 4173..4182` (10 B, `MAIN 0x39a2`): Party-Feld 0x39a2 (nur PARAM-Init)
  - `Save 4781..4850` (70 B, `MAIN 0x3d5a`): Welt-NPC Feld 0x3d5a (unbelegt/offen)
  - `Save 4851..4920` (70 B, `MAIN 0x3da2`): Welt-NPC Feld 0x3da2 (unbelegt/offen)
  - `Save 5026..5030` (5 B, `MAIN 0x3eee`): Party-Feld 0x3eee (unbelegt/offen)
  - `Save 5031..5035` (5 B, `MAIN 0x3ef6`): Party-Feld 0x3ef6 (unbelegt/offen)
  - `Save 5036..5040` (5 B, `MAIN 0x3efe`): Party-Feld 0x3efe (unbelegt/offen)
  - `Save 5041..5045` (5 B, `MAIN 0x3f06`): Party-Feld 0x3f06 (unbelegt/offen)
  - `Save 5166..5215` (50 B, `MAIN 0x41ea`): Reserveblock 0x41ea (kein Skriptzugriff)
- **Bekannte interne Padding-Bereiche innerhalb belegter Blöcke:**
  - `Save 788..887` (`0x16de`, Zauberbuch): je Figur nur `k = 0..9` genutzt (`10` Bytes), `k = 10..19` ungenutzt (`50` Bytes Padding gesamt).

---

## 2. Widersprüche und Auflösungen

### W-01 — Zauberslot-Stride (`Save 788`, `0x16de`)
- **Befund:** N114 (`ishar1-party-recruit-contract.md`) nannte `Save 788 + 20s + 2k` (2 Bytes/Slot); N116 (`ishar1-spells-contract.md`) belegt 1 Byte/Slot.
- **Entscheidung:** **Gilt:** **`Save 788 + 20s + k` (`u8`, 1 Byte/Slot, `k = 0..9` genutzt, `k = 10..19` leer)**.
- **Beleg:** `MAIN.IO 0x00113` (`cdim var=0x16de, b2=0x01, dims=20`), `MAIN.IO 0x048f5` (100 B), `FRISE.IO`/`STAGE.IO` (`known`).

### W-02 — `0x166c` (`Save 733 + c`) vs. `0x377e` (`Save 4003 + 5a + b`)
- **Befund:** Frühere Rückfragen vermischten `0x166c` (`Save 733 + c`) mit den Party-Beziehungen.
- **Entscheidung:** **Gilt:** **`Save 733 + c` (`0x166c`, 5 × `u8`) ist Rasse/Volk (`1..5`)**; die **`5 × 5`-Beziehungsmatrix** liegt bei **`Save 4003 + 5a + b` (`0x377e`, 25 × `s8`)**.
- **Beleg:** `FRISE.IO`/`ITAVERNE.IO` (N110, N114, N115: `0x166c` fließt nur über `0x3eb2` in die Startformel für `0x377e` ein, `known`).

### W-03 — Gold-Doppeladresse (`Save 478` vs. `Save 3993`, `0x154e` vs. `0x3770`)
- **Befund:** Eine frühere Save-Map-Fassung vertauschte Tausender- und Einer-Anteil; zudem gibt es das Paar `Save 14..17` (`0x3f0c`/`0x3f0e`).
- **Entscheidung:** **Gilt:** **`Save 478 + 2c` (`0x154e`, BE16) = Tausender (`gold div 1000`)**, **`Save 3993 + 2c` (`0x3770`, BE16) = Rest (`0..999`)**, Gesamtgold `= 0x154e · 1000 + 0x3770`. `Save 14..17` (`0x3f0c`/`0x3f0e`) ist ein separater Goldbeute-Akkumulator, kein Charakter-Gold.
- **Beleg:** `STAGE.IO 0x0079e`/`0x007a8`/`L_009cf` (Borg-Logik über `1000`), N109, N110, N116, N117 (`known`).

### W-04 — Stapelbasis `Save 4971` (`0x3e22`)
- **Befund:** Die ältere Basis-Save-Map führte `0x3e22` als „Händler-Tabelle“ (`suspected`).
- **Entscheidung:** **Gilt:** **Stapelzähler je Figur `Save 4971 + 10c + (Code + 66)` (`u8`, Codes `-66..-57`, Caps `5` für `-57`, `20` für `-58`, sonst `10`)**.
- **Beleg:** `MAIN.IO 0x00267` (`cdim` Innenschritt `10`), `FRISE.IO 0x04084`/`L_049e0`, N103, N108, N109, N117 (`known`).

### W-05 — Attribut `Save 773 + c` (`0x16bc`)
- **Befund:** In älteren Notizen teils als „Kondition“ bezeichnet.
- **Entscheidung:** **Gilt:** **Nahrung / Sättigung (`0..100`, `u8`)**.
- **Beleg:** `ITAVERNE.IO 0x00602..0x00673` (`+40/+15`, Cap `100`), `GERDEP.IO` (Hunger), `FRISE.IO 0x05f3f`/`0x0630d` (Kampf `-1`), N110, N111, N117 (`known`).

### W-06 — Inventar-Stride (`Save 498`, `0x1568`) vs. Ishar-2-Basis
- **Befund:** Gelegentliche Verwechslung mit Ishar-2-Basis `0x2d8e` / Stride `30`.
- **Entscheidung:** **Gilt:** **`Save 498 + 26c + 2k` (`BE16`, `5 × 13 = 130` Bytes; `0..8` Rucksack, `9..10` Hände mit Sperrmarker `-125`, `11..12` Rüstung/Helm)**.
- **Beleg:** `MAIN.IO 0x04882`, `FRISE.IO`, N103, N108, N109, N117 (`known`).

### W-07 — XP (`Save 458`) vs. HP (`Save 468`)
- **Befund:** Prüfpunkt auf mögliche Verwechslung benachbarter 10-Byte-Blöcke.
- **Entscheidung:** **Gilt (kein Konflikt):** **`Save 458 + 2c` (`0x1536`) = XP**, **`Save 468 + 2c` (`0x1542`) = aktuelle HP**.
- **Beleg:** `MAIN.IO`, `FRISE.IO 0x06888`/`0x0689c`, `GEREN.IO 0x00c0b`, N114, N116, N117 (`known`).

---

## 3. Vorgeschlagene Aufbau-Reihenfolge für eine Ishar-1-Laufzeit (mit Abhängigkeiten)

Kein Produktcode; rein struktureller Integrationsplan auf Basis der konsolidierten Save-Map:

| Stufe | Modul | Hängt ab von | Kernumfang |
|---|---|---|---|
| 1 | **1. Save-Codec & Typ-Schicht (`5216` B)** | — | `BE16`-Skalare, `107` Blöcke, Gold-Arithmetik (`0x154e·1000 + 0x3770`), Inventar `498+26c+2k`, Stapel `4971+10c+(Code+66)`, Zauber `788+20c+k`. |
| 2 | **2. Inventar-, Ausrüstungs- & Stapel-Laufzeit (N103, N108)** | Schritt 1 | Rucksack/Hände/Zweihand `-125`, Rüstungssumme `0x16d4`, Porträt-Transfer, Stapel-Caps `5/20/10`. |
| 3 | **3. Bodenablage, Aufheben & Gegenstands-Nutzung (N106, N107)** | Schritt 2 | Fest indexierte Bodentabelle (`Save 34/162/290 + idx`), Heil-/Mental-/Gift-Items. |
| 4 | **4. Bewegung, Uhr, Hunger, Gift, Status & Zweistufen-Tod (N111)** | Schritt 1–3 | Koordinaten/Zone, `0x41e4..41e6`, `0x16bc`, Status-Timer `0x15ec..0x1658`/`0x39ae`, Stufe-1 (`0x364c`) → Stufe-2-Sweep. |
| 5 | **5. Welt-Interaktionen, Türen & Schlüssel (N112)** | Schritt 2, 4 | Schlüssel-/Item-auf-Welt-Gates und Zustandsblöcke `0x3b64`/`0x3b98`/`0x3f18`. |
| 6 | **6. Party-Lebenszyklus & Beziehungsmatrix (N114, N115)** | Schritt 1, 2, 4 | Rekrutierung (`0x221e → 0x16de[0..2]`), Abstimmung, Entlassung, symmetrische Matrix `0x377e`. |
| 7 | **7. Handel & Taverne (N109, N110)** | Schritt 2, 4, 6 | Händlerkauf/-verkauf, Taverne (Essen `0x16bc`, Schlafen, Rekrutierung). |
| 8 | **8. Zauber: Erlernen & Wirken (N116)** | Schritt 1, 4, 6 | `STAGE.IO` (Vorab-Goldabzug + Probe + Slot-Write) und `FRISE.IO L_02314` (Mental `cost+5`, Effekte `1..36`, Item `40`). |
| 9 | **9. Kampf, Munition, XP & Beute (N117)** | Schritt 2, 3, 4, 8 | `FRISE.IO` Nah-/Fernkampf (Munition `-58`, Wurfwaffen, Nahrung `-1`, `0x1b22`, 50/20-XP, Loot-Drop `T_20b8`) + `GEREN.IO` Gegner-Treffer. |
