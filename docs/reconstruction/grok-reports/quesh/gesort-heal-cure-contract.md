# Ishar 2 – Statischer Vertrag: Heil-, Entgiftungs- & Wiederbelebungs-Zauber in `GESORT.IO` (gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `GESORT.IO` (`71f842f2a804`, 768 Instruktionen, 99,9 % Codebytes) sowie den von dort gerufenen `FRISE.IO`-Signalen `32` (`L_00d89`) und `33` (`L_06f4d`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Eng begrenzt auf Party-/Heil-/Status-/Wiederbelebungszauber (keine Angriffszauber). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Originaltexte.

---

## 1. Einstieg, Kosten & Guards (`GESORT.IO 0x0056c`–`0x00676`, `L_00f3b`, `known`)

- **Aufruf & Spruchbuch-Struktur:**
  - `GESORT.IO` liest für Caster `c = odirb(0x11)` (Seitenindex `page ∈ 0..2`, Slot `slot ∈ 0..8`, gesamt `27` Slots pro Figur):
    - **Spruch-ID (`0x0056c`):** `spell = Save[1341 + 27*c + 9*page + slot]` (`MAIN 0x2f18`, 135 B = 5 × 27 B).
    - **Spruch-Stärke / Kostenbasis (`0x0062f`):** `power = Save[7899 + 27*c + 9*page + slot]` (`MAIN 0x4fde`, 135 B = 5 × 27 B).
  - Einstiegs-Gate Caster (`0x000e8`, `0x001af`): `HP(c) > 0 && class(c) != -1`.
- **MP-/Energie-Gate & Kostenabzug (`L_0060f`, `L_00f3b`):**
  - **Pre-Check (`0x00619`–`0x0062e`):** `Save[1321 + c] > 0` (`MAIN 0x2eee`). Ist `Save[1321 + c] <= 0` → sofortiger Abbruch (`L_00f0b`, **0 Save-Writes**).
  - **Original-Detail (`known`):** Es wird **nur `> 0`** geprüft, **nicht** `>= 3 * power`!
  - **Abzug erst nach erfolgreichem Effekt (`L_00f3b`, `0x00f3b`–`0x00f64`):** `Save[1321 + c] = max(0, Save[1321 + c] - 3 * power)`.
  - **Spruch-Slots (`Save 1341` / `Save 7899`) werden nicht verbraucht** (bleiben unverändert).

---

## 2. Spruch-IDs mit Party-/Heil-/Status-/Wiederbelebungswirkung (`0x00676`, `known`)

**Ja – es gibt einen echten Wiederbelebungszauber (`Spruch 4`, `L_007a6`).** Alle relevanten Zweige in `cswitch2 odirb(0x1b)` (`0x00676`):

| Spruch-ID | Label | Zielart & Ziel-Gate | Wirkung & Save-Writes | Status-Icons (`Save 7579+10t+j`) |
|---:|---|---|---|---|
| **`1`** | `L_006ba` | Einzelziel `t != -1`, **`HP(t) > 0`** | **Heilung:** Schleife `i = 1..Level(c)` (`Save 1291+c`): `hp += rnd(2 + 2*power) + 1`, jeweils geklemmt auf `<= MaxHP(t)` (`Save 1016+2t`); schreibt `Save 996+2t = hp` | unverändert |
| **`4`** | `L_007a6` | Einzelziel `t >= 0`, **`class(t) != -1 && HP(t) <= 0`** | **Wiederbelebung:** `Save 996+2t (HP) = 1`, `Save 986+2t (XP) = 0`; sendet **Signal `32`** an `FRISE.IO` (`L_00d89`) → trägt `t + 1` in erste freie `0` in `Save 7111` (`0x49e6`, `col=0..4, row=0..4`) ein + Signal `22` an `BUSTE`/`BUSTE2` | unverändert |
| **`9`** | `L_00902` | Einzelziel `t != -1` *(kein `HP > 0`-Gate)* | **Status-Räumung (`0x2e86`):** `Save 1256+2t = 0`; sendet **Signal `33`** an `FRISE.IO` (`L_06f4d(t, 23)`) | entfernt Byte **`23`** + Linkskompaktierung (`0` am Ende) |
| **`10`** | `L_00944` | Einzelziel `t != -1` *(kein `HP > 0`-Gate)* | **Entgiftung (`0x2e92`):** `Save 1266+2t (PendingDmg) = 0`; sendet **Signal `33`** an `FRISE.IO` (`L_06f4d(t, 99)`) | entfernt Byte **`99`** + Linkskompaktierung (`0` am Ende) |
| **`20`** | `L_009d0` (`0x00a24`) | Einzelziel (`odirw(0x38) == -1`) | **Toggle-Status (`0x2e4a`):** Wenn `Save 1206+2t != 0` → `Save 1206+2t = 0` & entfernt Byte `20` direkt aus `Save 7579+10t` (Linkskompaktierung); sonst `Save 1206+2t = 1` & fügt Byte `20` via `L_00f65` hinzu | entfernt oder ergänzt Byte **`20`** |
| **`2` / `3`** | `L_0073c` / `L_00771` | Einzelziel `t != -1` *(kein `HP > 0`-Gate)* | **Schutz-/Buff-Timer:** `Save 1216+2t (0x2e56)` bzw. `Save 1246+2t (0x2e7a) = 25 + 5*power` | fügt Byte **`2`** bzw. **`3`** via `L_00f65` hinzu |
| **`5` / `6` / `8`** | `L_007f0` / `L_0084d` / `L_008aa` | **Gesamtparty** (`p = 0..4` mit **`HP(p) > 0 && class(p) != -1`**) | **Party-Buff-Timer:** `5` → `Save 1246+2p = 12 + 5*power` (Icon `3`); `6` → `Save 1216+2p = 12 + 5*power` (Icon `2`); `8` → `Save 1481+2p (0x2faa) = 25 + 5*power` (Icon `8`) | fügt Byte `3` / `2` / `8` je lebendem Slot hinzu |

Hinweis zu Spruch `4` (`known`): Da Wiederbelebung `class(t) != -1 && HP(t) <= 0` verlangt, wirkt sie **nur nach Stufe-1-Tod (`L_05e20`)**, nicht mehr nach endgültiger Slot-Räumung (`L_00c12`, wo `class(t) == -1`).

---

## 3. Exakte Save-Write-Reihenfolge & Ablehnungsfälle (`known`)

### Save-Write-Reihenfolge (Effekt immer VOR MP-Abzug!)
1. **Spruch `1` (Heilung):** `Save 996+2t` (`HP`, geklemmt `<= Save 1016+2t`) → `Save 1321+c` (`max(0, mp - 3*power)`).
2. **Spruch `4` (Wiederbelebung):** `Save 996+2t = 1` → `Save 986+2t = 0` → `FRISE` Signal `32`: `Save 7111` (erste `0` = `t + 1`) → `Save 1321+c` (`max(0, mp - 3*power)`).
3. **Spruch `9` / `10` (Entlähmung / Entgiftung):** `Save 1256+2t = 0` bzw. `Save 1266+2t = 0` → `FRISE` Signal `33`: `Save 7579+10t+0..9` (Byte `23` bzw. `99` entfernen & links kompaktieren) → `Save 1321+c` (`max(0, mp - 3*power)`).
4. **Spruch `20` (Party-Toggle):** `Save 1206+2t` (`0` oder `1`) → `Save 7579+10t+0..9` (Byte `20` entfernen/kompaktieren oder an erster `0` einfügen) → `Save 1321+c`.
5. **Sprüche `2, 3, 5, 6, 8`:** Timer-Write (`1216+2t`, `1246+2t`, `1481+2t`) → `Save 7579+10t+j` (`L_00f65`, duplikatfrei) → `Save 1321+c` (bei Party-Sprüchen `5, 6, 8` einmalig nach der `0..4`-Schleife).

### Ablehnungs- & Abbruchfälle (alle 0 Save-Writes, kein MP-Abzug!)
- **Caster-Energie leer (`Save 1321+c <= 0`, `0x00623`):** Sofort `L_00f0b`, **0 Save-Writes** (keine Textmeldung).
- **Zielwahl abgebrochen (`t == -1` aus `L_01026`):** `L_00f3b` wird übersprungen → **0 Save-Writes**.
- **Spruch `1` auf toten/leeren Slot (`HP(t) <= 0`, `0x006ca`):** `L_00f3b` wird übersprungen → **0 Save-Writes**.
- **Spruch `4` auf lebenden (`HP(t) > 0`) oder leeren (`class(t) == -1`) Slot (`0x007b6`):** `L_00f3b` wird übersprungen → **0 Save-Writes**.
- **Spruch `9`/`10` auf Slot ohne das jeweilige Icon:** `Save 1256+2t` bzw. `1266+2t` wird dennoch auf `0` gesetzt und MP (`L_00f3b`) werden dennoch abgezogen (`known`).

---

## 4. Synthetische Testfälle (6 eindeutige Start-/Endzustände)

Alle Werte rein synthetisch (Caster `c = 0`, `class(0) != -1`, `HP(0) = 30`).

| # | Szenario | Startzustand | Eingabe | Erwarteter Endzustand |
|---|---|---|---|---|
| **T1** | Spruch `1` Heilung + MaxHP-Cap + MP-Klemmung | `c0(Level=2, 2eee=4)`, `power=2` (Kosten `6`); `c1(HP=38/40)` | Spruch `1` auf `t=1` (RNG-Summe `>= 2`) | `c1(HP=40)` (geklemmt auf MaxHP), **`c0(2eee=0)`** (`4 - 6` geklemmt auf `0`), `Save 1341/7899` unverändert |
| **T2** | Spruch `4` Wiederbelebung erfolgreich | `c0(2eee=20)`, `power=3` (Kosten `9`); `c1(class=2, HP=0, XP=350)`, `Save 7111` ohne `2` (erste `0` bei `(0,1)`) | Spruch `4` auf `t=1` | `c1(HP=1, XP=0)`, `Save 7111[0,1] = 2`, `c0(2eee=11)` |
| **T3** | Spruch `4` Ablehnung (lebend oder geräumt) | `c0(2eee=20)`; `c1(class=2, HP=15)` bzw. `c2(class=-1, HP=0)` | Spruch `4` auf `t=1` bzw. `t=2` | **0 Save-Writes** (auch `c0(2eee)` bleibt `20`!) |
| **T4** | Spruch `10` Entgiftung + Icon-Kompaktierung | `c0(2eee=15)`, `power=1` (Kosten `3`); `c1(PendingDmg=20, Save 7589..7592=[2, 99, 8, 0])` | Spruch `10` auf `t=1` | `c1(Save 1268=0, Save 7589..7592=[2, 8, 0, 0])`, `c0(2eee=12)` |
| **T5** | Spruch `9` Entlähmung (`0x2e86` + Icon `23`) | `c0(2eee=10)`, `power=2` (Kosten `6`); `c1(Save 1258=100, Save 7589..7590=[23, 0])` | Spruch `9` auf `t=1` | `c1(Save 1258=0, Save 7589=0)`, `c0(2eee=4)` |
| **T6** | Ablehnung: Caster `2eee == 0` | `c0(2eee=0)`, `c1(HP=10/40)` | Spruch `1` auf `t=1` | **0 Save-Writes** |

---

## 5. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden:**
  - `src/lib/ishar/ishar2-save-layout.ts`: deckt alle echten Save-Offsets (`986, 996, 1016, 1206, 1216, 1246, 1256, 1266, 1276, 1291, 1321, 1341, 1481, 7111, 7579, 7899`) exakt ab.
  - `src/lib/ishar/door-mechanics.ts:91`: kennt bislang nur Spruch `18` (Tür-Öffnen, `GESORT 0x01442`).
- **Konkrete Abweichungen & Lücken gegen `f2a77b9`:**
  1. **Falsche Spell-Offsets in `src/lib/ishar/save-codec.ts:132` (`known`):** `SPELL_BASE = 7577; SPELL_STRIDE = 12` ist eine unbestätigte Legacy-Heuristik. Im Original liegt bei `Save 7579` (`0x4b88`, Stride `10`) das **Status-Icon-Array**, während das echte Spruchbuch bei **`Save 1341` (`0x2f18`, Stride `27`, IDs)** und **`Save 7899` (`0x4fde`, Stride `27`, Stärken/Kosten)** liegt!
  2. **Kein Heil-/Entgiftungs-/Wiederbelebungs-Zauber-Adapter:** Sprüche `1, 4, 9, 10, 20` (sowie Buff-Sprüche `2, 3, 5, 6, 8`), `L_00f3b` (`3 * power` mit `> 0`-Pre-Check) und `FRISE` Signale `32`/`33` fehlen in `f2a77b9` vollständig.
  3. **Offener Punkt (`suspected`):** `L_01026` (Zielauswahl-UI) bestimmt, wie `odirb(0x13)` (`t`) und `odirw(0x38)` gesetzt werden; für die reine Save-zu-Save-Runtime reichen explizite Parameter `(caster, spellSlot, target)` aus.
