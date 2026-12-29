# Ishar 1 — Vorzeichen-Klärung für den typisierten Save-Codec (statisch)

- **Geltungsbereich:** Alle `24` Felder mit `signCertainty: "uncertain"` aus `ishar1-typed-codec-spec.json` (v1 bleibt unverändert), gescannt über alle `98` entpackten Ishar-1-`.IO`-Skripte (`MAIN.IO` `27c5834de005`, `FRISE.IO` `3bd158963fda`, `GEREN.IO` `60405e4537ab`, `DPLT.IO` `75182e25511b`, `GERDEP.IO` `8b3f93c1acf8`, `ITAVERNE.IO` `f3bed78c5fb9`, `MCAVE.IO` `900c2c9d8d9a`, `MESSAGE.IO` `38c1082c5901`, `MONSTRE.IO` `504436efd520`, `PARAM.IO` `f42ea12ceffa`, `TELEP.IO` `c4f6ea8f4519`).
- **Aktualisierte Spezifikation:** `ishar1-typed-codec-spec.v2.json` (Summe `5216` Bytes, `107` Offsets gegen Kit `d4fa015` / `MAIN.IO` verifiziert, `13/13` synthetische Testvektoren `PASS`).
- **Regeln:** Keine Originalwerte, strikte **Ishar-1-SAV-Schreibsperre**, Hochstufung nur mit direktem Bytecode-Beleg.

---

## 1. Vorzeichen- und Vergleichssemantik der ALIS-VM (`known`)

- **Registerbreite:** Die ALIS-VM arbeitet in ihren Integer-Registern (`D6`/`D7`) durchgängig mit **vorzeichenbehafteten 16-Bit-Werten (`-32768..32767`)** (`signed(n) = ((n & 0xFFFF) ^ 0x8000) - 0x8000`, bestätigt durch `src/lib/ishar/original-alis-expression.ts` im Kit `d4fa015`).
- **Ladebreite & Sign-Extension:**
  - Byte-Zugriffe (`omainb`/`omaintc`/`olocb`) laden 8-Bit-Werte im Zweierkomplement mit **Sign-Extension** (`s8 → s16`, `-128..127`).
  - Wort-Zugriffe (`omainw`/`omainti`/`olocw`) laden 16-Bit-Werte im Zweierkomplement (`s16`, `-32768..32767`).
- **Vergleichsoperatoren:** Alle Ordnungsvergleiche (`oinf` `<`, `oinfeg` `<=`, `osup` `>`, `osupeg` `>=`) sowie `oabs` und `csub` sind **vorzeichenbehaftet (signed)**. ALIS besitzt keine separaten unsigned-Branch-Opcodes.

---

## 2. Ergebnis je Feld (`24` Felder: `8 signed`, `14 unsigned`, `2 uncertain`)

| Feld | MAIN | Save | v1-Typ | v2-Typ | Ergebnis | Wichtigster Bytecode-Beleg |
|---|---|---|---|---|---|---|
| `alchemy_or_clock_3e54` | `0x3e54` | `10` | `BE16` | `BE16` | `unsigned` | `FRISE.IO` (`3bd158963fda`) `0x04526..0x04553`, `0x0518f..0x05261`: nur positive Rezept-Summen (`0..2110`) + Nullung. |
| `alchemy_or_clock_3e56` | `0x3e56` | `12` | `BE16` | `BE16` | `unsigned` | `FRISE.IO` (`3bd158963fda`) `0x044d0..0x044fd`, `0x0518f..0x05261`: nur positive Rezept-Summen (`0..1012`) + Nullung. |
| `loot_gold_units` | `0x3f0c` | `14` | `BE16` | **`s16`** | **`signed`** | `FRISE.IO` (`3bd158963fda`) `0x068df`: explizit mit signed `oabs` gelesen. |
| `loot_gold_thousands` | `0x3f0e` | `16` | `BE16` | **`s16`** | **`signed`** | `FRISE.IO` (`3bd158963fda`) `0x068d5`: explizit mit signed `oabs` gelesen. |
| `world_event_421c` | `0x421c` | `26` | `BE16` | `BE16` | **`uncertain`** | `MAIN.IO` (`27c5834de005`) `0x02446` signed `oinf(3)`; Wertebereich von `odirw(0xdc)` in `MONSTRE.IO` (`504436efd520`)/`TELEP.IO` (`c4f6ea8f4519`) offen. |
| `world_event_421d` | `0x421d` | `28` | `BE16` | `BE16` | `unsigned` | `MAIN.IO` `0x017ff`/`0x019c0` & `TELEP.IO` `0x0018a`/`0x00437`: reines `0/1`-Flag. |
| `area_scene_id` | `0x3eac` | `32` | `BE16` | `BE16` | `unsigned` | `MAIN.IO` `0x022bd`, `DPLT.IO` (`75182e25511b`) `0x0061a`, `GERDEP.IO` (`8b3f93c1acf8`) `0x01180`: nur `0..19`. |
| `party_hp` | `0x1542` | `468` | `BE16` | **`s16`** | **`signed`** | `FRISE.IO` `0x00985`/`0x0644e` & `GEREN.IO` (`60405e4537ab`) `0x00ba9`: `csub` + signed `oinf(0)`/`oinfeg(0)` vor synchronem Clamp auf `0`. |
| `party_alignment` | `0x16cc` | `778` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x0123b`/`0x01489`: nicht-negativer Gesinnungswert, keine Negativ-Sentinels. |
| `party_armor_total` | `0x16d4` | `783` | `u8` | `u8` | **`uncertain`** | `FRISE.IO` `0x03bbb..0x04767`: wiederholtes `csub` ohne `0`-Clamp; regulär `>= 0`, aber Underflow-Pfad bei inkonsistentem Save offen. |
| `npc_hp` | `0x1b22` | `1728` | `BE16` | **`s16`** | **`signed`** | `FRISE.IO` `0x0678a`/`0x067e8` & `GEREN.IO` `0x00d47`/`0x00e15`: `csub` + signed `oinfeg(0)` vor synchronem Clamp auf `0`. |
| `npc_gold_units` | `0x1bb0` | `1868` | `BE16` | **`s16`** | **`signed`** | `FRISE.IO` `0x068c8`: explizit mit signed `oabs` gelesen. |
| `npc_class` | `0x1e76` | `2568` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x01207`: direkt als nicht-negativer Array-Index in `0x379c` genutzt. |
| `npc_alignment` | `0x206e` | `3058` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x01246`/`0x035e3`, `PARAM.IO` (`f42ea12ceffa`) `0x008f2`: nach `0x16cc` kopiert, keine Negativ-Sentinels. |
| `npc_gold_thousands` | `0x369a` | `3783` | `BE16` | **`s16`** | **`signed`** | `FRISE.IO` `0x068bb`: explizit mit signed `oabs` gelesen. |
| `npc_flag_3728` | `0x3728` | `3923` | `u8` | **`s8`** | **`signed`** | `GEREN.IO` (`60405e4537ab`) `0x00243` & `0x0027f`: expliziter Negativ-Sentinel `oimmb(-1)`. |
| `world_door_state_3b64` | `0x3b64` | `4613` | `u8` | `u8` | `unsigned` | `GERDEP.IO` `0x01656` & `MCAVE.IO` (`900c2c9d8d9a`) `0x0318f`: reines `0/1`-Flag. |
| `world_door_state_3b98` | `0x3b98` | `4663` | `u8` | `u8` | `unsigned` | `MCAVE.IO` `0x0362f`/`0x036b5`: reines `0/1`-Flag. |
| `party_combat_flags` | `0x3cee` | `4713` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x01c73`/`0x01c8e` & `GEREN.IO` `0x00c1a`: reines `0/1`-Flag. |
| `party_skill_3d2c` | `0x3d2c` | `4758` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x01d60..0x01dbc`: Prozent-Skill `0..100` (Vergleiche mit `60`/`70`). |
| `party_skill_3d34` | `0x3d34` | `4763` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x01ee0..0x01f13`: Prozent-Skill `0..100` (Vergleiche mit `20`/`35`/`60`). |
| `party_skill_3d3c` | `0x3d3c` | `4768` | `u8` | `u8` | `unsigned` | `FRISE.IO` `0x01c45` & `MESSAGE.IO` (`38c1082c5901`) `0x00551`: Prozent-Skill gegen `rnd(100)`. |
| `party_skill_3d44` | `0x3d44` | `4773` | `u8` | `u8` | `unsigned` | `MESSAGE.IO` `0x0061b` & `0x01a1c`: Prozent-Skill `0..100` (Vergleich `> 65`). |
| `world_flags_3f18` | `0x3f18` | `5046` | `u8` | **`s8`** | **`signed`** | `PARAM.IO` `0x02be0` & `ITAVERNE.IO` (`f3bed78c5fb9`) `0x009d6`/`0x00a4d`: expliziter Leer-Sentinel `oimmb(-1)`. |

---

## 3. Folgen für den Codec (`known`)

1. **HP-Felder (`0x1542` Party-HP und `0x1b22` NPC-HP) — Save-Zeitpunkt vs. Clamp:**
   - Nach einem Treffer (`csub`) kann sowohl `0x1542` als auch `0x1b22` **kurzzeitig im RAM negativ** werden; beide werden jedoch **im selben synchronen Tick noch vor dem nächsten `cstop` / Save-Einstieg** auf `0` geklemmt (`FRISE 0x009a3`, `0x06489`, `0x06845`; `GEREN 0x00bba`, `0x00e15`).
   - Reguläre Saves enthalten daher `>= 0`. Trotzdem muss der Codec beide als **`s16`** dekodieren: Sollte ein Save einen negativen Wert (z. B. `0xFFFF`) enthalten, behandelt ihn die ALIS-VM wegen `osup(0)` als **`-1` (tot)** — ein unsigned `u16`-Codec würde ihn fälschlich als `65535` HP lesen.
2. **Neu erkannte `s8`-Sentinels (`0x3728` und `0x3f18`):**
   - Beide Felder enthalten im regulären Betrieb `0xFF` als `-1`-Sentinel (`GEREN.IO` bzw. `ITAVERNE.IO`/`PARAM.IO`). Als `u8` dekodiert (`255`) würden Leer- und Reset-Prüfungen fehlschlagen; v2 korrigiert beide auf **`s8`**.
3. **Gold-`oabs`-Felder (`0x1bb0`, `0x369a`, `0x3f0c`, `0x3f0e`):**
   - Werden in `FRISE.IO` mit signed `oabs` gelesen; v2 führt sie konsistent als **`s16`**.
4. **Offen bleibende Felder (`0x421c`, `0x16d4`):**
   - Bleiben in v2 ehrlich auf `signCertainty: "uncertain"`. Bei `0x16d4` sollte eine spätere Laufzeit vor dem `csub`-Ablegen auf Unterlauf prüfen oder den Gesamtwert direkt aus `0x1568` neu summieren.
