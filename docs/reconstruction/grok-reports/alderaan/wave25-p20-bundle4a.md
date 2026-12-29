# Ishar 2: P20-Nachprobe (`RELICMAN`) & Bündel 4A (`M1`, `M4`, `M5`) — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Grundlage:** Patch-Rezepte `N142` (`ishar2-probe-patch-recipes.md`), Risikoabbau `N145` (`ishar2-probe-derisk.md`), Szenen-Rezepte `N146` (`ishar2-scene-probe-recipes.md`) sowie der Vorbericht `scene-probes-s1.md` (`P20` dort wegen verbrauchtem `Save 6850` [≠ Spawnwert `12`] nativ `unknown`).  
**Evidenzklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nicht belegt).  
**Referenzbasis:** Unmodifizierte Ausgangswerte liegen ausschließlich intern unter `SW-WVF-1` und `SW-WVF-2`; sämtliche synthetischen Testwerte sind als **mit Patch** gekennzeichnet. Gold, Preise, Gates und Rüstung sind nur symbolisch genannt; keine Item-Namen, keine Originaltexte, keine Story- oder Szenenbeschreibungen.

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `RELICMAN.IO` | `95dc527a02ad` | Szenen-Skript `0x0058` (`0x00050 -> L_00074..0x00106`, `cforme 6` = `mat 160`, `0x449a[slot] = 0`, `Save 742 = 0`) |
| `EAFF.IO` | `6ab9102e2566` | Akteur-Spawner `0x00079` (`0x449a[slot] == 0x4ef2`), Typ-Switch `0x00664` (`24: L_0074a -> clive 0x0058`) |
| `SOURIS.IO` | `78df7c73f880` | `L_00547..L_00567` (`mat 160` → `csend 10`, `0x1a = 6`, `World[160] -> 0`) |
| `OBJET.IO` | `51ec1fdf24be` | Cursor-Übernahme `0x00148..0x0017b` (`T4bbc`-Write nur für `-59..-49`) |
| `GERDEP.IO` | `58d2c57ff3eb` | Bewegung & Achsen-Marker `0x00640..0x007de` (`0x5077`/`0x50a4`), Hunger-Zähler `dirb(0x1d)`/`dirb(0x1e)` (`0x001ba..0x00253`) |
| `MAIN.IO` | `bfab5e917593` | `omodel`-Init `L_003e7` (`0x4fcc` = `600` oder `1000`), Uhrblock `0x03f95..0x03fb0` (`0x4fca >= 0x4fcc`), Szenen-Loader `L_01a9a` (`scene == 12`) |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 3/5/7`, `44..49`, `66..69`, `86..87`, `90..93`, `496/696/896`, `742`, `1301`, `1326`, `6781..6890`) |

---

## 2. Zusammenfassung der vier Proben (`known`, alle Start-Saves mit Patch)

| Probe | Start → Ziel (mit Patch) | Geprüfte Bedingung | Native Beobachtung (`In -> N`) | Gegenprobe | Reload `N -> R` | Status |
|---|---|---|---|---|---|---|
| **P20-Nachprobe (`RELICMAN`)** *(Akteur-Slot per Patch reaktiviert)* | `WVFA` (`57b7da3e7ca7`) → `WVFAA` (`0bbc2f3c87a8`) | `scene == 12`, 6 N146-Patches + **`Save 6850 = 12`** (`0x449a[69]`) auf neuer Wegwerf-Kopie | Cursor **`6`** (`Save 1037: 0 -> 6`, 0 `T4bbc`-Writes), **`Save 496/696/896: 1 -> 0`**, **`Save 742: 1 -> 0`**, **`Save 6850: 12 -> 0`**, `Save 86..87` bleibt `1` | Nach Reload: **kein Respawn** von Akteur oder `mat 160` | `WVFAAR` (`684625ca29c3`): **0 Fachwrites** | `known` |
| **M1** | `WVFB` (`804d30a988b6`) → `WVFBG` → `WVFBA` (`dd96cfe401c6`) | 1 Vorwärtsschritt auf `map = 1` bei `Save 67 = 1, Save 69 = 1` | **`Save 3: X_0 -> X_0 + 1`** (`+1`), `Save 5` unverändert (`Y_0`), **`Save 67: 1 -> 0`** (`MAIN 0x5077`), `Save 69` (`0x50a4`) bleibt `1` (Achsen-selektiv) | 6 reine Drehungen (`WVFB -> WVFBG`): `Save 3/5/67/69` unverändert | `WVFBCR` (`5f1eafee674e`): **0 Fachwrites** | `known` |
| **M4** | `WVFB` → `WVFBA` → `WVFBB` (`1c53de4d034f`) → `WVFBC` (`bfc24f7f8d2e`) | `Save 1301 = 1, Save 1326 = 4`, frischer DOSBox-X-Start (`dirb(0x1d) = 0`), exakt 5 Translationen | Nach 4 Schritten (`WVFBB`): **`Save 1326` noch `4`**; nach dem **5. Schritt (`WVFBC`)**: **`Save 1326: 4 -> 3`** | 6 Drehungen (`WVFBG`): `Save 1326` bleibt `4` | `WVFBCR` (`5f1eafee674e`): **0 Fachwrites** | `known` |
| **M5** | `WVFC` (`42a1a6a7f5bc`) → `WVFCA` (`a9686c9254ba`) + Kalibrierung `WVFD` (`4856bb63a634`) → `WVFDA` (`46446b34934b`) | `Save 44..45 = 23, 46..47 = 10, 48..49 = 995` (bzw. `610`), `Save 90..91 = 3` | **`Save 44..45: 23 -> 0`**, **`Save 46..47: 10 -> 11`**, `Save 48..49` wrapt (`995 -> 830`, `610 -> 379`), **`Save 90..91` bleibt `3`**; **`0x4fcc == 1000`** belegt (`Save 48..49` speichert `830 > 600`) | `Save 48..49`-Werte `762` (`WVFBC`), `830` (`WVFCA`), `629` (`WVFCAR`) widerlegen `0x4fcc == 600` | `WVFCAR` (`8fe47b54180f`): **0 Fachwrites** | `known` |

---

## 3. Detailbefunde (`known`)

### 3.1 P20-Nachprobe (`RELICMAN`, **Akteur-Slot per Patch reaktiviert**)
- **Statischer Vertrag (`RELICMAN.IO 95dc527a02ad`, `EAFF.IO 6ab9102e2566`, `SOURIS.IO 78df7c73f880`, `OBJET.IO 51ec1fdf24be`):** `EAFF.IO 0x00079` erfordert `0x449a[slot] == 0x4ef2` (`scene == 12`) für den Spawn von Typ `24` (`L_0074a -> clive 0x0058`). Bei `0x519d != 0` und Distanz `0` (`odirb(0x0e) == 0`) setzt `RELICMAN.IO 0x00096` `cforme 6` (`mat 160`). Klick über `SOURIS.IO L_00547..L_00567` setzt `Save 496/696/896 -> 0`, übergibt Cursor `6` an `OBJET.IO` (kein `T4bbc`-Write) und sendet `csend 10`, worauf `RELICMAN.IO 0x000a9..0x00106` `0x449a[slot] = 0` und `Save 742 = 0` schreibt und beendet (`cexit`).
- **Patch & Kennzeichnung (`WVFA`, `57b7da3e7ca7`, Wegwerf-Kopie von `SW-WVF-1`, mit Patch):** Zusätzlich zu den 6 N146-Patches (`Save 18..19 = 12`, `Save 86..87 = 1`, `Save 496/696/896 = 1`, `Save 742 = 1`) wurde **`Save 6850` (`0x449a[69]`) synthetisch auf `12` gesetzt (Akteur-Slot per Patch reaktiviert)** und die Party direkt vor dem Akteur `(X_a, Y_a)` auf `(X_a, Y_a + 1, dir = 1)` positioniert.
- **Native Messung (`WVFA -> WVFAA`, `0bbc2f3c87a8`):** Nach 1 Schritt auf Distanz `0` (`Save 5: Y_a + 1 -> Y_a`, `-1`) erschien `mat 160`. Klick + Ablage in `c0 bp[0]` lieferte:
  - **Cursor `6`:** `Save 1037: 0 -> 6`, **0 Writes in `T4bbc`**.
  - **Sentinels:** `Save 496: 1 -> 0`, `Save 696: 1 -> 0`, `Save 896: 1 -> 0`.
  - **Welt- & Akteur-Löschung:** **`Save 742: 1 -> 0`**, **`Save 6850: 12 -> 0`**, `Save 86..87` unverändert `1`.
- **Gegenprobe & Reload (`WVFAA -> WVFAAR`, `684625ca29c3` nach DOSBox-X-Neustart):** **0 Fachwrites** auf `Save 496/696/896`, `Save 742`, `Save 6850`, `Save 86..87`, `Save 1036..1037` (nur Uhrbytes `Save 48..49` und Außenwelt-NPC-Patrouillen); kein Respawn von Akteur oder `mat 160`.

### 3.2 Statische & native Kontrollmessung zu `dirb(0x1d)` und `0x4fcc` (`known`)
- **`dirb(0x1d)` (Hunger-Schrittzähler, `GERDEP.IO 0x001ba..0x001cb`, `58d2c57ff3eb`):**
  - **Speicherort & Transienz:** Skriptlokale Byte-Variable der Instanz `GERDEP.IO` (`id = 0x0005`); wird von `IO.IO` (`0df1f34cf251`) **nicht im Save serialisiert (rein transient)**. Beim Neustart von DOSBox-X beginnt `dirb(0x1d)` deterministisch bei `0`.
  - **Sichtbarkeit zur Laufzeit / Kontrollmessung:** Indirekt, aber exakt über das Schwellenverhalten von `Save 1326` bei `Save 1301 = 1` nachgewiesen: nach 6 Drehungen (`WVFBG`) `Save 1326 = 4`, nach 1 Translation (`WVFBA`) `4`, nach 4 Translationen (`WVFBB`) noch `4`, und erst exakt bei der **5. Translation (`WVFBC`)** Sprung **`Save 1326: 4 -> 3`**.
- **`0x4fcc` (Uhr-Schwelle je Spielstunde, `MAIN.IO L_003e7` & `0x03fb0`, `bfab5e917593`):**
  - **Speicherort & Transienz:** Globale `MAIN`-Word-Variable, einmalig beim Start anhand `omodel` auf `600` oder `1000` gesetzt; wird von `IO.IO` (`0df1f34cf251`) **nicht im Save serialisiert (rein transient)**.
  - **Sichtbarkeit zur Laufzeit / Kontrollmessung:** Im Save sichtbar ist der laufende Tick-Zähler **`Save 48..49` (`MAIN 0x4fca`)**, den `MAIN.IO 0x03fb0` bei `0x4fca >= 0x4fcc` sofort auf `0` zurücksetzt. In den nativen Saves traten `Save 48..49 = 762` (`WVFBC`), `830` (`WVFCA`) und `629` (`WVFCAR`) auf — sämtlich strikt `> 600` und `< 1000`. Damit ist **`0x4fcc == 1000`** in DOSBox-X eindeutig nativ belegt.

### 3.3 Bündel 4A: `M1`, `M4` und `M5` (Basis `SW-WVF-2`, mit Patch)
- **`M1` (`WVFB -> WVFBG -> WVFBA`, `dd96cfe401c6`):** Nach 6 neutralen Drehungen (`WVFBG`, `0` Writes auf `Save 3/5/67/69/1326`) bewirkte 1 Vorwärtsschritt entlang der `X`-Achse (`dir = 2`): **`Save 3: X_0 -> X_0 + 1`** (`+1`), `Save 5` unverändert (`Y_0`), **`Save 67` (`MAIN 0x5077`): `1 -> 0`**, während `Save 69` (`MAIN 0x50a4`) bei `1` blieb (achsen-selektive Nullung). Reload `WVFBC -> WVFBCR` (`5f1eafee674e`): **0 Fachwrites**.
- **`M4` (`WVFBA -> WVFBB -> WVFBC`, `bfc24f7f8d2e`):** Bei `Save 1301 = 1, Save 1326 = 4` nach frischem DOSBox-X-Boot blieb `Save 1326` bis einschließlich Schritt 4 (`WVFBB`, `Save 3 = X_0 + 4`) bei `4` und fiel exakt beim **5. Schritt** (`WVFBC`, `Save 3 = X_0 + 5`) auf **`3`**. Reload `WVFBCR`: **0 Fachwrites**.
- **`M5` (`WVFC -> WVFCA` `a9686c9254ba`, Kalibrierung `WVFD -> WVFDA` `46446b34934b`):** Sowohl ab `Save 48..49 = 995` als auch ab `610` bei `Save 44..45 = 23, Save 46..47 = 10, Save 90..91 = 3` erfolgte der Stunden-/Tageswechsel **`Save 44..45: 23 -> 0`** und **`Save 46..47: 10 -> 11`**, `Save 90..91` blieb `3` (Nacht `< 6`), `Save 92..93` (`0x51a0`) synchronisierte auf `3` (`P_0 -> 3`), und `Save 48..49` wrapte über `1000` (`995 -> 830`, `610 -> 379`). Reload `WVFCA -> WVFCAR` (`8fe47b54180f`): **0 Fachwrites** auf `Save 46..47`, `Save 90..93` und Inventar (nur erwarteter Weiterlauf der Spieluhr `Save 45: 0 -> 1`, `Save 48..49: 830 -> 629` sowie Außenwelt-NPC-Bewegung).

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Probe | Original nativ (DOSBox-X, `known`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| **P20 (`RELICMAN`)** | Cursor `6`, `Save 496/696/896: 1 -> 0`, `Save 742: 1 -> 0`, `Save 6850: 12 -> 0`, kein Respawn | `src/lib/ishar/original-actor-ai.ts:11` prüft `byte(0x449a+id)!==byte(0x4ef2)`, aber kein `RELICMAN`-/`mat 160`-/`0x519d`-/`Save 742`-Handler in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **M1** (`Save 3/5`, `Save 67/69`) | Schritt `±1`, achsen-selektive Nullung `Save 67 -> 0` (`0x5077`) bei `X`-Schritt | Kein `GERDEP.IO`-Schritt-/Achsen-Marker-Handler (`0x5077`/`0x50a4`) in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **M4** (`dirb(0x1d)`, `Save 1301/1326`) | Exakt alle 5 Translationen `Save 1326 -= 1` bei `Save 1301 = 1`; Drehungen neutral | `src/lib/ishar/save-maps.ts:208,294` und `original-commerce.ts:4,12` lesen `1301`/`1326`; kein `GERDEP.IO`-Hungerzähler (`dirb(0x1d)`) in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **M5** (`Save 44..49`, `0x4fcc == 1000`, `Save 90..91`) | Stunden-/Tages-Rollover bei `0x4fcc == 1000`, `Save 90..91` bleibt `3` bei Stunde `0` | `src/routes/playtest.tsx:1142` liest `originalSave[91]` (`0x519f`) und `original-shop-entry.ts:2-4` prüft `dayPhase===3`; kein laufender `MAIN.IO 0x03f95`-Uhr-Tick (`0x4fca`/`0x4fcc`) in `src/lib/ishar/` | **Lücke (Uhr-Tick noch nicht portiert)** |

---

## 5. Abnahmegrenzen, Integrität und Checks

- **Abnahmegrenzen:**
  - `P20` lief auf einer Wegwerf-Kopie (`WVFA`) mit explizit freigegebener synthetischer Reaktivierung **`Save 6850 = 12`** (**Akteur-Slot per Patch reaktiviert**); `SPSB` blieb unverändert.
  - Bei `M1`, `M4` und `M5` sind `dirb(0x1d)` und `0x4fcc` rein transiente Laufzeitgrößen (nicht in `IO.IO` serialisiert) und wurden über die Kontrollmessungen (`WVFBA/WVFBB/WVFBC` bzw. `WVFCA/WVFDA/WVFCAR`) eindeutig eingegrenzt.
  - Im Kit erfolgte ausschließlich ein statischer Code-Abgleich gegen Commit `d4fa01598c68`.
- **Reload-Checks (`N -> R` nach DOSBox-X-Neustart):** Alle maßgeblichen Ergebnis-Saves (`WVFAA -> WVFAAR`, `WVFBC -> WVFBCR`, `WVFCA -> WVFCAR`) zeigten **0 Fachwrites**.
- **Ungültige Versuche:** `0` (keine Kämpfe ausgelöst).
- **Originale:** Alle `311` Dateien vor und nach dem Lauf per SHA256 geprüft (`diff` leer); Kit-Arbeitsbaum unverändert.
