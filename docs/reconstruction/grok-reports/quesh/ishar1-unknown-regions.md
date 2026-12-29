# Ishar 1 — Aufklärung der 13 `unknown`-Save-Bereiche und des Zauberbuch-Paddings (statisch)

- **Geltungsbereich:** Vollscan über alle `98` entpackten Ishar-1-`.IO`-Skripte des lokalen DOS-Profils (`MAIN.IO` `27c5834de005`, `FRISE.IO` `3bd158963fda`, `DPLT.IO` `75182e25511b`, `GERDEP.IO` `8b3f93c1acf8`, `INTMAIS.IO` `0bf4b5872c98`, `PARAM.IO` `f42ea12ceffa`, `STAGE.IO` `1b5f4b5ce722`, `MESSAGE.IO` `38c1082c5901`, `MESSAGED.IO` `e2eeeca923fd`, `MESSAGEE.IO` `1b6a76f2c931`, `MESSAGEI.IO` `94cbdf5d1543`).
- **Scan-Methode:** Vollständiger Regex- und Operanden-Scan aller `98` `.IO`-Disassemblies nach den `MAIN`-Zieladressen (inkl. `cdim`-Deklarationen, direkten `oloc*`/`omain*`/`sloc*`/`smain*`-Operanden sowie indizierten Basis+Register-Zugriffen `omaint*`/`smaint*`/`amaint*` und Schleifengrenzen bei `0x16de`).
- **Abnahmegrenze & Regeln:** Rein statisch, strikte **Ishar-1-SAV-Schreibsperre**, keine Originalwerte, keine Namen, keine Stammdaten. Bestehende Verträge, Save-Map und Produktdateien blieben unverändert.

---

## 1. Übersicht (13 Bereiche + Zauberbuch-Padding `k = 10..19`)

| # | Save-Offset | MAIN | Breite | Typ | Ergebnis / Bedeutung | Evidenz |
|---:|---|---|---:|---|---|---|
| 1 | `0..1` | `0x421f` | 2 B | `BE16` | Nur Save-Header-Serialisierung in `MAIN.IO`, kein Spielzugriff | `unknown/unbenutzt` |
| 2 | `18..19` | `0x3ffe` | 2 B | `BE16` (RAM `u8`) | Ausrüstungs-/Trigger-Flag für Item-Code `-39` (steuert NPC-Position/Haltung in `DPLT.IO`) | `known` |
| 3 | `30..31` | `0x421e` | 2 B | `BE16` (RAM `u8`) | Einmal-Ereignis-Flag in `MAIN.IO` (lädt `telep.IO` genau einmal bei Zone `15` bzw. Zufallstrigger) | `known` |
| 4 | `688..697` | `0x1634` | 10 B | `5×BE16` | Reservierter Status-Timer-Slot zwischen `0x1628` und `0x1640`, kein Skriptzugriff | `unknown/unbenutzt` |
| 5 | `4103..4172` | `0x3958` | 70 B | `70×u8` | Pro-NPC-Verfolgungs-/Alarm-Flag (`DPLT.IO` setzt `1`, `DPLT.IO`/`GERDEP.IO` setzen `0`) | `known` |
| 6 | `4173..4182` | `0x39a2` | 10 B | `5×BE16` | Nur Null-Initialisierung in `PARAM.IO`, kein Laufzeit-Lese-/Schreibzugriff | `unknown/unbenutzt` |
| 7 | `4781..4850` | `0x3d5a` | 70 B | `70×u8` | Heimat-/Anker-X-Koordinaten der 70 Welt-NPCs (Distanzprüfung in `DPLT.IO`) | `known` |
| 8 | `4851..4920` | `0x3da2` | 70 B | `70×u8` | Heimat-/Anker-Y-Koordinaten der 70 Welt-NPCs (Distanzprüfung in `DPLT.IO`) | `known` |
| 9 | `5026..5030` | `0x3eee` | 5 B | `5×u8` | Permanentes Trank-/Schutzflag A je Party-Slot (`FRISE.IO` → `GERDEP.IO`) | `known` |
| 10 | `5031..5035` | `0x3ef6` | 5 B | `5×u8` | Permanentes Trank-/Schutzflag B je Party-Slot (verhindert `-5`-HP-Schaden in `GERDEP.IO`) | `known` |
| 11 | `5036..5040` | `0x3efe` | 5 B | `5×u8` | Permanentes Trank-/Schutzflag C je Party-Slot (`FRISE.IO` → `INTMAIS.IO`) | `known` |
| 12 | `5041..5045` | `0x3f06` | 5 B | `5×u8` | Permanentes Trank-/Schutzflag D je Party-Slot (`FRISE.IO` → `GERDEP.IO`) | `known` |
| 13 | `5166..5215` | `0x41ea` | 50 B | `50×u8` | Reserveblock am Save-Ende, kein Skriptzugriff | `unknown/unbenutzt` |
| 14 | `788..887` (`k=10..19`) | `0x16de` | 50 B | `5×10×u8` | Ungenutztes Stride-Padding im Zauberbuch (alle Skripte greifen nur auf `k = 0..9` zu) | `unknown/unbenutzt` |

---

## 2. Detailbelege je Bereich

### 1. `Save 0..1` (`MAIN 0x421f`, 2 B, `BE16`) — `unknown/unbenutzt`
- **Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x04816` (`L_0480e`, `cfwritev`), `0x04a43` (`L_04a28`, `cfreadv`).
- **Lese-/Schreibstellen außerhalb Save-I/O:** **0** in allen `98` `.IO`-Skripten (Vollscan nach `0x421f`).

### 2. `Save 18..19` (`MAIN 0x3ffe`, 2 B, `BE16` / RAM `u8`) — `known`
- **Schreibstellen:**
  - `PARAM.IO` (`f42ea12ceffa`) `0x00839` (`L_007f6`): `= 0` (Init).
  - `FRISE.IO` (`3bd158963fda`) `0x03ba4` (`L_03b25`) und `0x03c0a` (`L_03bce`): `= 0` beim Ablegen von Item `-39`; `0x03d0d` (`L_03ce5`) und `0x03d9e` (`L_03d47`): `= 1` beim Anlegen von Item `-39`.
- **Lesestellen:**
  - `DPLT.IO` (`75182e25511b`) `0x00117`, `0x00124`, `0x0012a` (`L_00117`): prüft Zustandswechsel gegen `dirb(0x89)` und versetzt bei `== 1` einen Welt-NPC auf `(38, 61)` mit Haltung `-1` (sonst `(20, 61)`).
- **Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x0483a` / `0x04a67`.

### 3. `Save 30..31` (`MAIN 0x421e`, 2 B, `BE16` / RAM `u8`) — `known`
- **Lesestellen:** `MAIN.IO` (`27c5834de005`) `0x01982` (`L_01976`: `0x421e == 0 && 0x1508 == 15`), `0x01aa0` (`L_01a93`: `rnd(6) == 0 && 0x421e == 0`).
- **Schreibstellen:** `MAIN.IO` (`27c5834de005`) `0x019da` (`L_019c6`: `= 1`), `0x01b00` (`L_01aec`: `= 1`) nach Abschluss der geladenen `telep.IO`-Sequenz.
- **Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x04852` / `0x04a7f`.

### 4. `Save 688..697` (`MAIN 0x1634`, 10 B, `5×BE16`) — `unknown/unbenutzt`
- **Deklaration & Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x000b4` (`cdim b2=0x02`), `0x048a5` (`cfwriteb`), `0x04ad2` (`cfreadb`).
- **Lese-/Schreibstellen außerhalb Save-I/O:** **0** in allen `98` `.IO`-Skripten (Vollscan nach `0x1634`).

### 5. `Save 4103..4172` (`MAIN 0x3958`, 70 B, `70×u8`) — `known`
- **Schreibstellen:**
  - `DPLT.IO` (`75182e25511b`) `0x00389` (`L_00389`, `= 0`), `0x003a0` (`L_00397`, `= 0`), `0x005a4` (`L_0055a`, `= 1` bei Annäherung innerhalb des Radius um `(0x3d5a, 0x3da2)`).
  - `GERDEP.IO` (`8b3f93c1acf8`) `0x00407` (`L_003fb`, `= 0`).
- **Lesestellen:** `DPLT.IO` (`75182e25511b`) `0x002d3` (`L_002cf`), `GERDEP.IO` (`8b3f93c1acf8`) `0x003fb` (`L_003fb`).
- **Deklaration & Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x001cd` (`cdim b2=0x01`), `0x0498b` / `0x04bb8`.

### 6. `Save 4173..4182` (`MAIN 0x39a2`, 10 B, `5×BE16`) — `unknown/unbenutzt`
- **Schreibstellen:** Nur `PARAM.IO` (`f42ea12ceffa`) `0x006f8` (`L_0063a`, Null-Init `0..4`).
- **Lesestellen:** **0** in allen `98` `.IO`-Skripten (Vollscan nach `0x39a2`).
- **Deklaration & Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x001d2` (`cdim b2=0x02`), `0x04990` / `0x04bbd`.

### 7. `Save 4781..4850` (`MAIN 0x3d5a`, 70 B, `70×u8`) & 8. `Save 4851..4920` (`MAIN 0x3da2`, 70 B, `70×u8`) — `known`
- **Schreibstellen:**
  - `MAIN.IO` (`27c5834de005`) `0x00995` / `0x009a6` (`L_00995`): kopiert Startpositionen `0x1978[n] → 0x3d5a[n]` und `0x1a06[n] → 0x3da2[n]`.
  - `DPLT.IO` (`75182e25511b`) `0x00c35` / `0x00c44` (`L_00b7f`): gleiche Kopie bei NPC-Initialisierung.
- **Lesestellen:** `DPLT.IO` (`75182e25511b`) `0x0055a` (`L_0055a`): Distanzvergleich `|x − 0x3d5a[n]| < |r| && |y − 0x3da2[n]| < |r|` als Gate für `0x3958[n] = 1`.
- **Deklaration & Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x00256`/`0x0025b` (`cdim b2=0x01`), `0x049e5`/`0x049ea` und `0x04c12`/`0x04c17`.

### 9–12. `Save 5026..5045` (`MAIN 0x3eee`, `0x3ef6`, `0x3efe`, `0x3f06` — je 5 B, `5×u8`) — `known`
Alle vier Blöcke sind permanente Alchemie-/Trank-Schutzflags je Party-Slot (`0..4`), in `PARAM.IO` (`f42ea12ceffa`, `0x00716..0x00734`) mit `0` initialisiert und bei Slot-Reset in `FRISE.IO` (`3bd158963fda`, `L_06e19`, `0x06e50..0x06e6e`) wieder auf `0` gesetzt:

- **`Save 5026..5030` (`0x3eee`):** Schreiben `= 1` in `FRISE.IO` `0x051a6` (`L_0518f`, Rezept-Paar `0x3e54==2110 && 0x3e56==1`, setzt zugleich `0x164c[c]=1`); Lesen in `GERDEP.IO` (`8b3f93c1acf8`) `0x002ee` (`L_002ee`, bei `0x3eac == 13`).
- **`Save 5031..5035` (`0x3ef6`):** Schreiben `= 1` in `FRISE.IO` `0x051d6` (`L_051be`, Rezept-Paar `1020 && 1010`); Lesen in `GERDEP.IO` (`8b3f93c1acf8`) `0x0046f` (`L_00455`: nur bei `== 0` erfolgt der `-5`-HP-Abzug in `0x0047e`).
- **`Save 5036..5040` (`0x3efe`):** Schreiben `= 1` in `FRISE.IO` `0x05220` (`L_05209`, Rezept-Paar `0 && 1012`); Lesen in `INTMAIS.IO` (`0bf4b5872c98`) `0x00321` (`L_00321`, schützt Slot bei `== 1`).
- **`Save 5041..5045` (`0x3f06`):** Schreiben `= 1` in `FRISE.IO` `0x051fb` (`L_051e4`, Rezept-Paar `1020 && 101`); Lesen in `GERDEP.IO` (`8b3f93c1acf8`) `0x00ed6` (`L_00eba`, Umgebungs-/Bewegungsschutz).
- **Deklaration & Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x00281..0x00290`, `0x049fe..0x04a0d` / `0x04c2b..0x04c3a`.

### 13. `Save 5166..5215` (`MAIN 0x41ea`, 50 B, `50×u8`) — `unknown/unbenutzt`
- **Deklaration & Save-I/O:** `MAIN.IO` (`27c5834de005`) `0x002ce` (`cdim b2=0x01`), `0x04a17` (`cfwriteb`), `0x04c44` (`cfreadb`).
- **Lese-/Schreibstellen außerhalb Save-I/O:** **0** in allen `98` `.IO`-Skripten (Vollscan nach `0x41ea`).

### 14. Zauberbuch-Padding `Save 788..887` (`MAIN 0x16de`, `k = 10..19`, 50 B) — `unknown/unbenutzt`
- **Scan-Befund über alle `48` Treffer auf `0x16de`:**
  - `PARAM.IO` (`f42ea12ceffa`): Einzelwrites `k = 0..8` (`0x004c1..0x00624`), Null-Schleife `0x00765` mit Obergrenze `0x0f <= 9` (`0x00784`).
  - `FRISE.IO` (`3bd158963fda`): UI-Anzeige `L_020ad`/`L_0210d` (`k = 0..5` und `k + 6` bis `9`), Rekrutierung `L_03697`/`L_036c1` (`k = 0..2`, `3..9`).
  - `STAGE.IO` (`1b5f4b5ce722`): `L_0085f` (`k = 9`), `L_00877`/`L_008cd`/`L_009a2` (`k = 0..9`).
  - `MESSAGE*.IO` (`38c1082c5901`/`e2eeeca923fd`/`1b6a76f2c931`/`94cbdf5d1543`): `k = 0..5` und `k + 6` bis `9`.
- **Ergebnis:** Kein Skript liest oder schreibt `k = 10..19`; der Bereich ist reines Stride-Padding (`5 × 10 = 50` B).
