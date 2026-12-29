# Ishar 1 — Vertrag für Party-Aufnahme, Entlassung, Abstimmung und Wiederkehr (statisch)

- **Geltungsbereich:** Lokales Ishar-1-DOS-Profil (`FRISE.IO` `3bd158963fda`, `ITAVERNE.IO` `f3bed78c5fb9`, `TEXTIN.IO` `d1f987bc6e74`, `BUSTE.IO` `883f807a2b3b`, `MAIN.IO` `27c5834de005`). Keine Aussage über andere Editionen oder Plattformen.
- **Abnahmegrenze:** Rein statische Bytecode- und Save-Layout-Analyse. Es gilt eine strikte **Ishar-1-SAV-Schreibsperre**; es wurden keine Spielstände geschrieben und keine native Laufzeit-Abnahme durchgeführt. Keine Originalnamen, keine Stammdatenwerte, keine Klassen-IDs, keine Originaltexte — nur Konstanten, Adressen und Writes.
- **Statusskala:** `known` (direkt aus entpacktem Bytecode und Save-Sequenz belegt), `suspected` (strukturell nahegelegt), `unknown` (nicht statisch belegt).
- **Save-Format (`5216` Bytes):** 16-Bit-Skalare (`0x75`/`0x74`) sind `BE16`; Block-Arrays (`0x78`/`0x77`) sind 1:1 in `MAIN`-Reihenfolge abgelegt (Party-Slot `s ∈ {0..4}`, NPC-Index `n`).

---

## 1. Aufnahme (`FRISE.IO` `3bd158963fda`, `ITAVERNE.IO` `f3bed78c5fb9`, `TEXTIN.IO` `d1f987bc6e74`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; alle `.IO`-Skripte im Profil wurden auf Signal `24` (`oimmb(24)`), `cfindtyp 0x0004` sowie `0x3908`/`0x41e4`-Writes gescannt.

### 1.1 Alle 3 Einstiegswege in `FRISE.IO L_0100d`

| # | Einstiegsweg | Quelle & Trigger | Gate vor `L_0100d` | `dirb(0x8c)` | Kosten | Status |
|---:|---|---|---|---|---|---|
| **1** | **Taverne** | `ITAVERNE.IO` (`f3bed78c5fb9`, `L_008bb → 0x00a29`): Signal `24` mit `n = 0x3f18[t][p]` an `FRISE.IO` (`L_00080`) | Pool-Platz `p ∈ 0..7` in Taverne `t` belegt (`Save 5046 + 8t + p != -1`); `0x3ead` vorab `= 0` | `1` | kostenlos | `known` |
| **2** | **Welt-NPC-Begegnung** | `FRISE.IO` (`0x00fc9..0x0100d`): Aktionsmenü → Zielwahl `L_02d78` (`MAIN 0x2339 = 1`) → Klick auf 3D-Entität | `cmatent == 1` (`olocw(0x0104) == 1`), `n = ohimb(ent, 0x0d)`, **`MAIN 0x22f2[n] ∈ {15, 100}`** (`Save 3688 + n`) | `0` | kostenlos | `known` |
| **3** | **Skript-Ereignis NPC `27`** | `TEXTIN.IO` (`d1f987bc6e74`, `0x000a7..0x000e0`, samt Sprachvarianten): Signal `24` mit `n = 27` an `FRISE.IO` (`L_00080`) | `dirb(0x0c) == 9 && MAIN 0x41e4 == 2 && dirb(0xe4) == 1`; schreibt vor Signal **`Save 20..21 = 1`** (`0x41e4 = 1`) | `1` | kostenlos | `known` |

### 1.2 Gates, Abstimmung und Slot-Wahl (`FRISE.IO L_0100d..L_013ff`)

1. **Sonder-Bypass NPC `27` (`0x01012..0x0101f`):** Ist `n == 27`, springt `FRISE.IO` sofort nach `L_013d3` (Slot-Wahl) — **ohne** Vorschau (`L_01148`), **ohne** Voll-Gate (`live_count < 5`), **ohne** Abstimmung (`L_011d6`) und **ohne** Endbestätigung (`L_0133b`).
2. **Vorschau & Vorbestätigung (`L_01148`):** Abbruch (Button `2` / Rechtsklick) → 0 Save-Writes.
3. **Voll-Gate (`0x01287`):** Zählt `live_count` (Slots `0..4` mit `Klasse != -1 && HP > 0`). Bei `live_count >= 5` → Ablehnung (`L_0166d`), **0 Save-Writes**.
4. **Abstimmung (`0x011e8..0x0132f`):** Jedes lebende Mitglied `j` (`Klasse != -1 && HP > 0`) stimmt über den berechneten Wert `v_j` (`0x379c` + `2 · 0x3eb2` − `|0x16cc_j − 0x206e[n]|`): `v_j > 0` Ja, `v_j == 0` Enthaltung, `v_j < 0` Nein. Angenommen bei **`yes >= no`** (`0x01327`) + Endbestätigung `L_0133b`; sonst Ablehnung (`L_0161d`), **0 Save-Writes**.
5. **Slot-Wahl (`0x013d8..0x013fd`):** Erster Slot `s ∈ 0..4` mit **`HP 0x1542[s] == 0`** (`Save 468 + 2s == 0`). Sowohl ein leerer als auch ein toter Slot wird direkt überschrieben.

### 1.3 Save-Writes und Write-Reihenfolge bei Aufnahme (`L_013ff..L_01619`, `L_03543`)

**Write-Reihenfolge (`known`):**

1. **`L_03543` (`0x03543..0x039f8`) — Charakterblock, Inventar, Zauber, Fertigkeiten:**
   - **Charakterblock (aus NPC-Stammdaten `n` in Slot `s` kopiert):**
     - `0x150c` (`Save 418 + 8s`, 8 B), `0x166c` (`Save 733 + s`), `0x1664` (`Save 728 + s`, Klasse), `0x167c` (`Save 738 + s`),
     - `0x1542` (`Save 468 + 2s`, HP = `0x1b22[n]`), `0x1684` (`Save 743 + s`), `0x168c` (`Save 748 + s`), `0x1694` (`Save 753 + s`), `0x169c` (`Save 758 + s`), `0x16a4` (`Save 763 + s`), `0x16cc` (`Save 778 + s`),
     - `0x154e` (`Save 478 + 2s`, Gold-k = `0x1bb0[n]`), `0x3770` (`Save 3993 + 2s`, Gold-u = `0x369a[n]`), `0x16d4` (`Save 783 + s`),
     - `0x155a` (`Save 488 + 2s`, maxHP = `0x1b22[n]`),
     - `0x16bc` (`Save 773 + s`, Sättigung = **`100`**), `0x16b4` (`Save 768 + s`, Mental = **`100`**).
   - **Inventar (`0x1568[s][k]`, `Save 498 + 26s + 2k`):**
     - `k = 0..2`: aus NPC-Stammdaten (`0x20b8[n, k]`) geladen (`0x0364c..0x0366f`),
     - `k = 3..11`: explizit auf **`0`** genullt (`0x03676..0x03690`),
     - **`k = 12` (Quirk, `known`):** wird in `L_03543` **nicht** überschrieben (Alter Slot-Inhalt bleibt stehen).
   - **Zauber (`0x16de[s][k]`, `Save 788 + 20s + 2k`):** `k = 0..2` aus `0x221e[n, k]` kopiert, `k = 3..9` auf `0` genullt (`0x03697..0x036db`).
   - **8 Fertigkeiten (`0x3d0c..0x3d44`, `Save 4738..4777`):** Aus Klasse + Attributen (`0x169c`/`0x16a4`) berechnet und in Slot `s` geschrieben (`0x039a8..0x039f8`).
   - **Stapelzähler (`0x3e22[s][0..9]`, `Save 4971 + 10s + j`):** Werden in `L_03543` **nicht** angefasst und **nicht** genullt (`known`).
2. **NPC-ID (`0x01413`):** `0x3908[s] = n` (`Save 4028 + s`).
3. **Welt-Entität & Welt-NPC-HP (`0x0141e..0x0142e`):** Bei `dirb(0x8c) == 0` (Welt-NPC) `ckill olocw(0x015e)`; in allen Fällen **`0x1b22[n] = 0`** (`Save 1728 + 2n`).
4. **Beziehungsmatrix (`0x01439..0x014e0`):** Für jedes lebende Mitglied `j` symmetrische Einträge `Save 4003 + 5j + s` und `Save 4003 + 5s + j` (`0x377e`; Quirk ohne `−1` auf `0x166c`).
5. **Formationsraster (`0x01534..0x01582`):** Schreibt `s + 1` in die erste freie Zelle (`== 0`) von `0x364c` (`Save 3758..3782`, Zeilen `4 → 0`, Spalten `0 → 4`).
6. **Nachlauf (`0x01584..0x01619`):**
   - Bei `dirb(0x8c) == 0`: `csend Signal 23` an `MAIN`.
   - Bei `dirb(0x8c) == 1 && n != 27`: setzt `0x3ead = 1` und weckt `ITAVERNE.IO` (`0x00a4d`: schreibt **`Save 5046 + 8t + p = -1`**).
   - Sendet `Signal 22` an `BUSTE.IO` (`883f807a2b3b`, reiner Redraw, 0 Save-Writes).

---

## 2. Entlassung und Abstimmung (`FRISE.IO L_0176c..L_01998`)

**Status:** `known`.  
**Abnahmegrenze:** Rein statisch; Desertion in `ITAVERNE.IO` (`0x006e7..0x008ba`) nur als Querverweis zum bestehenden Tavernenvertrag.

- **Gates (`0x01787..0x017b1`):** Ziel-Slot `t != -1`, `0x1664[t] != -1` (besetzt), `0x1542[t] > 0` (lebend), **`t != Akteur`** (`odirb(0x13) != odirb(0x11)`). Sonst **0 Save-Writes**.
- **Vetos:** Es gibt **keine** NPC-ID-Sondervetos in `L_0176c` (auch NPC `27` ist regulär entlassbar).
- **Mehrheitsregel (`0x017ce..0x018b9`):** Alle lebenden Mitglieder `j != t` (`0x1664[j] != -1 && 0x1542[j] > 0`) stimmen anhand von `Save 4003 + 5j + t` (`0x377e`):
  - `< 0` = **Ja** (`dirb(0x67) += 1`),
  - `== 0` = **Enthaltung**,
  - `> 0` = **Nein** (`dirb(0x68) += 1`).
  - Angenommen bei **`yes >= no`** (`0x018b1`) und anschließender Endbestätigung `L_018c5`; bei `yes < no` oder Abbruch **0 Save-Writes**.
- **Writes bei Entlassung (`0x0195a..0x01980` → `L_00a76` + `L_06dbe`):**
  1. `0x1542[t] = 0` (`Save 468 + 2t`, HP),
  2. `0x3908[t] = -1` (`Save 4028 + t`, NPC-ID),
  3. `0x1664[t] = -1` (`Save 728 + t`, Klasse),
  4. **Gold (`0x154e[t] = 0`, `Save 478 + 2t`; `0x3770[t] = 0`, `Save 3993 + 2t`):** wird **genullt (verloren)**, nicht an die Party übertragen,
  5. `L_06dbe`: nullt Flags (`0x3eee/0x3ef6/0x3efe/0x3f06`, `0x3ee6`), Timer (`0x1610/0x1658/0x15ec/0x164c`), **XP (`0x1536[t] = 0`, `Save 458 + 2t`)**, entfernt `t + 1` aus Raster `0x364c` (`Save 3758..3782`), setzt bei `NPC-ID == 27` zunächst `0x41e4 = -1`,
  6. **Sonderwrite NPC `27` (`0x0196d..0x0197a`):** überschreibt bei `n == 27` direkt nach `L_00a76` **`MAIN 0x41e4 = 2`** (`Save 20..21`).
- **Inventar und Stapel bei Entlassung (`known`):** Weder `L_0176c` noch `L_00a76`/`L_06dbe` werfen Inventar auf den Boden, übertragen es oder nullen es. **`0x1568[t]` (`Save 498 + 26t + 2k`) und `0x3e22[t]` (`Save 4971 + 10t + j`) bleiben im Slot stehen**, bis der Slot neu belegt wird (`L_03543` überschreibt dann `k = 0..11`, lässt `k = 12` und `0x3e22[t]` aber unverändert).

---

## 3. Wiederkehr und Flags (`known`)

| Abgangsart | Tavernen-Pool `0x3f18` (`Save 5046`) | Welt-NPC-HP `0x1b22[n]` (`Save 1728 + 2n`) | Sonderflag `0x41e4` (`Save 20..21`, nur NPC `27`) | Wiederkehr möglich? |
|---|---|---|---|---|
| **Entlassung** (`n != 27`) | kein Rückschreiben (bleibt `-1`) | bleibt `0` | unverändert | **nein** (`known`) |
| **Entlassung** (`n == 27`) | nicht im Pool | bleibt `0` | wird auf **`2`** gesetzt (`0x0197a`) | **ja** über `TEXTIN.IO` (`0x000b3`: `0x41e4 == 2 → 1` + Signal `24, 27`) (`known`) |
| **Desertion** (`ITAVERNE.IO 0x006e7..0x008ba`) | kein Rückschreiben | bleibt `0` | bei `L_00a37`/`L_06dbe` auf `-1` (falls NPC `27`) | **nein** (`known`) |
| **Tod** (`FRISE.IO L_06c57 → L_00a37`) | kein Rückschreiben | bleibt `0` | **`-1`** (`L_06dbe`) | **nein** (`known`; für NPC `27` sperrt `0x41e4 == -1` die Wiederaufnahme) |

---

## 4. Unterschiede zu Ishar 2 (`known`)

1. **Drei Aufnahmewege inkl. Welt-NPC-Begegnung (`0x22f2[n] ∈ {15, 100}`) und NPC-`27`-Bypass:** Neben Taverne (`ITAVERNE.IO`) rekrutiert `FRISE.IO` Welt-NPCs direkt nach Klick (`dirb(0x8c) == 0`, `ckill`, `0x1b22[n] = 0`); NPC `27` umgeht per `TEXTIN.IO` + `0x01012` Vorschau, Voll-Gate und Abstimmung.
2. **Inventar & Stapel bei Aufnahme/Entlassung:** Bei Entlassung bleiben Inventar (`0x1568`) und Stapel (`0x3e22`) im Slot (Gold wird genullt). Bei Neuaufnahme in den Slot überschreibt `L_03543` nur `k = 0..11` (`0..2` Stammdaten, `3..11` = `0`); **`k = 12` und Stapel `0x3e22` werden nicht genullt**.
3. **Keine Wiederkehr außer NPC `27` (`Save 20..21`):** Kein Pool-Rückschreiben, keine Wiederherstellung von `0x1b22[n]`; nur NPC `27` kehrt bei Entlassung über `0x41e4 = 2` zurück (Tod setzt `0x41e4 = -1`).
4. **Abstimmung bei Entlassung:** Nutzt direkt `Save 4003 + 5j + t` (`< 0` Ja, `== 0` Enthaltung, `> 0` Nein, Schwelle `yes >= no`); keine NPC-Sondervetos.
5. **Rekrutierungskosten:** Immer kostenlos (kein Goldabzug bei Aufnahme).

---

## 5. Statischer Kit-Abgleich (`workbench/playable-slice`, Commit `d4fa015`)

**Status:** `known` (nur lesend per `git show d4fa015:<pfad>` geprüft; `HEAD` blieb unverändert auf `bb42748`).  
**Abnahmegrenze:** Rein statische Inspektion; keine Builds, keine Tests, keine native Abnahme.

- `src/lib/ishar/original-tavern.ts` und `src/lib/ishar/original-tavern-dialogue.ts` bilden ausschließlich **Ishar 2** ab (`isOriginalSave` = Ishar-2-Profil).
- `src/lib/ishar/ishar1-save-layout.ts` liest das `5216`-Byte-Rohlayout (inkl. `Save 20`, `418..788`, `1728`, `3688`, `3758`, `3993`, `4003`, `4028`, `4738..4777`, `4971`, `5046`), enthält aber **keine** Ishar-1-Laufzeit-Abbildung für Aufnahme, Abstimmung, Entlassung oder Wiederkehr.

---

## 6. Synthetische Testfälle (direkt nachbaubar)

Alle Testfälle beziehen sich auf einen synthetischen `5216`-Byte-Save-Puffer im Layout von `MAIN.IO` `27c5834de005` (rein statische Spezifikation; keine Original-Stammdatenwerte):

1. **TF-01 — Tavernen-Aufnahme in leeren Slot `s = 2` (`yes >= no`):**
   - *Vorbedingung:* Slots `0..1` lebend (`HP > 0`), Slot `2` leer (`Save 472..473 = 0`), `Save 5046 + 8t + p = 12`, `Save 1752..1753 = 40` (`0x1b22[12]`).
   - *Erwartung:* `L_03543` schreibt Charakterblock (`Save 468+4 = 40`, `Save 488+4 = 40`, `Save 775 = 100`, `Save 770 = 100`, `Save 498+52+0..4` aus Stammdaten, `k = 3..11` = `0`, 8 Fertigkeiten); `Save 4030 = 12`, `Save 1752..1753 = 0`, symmetrische `Save 4003`-Werte, Rasterzelle `3` in `Save 3758..3782`, `ITAVERNE` schreibt `Save 5046 + 8t + p = -1`.
2. **TF-02 — Welt-NPC-Aufnahme (`dirb(0x8c) == 0`, `Save 3688 + n == 100` vs. `!= 15/100`):**
   - *Fall A:* Klick auf Entität `n = 29` mit `Save 3717 = 100`, `live_count < 5`, `yes >= no` → Aufnahme wie TF-01, `ckill` der 3D-Entität, `Save 1786..1787 = 0`, Signal `23` an `MAIN` (kein Pool-Write).
   - *Fall B:* `Save 3717 = 50` → Abbruch an `0x01009`, **0 Save-Writes**.
3. **TF-03 — Aufnahme abgelehnt (`live_count == 5` oder `yes < no`):**
   - *Erwartung:* **0 Save-Writes**; Pool-Eintrag `Save 5046 + 8t + p` und `Save 1728 + 2n` bleiben unverändert.
4. **TF-04 — Entlassung (`t = 1`, `n = 12`, `yes >= no`) → Inventar/Stapel bleiben, Gold & Slot genullt:**
   - *Vorbedingung:* Slot `0` (Akteur) mit `Save 4003 + 1 = -3` (Ja), Slot `1` (`n = 12`, `HP = 25`, `Gold = (2, 300)`, `Save 524..525 = 7`, `Save 4981 = 4`).
   - *Erwartung:* `Save 470..471 = 0`, `Save 4029 = -1`, `Save 729 = -1`, `Save 480..481 = 0`, `Save 3995..3996 = 0`, `Save 460..461 = 0` (XP), Rasterzelle `2 → 0`; **Inventar (`Save 524..525 = 7`) und Stapel (`Save 4981 = 4`) bleiben stehen**; `Save 5046..5165` und `Save 1752..1753` unverändert (keine Wiederkehr).
5. **TF-05 — Neuaufnahme in zuvor entlassenen Slot `s = 1` (Rest-Quirk `k = 12` & `0x3e22`):**
   - *Vorbedingung:* Slot `1` nach TF-04 mit Restwerten `Save 548..549 = 9` (`k = 12`) und `Save 4981 = 4` (`0x3e22[1][0]`).
   - *Erwartung:* `L_03543` überschreibt `k = 0..11`, **lässt `Save 548..549 = 9` und `Save 4981 = 4` unverändert**.
6. **TF-06 — NPC-`27`-Sonderzyklus (Entlassung → Wiederkehr vs. Tod):**
   - *Fall A (Entlassung):* Entlassung von NPC `27` setzt `Save 20..21 = 2` (`0x0197a`). Auslösung von `TEXTIN.IO` (`dirb(0x0c) == 9`, `dirb(0xe4) == 1`) setzt `Save 20..21 = 1` und sendet Signal `24, 27` → `FRISE` umgeht Vorschau/Voll-Gate/Abstimmung (`0x01012`) und nimmt NPC `27` direkt auf.
   - *Fall B (Tod):* Tod von NPC `27` setzt in `L_06dbe` `Save 20..21 = -1` → `TEXTIN.IO`-Gate `0x41e4 == 2` schlägt fehl (**0 Save-Writes**, keine Wiederkehr).
