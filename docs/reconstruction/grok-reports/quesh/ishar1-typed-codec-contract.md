# Ishar 1 — Typisierter Save-Codec-Vertrag (5216 Bytes, statisch)

- **Geltungsbereich:** Typisierung der `90` `opaque`-Blöcke (plus `17` `BE16`-Skalare = `107` Felder, exakt `5216` Bytes) aus `src/lib/ishar/ishar1-save-layout.ts` (Kit-Stand `d4fa015`, `MAIN.IO` `27c5834de005`).
- **Art des Berichts:** Reine Konsolidierung bestehender Verträge (Nachträge `103` und `106–122`) — keine neue Forschung, kein Produktcode, strikte **Ishar-1-SAV-Schreibsperre**.
- **Evidenz- & Vorzeichenregel:** Evidenzlabels (`known`/`suspected`/`unknown`) wurden unverändert übernommen; unbelegte Blöcke bleiben `opaque` (`unknown`). Vorzeichen (`s8`/`s16`) wurden nur dort vergeben, wo negative Werte im Bytecode belegt sind (`0x1568`, `0x1664`, `0x22f2`, `0x377e`, `0x3908`); offene Vorzeichen sind explizit markiert.
- **Maschinenlesbare Spezifikation:** `ishar1-typed-codec-spec.json` (gleiche `107`-Feld-Reihenfolge, Summen- und Offset-Abgleich gegen `MAIN.IO` / `ishar1-save-layout.ts` bestanden).

## 1. Zusammenfassung der Typisierung

- **Skalare (`Save 0..33`):** `17` × `BE16` (`34` Bytes; davon `Save 0..1` `0x421f` als `unknown`).
- **Blöcke (`Save 34..5215`):** `90` Blöcke (`5182` Bytes) — davon **`87` typisiert** und **`3` `opaque` (`unknown`)** (`Save 688..697` `0x1634`, `Save 4173..4182` `0x39a2`, `Save 5166..5215` `0x41ea`; gesamt `70` Bytes).
- **Vorzeichen-Unsicherheiten (`signCertainty: "uncertain"`):** `0x1542` (Party-HP, im Save auf `>= 0` geklemmt), `0x1b22` (NPC-HP, `0` bei Tod), `0x1bb0`/`0x369a` (NPC-Gold, in `FRISE 0x068bb` via `oabs` gelesen), `0x3f0c`/`0x3f0e` (Beute-Gold-Akkumulator), `0x16cc`/`0x206e` (Gesinnung), `0x16d4` (Rüstungssumme), `0x1e76` (NPC-Klasse), `0x3728`, `0x3b64`, `0x3b98`, `0x3cee`, `0x3d2c..0x3d44`, `0x3f18`, sowie die Skalare `0x3e54`, `0x3e56`, `0x3eac`, `0x421c`, `0x421d`.

## 2. Feldtabelle der 90 Blöcke (Codec-Reihenfolge, `Save 34..5215`)

| # | Name | Save-Offset | MAIN | Größe | Typ | Dims | Index-Formel | Bedeutung | Quelle | Evidenz | Vorzeichen |
|---:|---|---|---|---:|---|---|---|---|---|---|---|
| 17 | `ground_item_x` | `34` | `0x1382` | 128 | `u8` | `128` | `34 + i (i=0..127)` | Bodentabelle X-Koordinaten | N106, N117 §3 | `known` | `proven` |
| 18 | `ground_item_y` | `162` | `0x1404` | 128 | `u8` | `128` | `162 + i (i=0..127)` | Bodentabelle Y-Koordinaten | N106, N117 §3 | `known` | `proven` |
| 19 | `ground_item_zone` | `290` | `0x1486` | 128 | `u8` | `128` | `290 + i (i=0..127)` | Bodentabelle Zone (0 = aufgenommen/inaktiv) | N106, N117 §3 | `known` | `proven` |
| 20 | `party_names` | `418` | `0x150c` | 40 | `u8` | `5×8` | `418 + 8*c + b (c=0..4, b=0..7)` | Charakternamen (5 × 8 ASCII-Bytes) | N110, N114 | `known` | `proven` |
| 21 | `party_xp` | `458` | `0x1536` | 10 | `BE16` | `5` | `458 + 2*c (c=0..4)` | Erfahrung (XP) je Party-Slot (0..31000) | N114, N116, N117 §3 | `known` | `proven` |
| 22 | `party_hp` | `468` | `0x1542` | 10 | `BE16` | `5` | `468 + 2*c (c=0..4)` | Aktuelle HP je Party-Slot (0 = tot, Clamp >= 0) | N107, N110, N111, N116, N117 | `known` | `uncertain` |
| 23 | `party_gold_thousands` | `478` | `0x154e` | 10 | `BE16` | `5` | `478 + 2*c (c=0..4)` | Gold Tausender (gold div 1000) | N109, N110, N114, N116 | `known` | `proven` |
| 24 | `party_max_hp` | `488` | `0x155a` | 10 | `BE16` | `5` | `488 + 2*c (c=0..4)` | Maximale HP je Party-Slot | N107, N110, N114, N116 | `known` | `proven` |
| 25 | `party_inventory` | `498` | `0x1568` | 130 | `s16` | `5×13` | `498 + 26*c + 2*k (c=0..4, k=0..12)` | Inventar (0..8 Rucksack, 9..10 Hände, 11..12 Rüstung/Helm; negative Codes & -125 Zweihand) | N103, N106–109, N112, N114, N117 | `known` | `proven` |
| 26 | `party_timer_stun_15ec` | `628` | `0x15ec` | 10 | `BE16` | `5` | `628 + 2*c (c=0..4)` | Status-Timer 0x15ec (Betäubung) | N111, N117 | `known` | `proven` |
| 27 | `party_timer_evade_15f8` | `638` | `0x15f8` | 10 | `BE16` | `5` | `638 + 2*c (c=0..4)` | Status-Timer 0x15f8 (Zauber 24/36) | N111, N116, N117 | `known` | `proven` |
| 28 | `party_timer_1604` | `648` | `0x1604` | 10 | `BE16` | `5` | `648 + 2*c (c=0..4)` | Status-Timer 0x1604 (Zauber 12) | N111, N116, N117 | `known` | `proven` |
| 29 | `party_timer_confuse_1610` | `658` | `0x1610` | 10 | `BE16` | `5` | `658 + 2*c (c=0..4)` | Status-Timer 0x1610 (Verwirrung / Zauber 16) | N111, N116, N117 | `known` | `proven` |
| 30 | `party_timer_shield_161c` | `668` | `0x161c` | 10 | `BE16` | `5` | `668 + 2*c (c=0..4)` | Status-Timer 0x161c (Schutzzauber 4/5/6/35, mod 10000) | N111, N116, N117 | `known` | `proven` |
| 31 | `party_timer_1628` | `678` | `0x1628` | 10 | `BE16` | `5` | `678 + 2*c (c=0..4)` | Status-Timer 0x1628 (Zauber 27) | N111, N116, N117 | `known` | `proven` |
| 32 | `party_timer_1634_unused` | `688` | `0x1634` | 10 | `opaque` | `10` | `688 + b (b=0..9)` | Unbenutzter 10-Byte-Block (0 Skriptzugriffe) | N120 §1 | `unknown` | `n/a` |
| 33 | `party_timer_1640` | `698` | `0x1640` | 10 | `BE16` | `5` | `698 + 2*c (c=0..4)` | Status-Timer 0x1640 (Zauber 28) | N111, N116 | `known` | `proven` |
| 34 | `party_timer_blind_164c` | `708` | `0x164c` | 10 | `BE16` | `5` | `708 + 2*c (c=0..4)` | Status-Timer 0x164c (Blindheit) | N111, N117 | `known` | `proven` |
| 35 | `party_poison` | `718` | `0x1658` | 10 | `BE16` | `5` | `718 + 2*c (c=0..4)` | Gift-Wert je Party-Slot | N107, N111, N116 | `known` | `proven` |
| 36 | `party_class` | `728` | `0x1664` | 5 | `s8` | `5` | `728 + c (c=0..4)` | Klassen-Slot (-1 = leerer Party-Slot) | N103, N110, N114, N116 | `known` | `proven` |
| 37 | `party_race` | `733` | `0x166c` | 5 | `u8` | `5` | `733 + c (c=0..4)` | Rasse/Volk (1..5) | N110, N114, N115 | `known` | `proven` |
| 38 | `party_level` | `738` | `0x167c` | 5 | `u8` | `5` | `738 + c (c=0..4)` | Stufe (Level) je Party-Slot | N114, N116, N117 | `known` | `proven` |
| 39 | `party_attr_str` | `743` | `0x1684` | 5 | `u8` | `5` | `743 + c (c=0..4)` | Attribut 0x1684 (Stärke / Schadenspool) | N114, N117 | `known` | `proven` |
| 40 | `party_attr_con` | `748` | `0x168c` | 5 | `u8` | `5` | `748 + c (c=0..4)` | Attribut 0x168c (Konstitution) | N114, N117 | `known` | `proven` |
| 41 | `party_attr_learn_a` | `753` | `0x1694` | 5 | `u8` | `5` | `753 + c (c=0..4)` | Attribut 0x1694 (Zauber-Lernprobe Typ A) | N114, N116 | `known` | `proven` |
| 42 | `party_attr_learn_b` | `758` | `0x169c` | 5 | `u8` | `5` | `758 + c (c=0..4)` | Attribut 0x169c (Zauber-Lernprobe Typ B) | N114, N116 | `known` | `proven` |
| 43 | `party_attr_agi` | `763` | `0x16a4` | 5 | `u8` | `5` | `763 + c (c=0..4)` | Attribut 0x16a4 (Geschicklichkeit / Treffer) | N114, N117 | `known` | `proven` |
| 44 | `party_mental` | `768` | `0x16b4` | 5 | `u8` | `5` | `768 + c (c=0..4)` | Mental (MP-Ressource) | N107, N110, N114, N116 | `known` | `proven` |
| 45 | `party_food` | `773` | `0x16bc` | 5 | `u8` | `5` | `773 + c (c=0..4)` | Nahrung / Sättigung (0..100) | N110, N111, N114, N117 | `known` | `proven` |
| 46 | `party_alignment` | `778` | `0x16cc` | 5 | `u8` | `5` | `778 + c (c=0..4)` | Gesinnung / Charakterwert | N110, N114, N115 | `known` | `uncertain` |
| 47 | `party_armor_total` | `783` | `0x16d4` | 5 | `u8` | `5` | `783 + c (c=0..4)` | Summierter Rüstungswert (aus 0x1568) | N103, N114, N117 | `known` | `uncertain` |
| 48 | `party_spellbook` | `788` | `0x16de` | 100 | `u8` | `5×20` | `788 + 20*c + k (c=0..4, k=0..9 genutzt; k=10..19 Padding)` | Zauberbuch (1-Byte-Spruch-IDs 1..36, 0=leer) | N116 §1.1, N120 §2 | `known` | `proven` |
| 49 | `npc_names` | `888` | `0x1746` | 560 | `u8` | `70×8` | `888 + 8*n + b (n=0..69, b=0..7)` | Welt-NPC-Namen (70 × 8 Bytes) | N110, N114 | `known` | `proven` |
| 50 | `npc_x` | `1448` | `0x1978` | 140 | `BE16` | `70` | `1448 + 2*n (n=0..69)` | Welt-NPC X-Koordinaten | N117, N121 §1 | `known` | `proven` |
| 51 | `npc_y` | `1588` | `0x1a06` | 140 | `BE16` | `70` | `1588 + 2*n (n=0..69)` | Welt-NPC Y-Koordinaten | N117, N121 §1 | `known` | `proven` |
| 52 | `npc_hp` | `1728` | `0x1b22` | 140 | `BE16` | `70` | `1728 + 2*n (n=0..69)` | Welt-NPC HP (0 = tot / rekrutiert) | N114, N116, N117, N121 | `known` | `uncertain` |
| 53 | `npc_gold_units` | `1868` | `0x1bb0` | 140 | `BE16` | `70` | `1868 + 2*n (n=0..69)` | Welt-NPC Gold (Rest/Einer; FRISE liest mit oabs) | N114, N117 §3 | `known` | `uncertain` |
| 54 | `npc_timer_1c3e` | `2008` | `0x1c3e` | 140 | `BE16` | `70` | `2008 + 2*n (n=0..69)` | Welt-NPC Zustandstimer 0x1c3e (Zauber 26) | N116, N117 | `known` | `proven` |
| 55 | `npc_timer_1ccc` | `2148` | `0x1ccc` | 140 | `BE16` | `70` | `2148 + 2*n (n=0..69)` | Welt-NPC Erstarrungs-Timer 0x1ccc (Zauber 7/25) | N116, N117, N121 | `known` | `proven` |
| 56 | `npc_timer_1d5a` | `2288` | `0x1d5a` | 140 | `BE16` | `70` | `2288 + 2*n (n=0..69)` | Welt-NPC Zustandstimer 0x1d5a (Zauber 16) | N116, N117 | `known` | `proven` |
| 57 | `npc_timer_1de8` | `2428` | `0x1de8` | 140 | `BE16` | `70` | `2428 + 2*n (n=0..69)` | Welt-NPC Zustandstimer 0x1de8 (Zauber 22) | N116, N117 | `known` | `proven` |
| 58 | `npc_class` | `2568` | `0x1e76` | 70 | `u8` | `70` | `2568 + n (n=0..69)` | Welt-NPC Klasse | N110, N114 | `known` | `uncertain` |
| 59 | `npc_race` | `2638` | `0x1ebe` | 70 | `u8` | `70` | `2638 + n (n=0..69)` | Welt-NPC Rasse | N110, N114 | `known` | `proven` |
| 60 | `npc_level_xp_tier` | `2708` | `0x1f06` | 70 | `u8` | `70` | `2708 + n (n=0..69)` | Welt-NPC Stufe / XP-Faktor | N114, N117 | `known` | `proven` |
| 61 | `npc_damage_stat` | `2778` | `0x1f4e` | 70 | `u8` | `70` | `2778 + n (n=0..69)` | Welt-NPC Schadenswert | N117 §2 | `known` | `proven` |
| 62 | `npc_defense_stat` | `2848` | `0x1f96` | 70 | `u8` | `70` | `2848 + n (n=0..69)` | Welt-NPC Abwehr-/Stärke-Gegenwert | N117 §1 | `known` | `proven` |
| 63 | `npc_attr_1fde` | `2918` | `0x1fde` | 70 | `u8` | `70` | `2918 + n (n=0..69)` | Welt-NPC Attributstabelle 0x1fde | N114 | `known` | `proven` |
| 64 | `npc_attr_2026` | `2988` | `0x2026` | 70 | `u8` | `70` | `2988 + n (n=0..69)` | Welt-NPC Attributstabelle 0x2026 | N114 | `known` | `proven` |
| 65 | `npc_alignment` | `3058` | `0x206e` | 70 | `u8` | `70` | `3058 + n (n=0..69)` | Welt-NPC Gesinnung | N110, N114 | `known` | `uncertain` |
| 66 | `npc_loot_ground_idx` | `3128` | `0x20b8` | 210 | `u8` | `70×3` | `3128 + 3*n + k (n=0..69, k=0..2)` | Welt-NPC Beute-Bodentabellen-Indizes | N117 §3 | `known` | `proven` |
| 67 | `npc_armor` | `3338` | `0x218c` | 70 | `u8` | `70` | `3338 + n (n=0..69)` | Welt-NPC Rüstungswert | N114, N117 | `known` | `proven` |
| 68 | `npc_evade` | `3408` | `0x21d4` | 70 | `u8` | `70` | `3408 + n (n=0..69)` | Welt-NPC Ausweichen/Treffer-Gegenwert | N117 | `known` | `proven` |
| 69 | `npc_start_spells` | `3478` | `0x221e` | 210 | `u8` | `70×3` | `3478 + 3*n + k (n=0..69, k=0..2)` | Welt-NPC Startzauber (k=0..2) | N114, N116 | `known` | `proven` |
| 70 | `npc_attitude` | `3688` | `0x22f2` | 70 | `s8` | `70` | `3688 + n (n=0..69)` | Welt-NPC Haltung/Verfolgungsradius (-1, -30..-2, -41, >=0) | N114, N116, N117, N121 | `known` | `proven` |
| 71 | `formation_grid` | `3758` | `0x364c` | 25 | `u8` | `5×5` | `3758 + 5*r + col (r=0..4, col=0..4)` | Formationsraster (0=leer, 1..5=Slot c+1) | N111, N114, N116, N117 | `known` | `proven` |
| 72 | `npc_gold_thousands` | `3783` | `0x369a` | 140 | `BE16` | `70` | `3783 + 2*n (n=0..69)` | Welt-NPC Gold Tausender (FRISE liest mit oabs) | N114, N117 §3 | `known` | `uncertain` |
| 73 | `npc_flag_3728` | `3923` | `0x3728` | 70 | `u8` | `70` | `3923 + n (n=0..69)` | Welt-NPC Flag-/Statusfeld 0x3728 | Save-Map | `suspected` | `uncertain` |
| 74 | `party_gold_units` | `3993` | `0x3770` | 10 | `BE16` | `5` | `3993 + 2*c (c=0..4)` | Gold Rest/Einer (0..999) | N109, N110, N114, N116 | `known` | `proven` |
| 75 | `party_relations` | `4003` | `0x377e` | 25 | `s8` | `5×5` | `4003 + 5*a + b (a=0..4, b=0..4)` | Symmetrische Beziehungsmatrix (-128..127) | N110, N114, N115, N117 | `known` | `proven` |
| 76 | `party_slot_flag_3908` | `4028` | `0x3908` | 5 | `s8` | `5` | `4028 + c (c=0..4)` | Charakter-Porträt-/Slot-Flag (-1 = inaktiv) | N114, N120 | `suspected` | `proven` |
| 77 | `npc_zone` | `4033` | `0x3910` | 70 | `u8` | `70` | `4033 + n (n=0..69)` | Welt-NPC Aufenthaltszone | N117, N121 §1 | `known` | `proven` |
| 78 | `npc_chase_alarm_flag` | `4103` | `0x3958` | 70 | `u8` | `70` | `4103 + n (n=0..69)` | Pro-NPC-Verfolgungs-/Bewegungssignal (0/1) | N120 §2, N121 §2 | `known` | `proven` |
| 79 | `party_field_39a2_unused` | `4173` | `0x39a2` | 10 | `opaque` | `10` | `4173 + b (b=0..9)` | Nur Null-Init in PARAM.IO, kein Laufzeitzugriff | N120 §2 | `unknown` | `n/a` |
| 80 | `party_timer_invuln_39ae` | `4183` | `0x39ae` | 10 | `BE16` | `5` | `4183 + 2*c (c=0..4)` | Unverwundbarkeits-Timer (Zauber 30) | N111, N116, N117 | `known` | `proven` |
| 81 | `npc_timer_39ba` | `4193` | `0x39ba` | 140 | `BE16` | `70` | `4193 + 2*n (n=0..69)` | Welt-NPC Zustandstimer 0x39ba (Zauber 20) | N116 | `known` | `proven` |
| 82 | `npc_timer_3a48` | `4333` | `0x3a48` | 140 | `BE16` | `70` | `4333 + 2*n (n=0..69)` | Welt-NPC Zustandstimer 0x3a48 (Zauber 13/34, NPC 40) | N116, N121 §3 | `known` | `proven` |
| 83 | `npc_timer_3ad6` | `4473` | `0x3ad6` | 140 | `BE16` | `70` | `4473 + 2*n (n=0..69)` | Welt-NPC Zustandstimer 0x3ad6 (Zauber 33) | N116, N117 | `known` | `proven` |
| 84 | `world_door_state_3b64` | `4613` | `0x3b64` | 50 | `u8` | `50` | `4613 + i (i=0..49)` | Welt-/Tür-/Hebel-Zustandsblock 0x3b64 | N112 | `suspected` | `uncertain` |
| 85 | `world_door_state_3b98` | `4663` | `0x3b98` | 50 | `u8` | `50` | `4663 + i (i=0..49)` | Welt-/Tür-/Hebel-Zustandsblock 0x3b98 | N112 | `suspected` | `uncertain` |
| 86 | `party_combat_flags` | `4713` | `0x3cee` | 25 | `u8` | `5×5` | `4713 + 5*c + j (c=0..4, j=0..4)` | Kampf-/Haltungsflags je Slot | N117 §2 | `known` | `uncertain` |
| 87 | `party_skill_melee_a` | `4738` | `0x3d0c` | 5 | `u8` | `5` | `4738 + c (c=0..4)` | Waffen-Skill Nahkampf Gruppe A | N117 §1 | `known` | `proven` |
| 88 | `party_skill_melee_b` | `4743` | `0x3d14` | 5 | `u8` | `5` | `4743 + c (c=0..4)` | Waffen-Skill Nahkampf Gruppe B | N117 §1 | `known` | `proven` |
| 89 | `party_skill_thrown` | `4748` | `0x3d1c` | 5 | `u8` | `5` | `4748 + c (c=0..4)` | Waffen-Skill Wurfwaffen | N117 §1 | `known` | `proven` |
| 90 | `party_skill_ranged` | `4753` | `0x3d24` | 5 | `u8` | `5` | `4753 + c (c=0..4)` | Waffen-Skill Projektilwaffen | N117 §1 | `known` | `proven` |
| 91 | `party_skill_3d2c` | `4758` | `0x3d2c` | 5 | `u8` | `5` | `4758 + c (c=0..4)` | Skill-Tabelle 0x3d2c | Save-Map | `suspected` | `uncertain` |
| 92 | `party_skill_3d34` | `4763` | `0x3d34` | 5 | `u8` | `5` | `4763 + c (c=0..4)` | Skill-Tabelle 0x3d34 | Save-Map | `suspected` | `uncertain` |
| 93 | `party_skill_3d3c` | `4768` | `0x3d3c` | 5 | `u8` | `5` | `4768 + c (c=0..4)` | Skill-Tabelle 0x3d3c | Save-Map | `suspected` | `uncertain` |
| 94 | `party_skill_3d44` | `4773` | `0x3d44` | 5 | `u8` | `5` | `4773 + c (c=0..4)` | Skill-Tabelle 0x3d44 | Save-Map | `suspected` | `uncertain` |
| 95 | `front_melee_slots` | `4778` | `0x3d54` | 3 | `u8` | `3` | `4778 + s (s=0..2)` | Nahkampf-Frontfeld-Belegung (0=frei, sonst NPC-ID) | N117 §3, N121 §1 | `known` | `proven` |
| 96 | `npc_home_x` | `4781` | `0x3d5a` | 70 | `u8` | `70` | `4781 + n (n=0..69)` | Heimat-/Anker-X-Koordinaten der 70 Welt-NPCs | N120 §2, N121 §1 | `known` | `proven` |
| 97 | `npc_home_y` | `4851` | `0x3da2` | 70 | `u8` | `70` | `4851 + n (n=0..69)` | Heimat-/Anker-Y-Koordinaten der 70 Welt-NPCs | N120 §2, N121 §1 | `known` | `proven` |
| 98 | `party_status_icons` | `4921` | `0x3dec` | 50 | `u8` | `5×10` | `4921 + 10*c + k (c=0..4, k=0..9)` | Aktive Status-/Buff-Icon-Liste je Party-Slot | N111, N116 | `known` | `proven` |
| 99 | `party_stack_counts` | `4971` | `0x3e22` | 50 | `u8` | `5×10` | `4971 + 10*c + (Code + 66) (c=0..4, Code=-66..-57)` | Stapelzähler je Figur (Caps 5/20/10) | N103, N108, N109, N117 | `known` | `proven` |
| 100 | `party_prepared_spell` | `5021` | `0x3ee6` | 5 | `u8` | `5` | `5021 + c (c=0..4)` | Vorbereiteter Zauber (Spruch-ID) je Party-Slot | N116 §1.1 | `known` | `proven` |
| 101 | `party_alchemy_flag_a` | `5026` | `0x3eee` | 5 | `u8` | `5` | `5026 + c (c=0..4)` | Permanentes Alchemie-/Schutzflag A (FRISE -> GERDEP) | N120 §2 | `known` | `proven` |
| 102 | `party_alchemy_flag_b` | `5031` | `0x3ef6` | 5 | `u8` | `5` | `5031 + c (c=0..4)` | Permanentes Alchemie-/Schutzflag B (verhindert -5 HP in GERDEP) | N120 §2 | `known` | `proven` |
| 103 | `party_alchemy_flag_c` | `5036` | `0x3efe` | 5 | `u8` | `5` | `5036 + c (c=0..4)` | Permanentes Alchemie-/Schutzflag C (FRISE -> INTMAIS) | N120 §2 | `known` | `proven` |
| 104 | `party_alchemy_flag_d` | `5041` | `0x3f06` | 5 | `u8` | `5` | `5041 + c (c=0..4)` | Permanentes Alchemie-/Schutzflag D (FRISE -> GERDEP) | N120 §2 | `known` | `proven` |
| 105 | `world_flags_3f18` | `5046` | `0x3f18` | 120 | `u8` | `120` | `5046 + i (i=0..119)` | Welt-/Interaktions-/Türflags 0x3f18 | N112 | `suspected` | `uncertain` |
| 106 | `tail_reserve_41ea_unused` | `5166` | `0x41ea` | 50 | `opaque` | `50` | `5166 + b (b=0..49)` | Unbenutzter 50-Byte-Reserveblock am Save-Ende | N120 §1 | `unknown` | `n/a` |

## 3. Synthetische Testvektoren (`5216`-Byte-Nullpuffer)

Alle `9` Vektoren sind rein synthetisch (Basis: `5216` Nullbytes + gezielte Byte-Patches) und in `ishar1-typed-codec-spec.json` unter `testVectors` abgelegt:

| ID | Zweck | Patch (Offset: Hex) | Ziel-Feld & Index | Erwartet | Round-Trip |
|---|---|---|---|---|---|
| **TV-01** | BE16-Byte-Reihenfolge (Skalar party_x, Save 2..3) | `2:0102` | `party_x[0]` | `258` | bitidentisch (`PASS`) |
| **TV-02** | s16 negativ (-1) im Inventar (Save 498..499, Slot c=0, k=0) | `498:ffff` | `party_inventory[0, 0]` | `-1` | bitidentisch (`PASS`) |
| **TV-03** | s16 Zweihand-Sperrmarker (-125) im Handslot (Save 518..519, c=0, k=10) | `518:ff83` | `party_inventory[0, 10]` | `-125` | bitidentisch (`PASS`) |
| **TV-04** | s8 negativ (-1) in Beziehungsmatrix (Save 4004, a=0, b=1) | `4004:ff` | `party_relations[0, 1]` | `-1` | bitidentisch (`PASS`) |
| **TV-05** | s8 negativ (-41) in Welt-NPC-Haltung (Save 3727, n=39) | `3727:d7` | `npc_attitude[39]` | `-41` | bitidentisch (`PASS`) |
| **TV-06** | Gold-Doppelwort (Tausender 478+2c BE16 + Rest 3993+2c BE16, c=1 -> 2345) | `480:0002`, `3995:0159` | `party_gold_thousands[1]` | `2 + `345` (= `2345`)` | bitidentisch (`PASS`) |
| **TV-07** | Zauberbuch 1-Byte-Stride (Save 788 + 20*1 + 2 = 810, c=1, k=2 -> 18) | `810:12` | `party_spellbook[1, 2]` | `18` | bitidentisch (`PASS`) |
| **TV-08** | Stapelzähler Code -58 (Save 4971 + 10*2 + 8 = 4999, c=2, j=8 -> 15) | `4999:0f` | `party_stack_counts[2, 8]` | `15` | bitidentisch (`PASS`) |
| **TV-09** | Opaque-Passthrough & Round-Trip-Identität (Save 5166..5167) | `5166:a55a` | `tail_reserve_41ea_unused[0]` | `a55a` | bitidentisch (`PASS`) |
