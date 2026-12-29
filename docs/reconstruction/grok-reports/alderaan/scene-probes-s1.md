# Ishar 2: Szenen-Proben S1 (`P21 / PP3MN`, `P20 / RELICMAN`) — nativ (DOSBox-X)

**Methode:** Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit (Commit `d4fa01598c68` auf `origin/workbench/playable-slice`, ausschließlich lesend über `git show`/`git grep`, kein Checkout, keine native Kit-Abnahme).  
**Grundlage:** Szenen-Proben-Rezepte `N146` (`ishar2-scene-probe-recipes.md`) und statischer Risikoabbau `N145` (`ishar2-probe-derisk.md`).  
**Evidenzklassifikation:** `known` (nativ belegt oder eindeutig im Original-Bytecode), `suspected` (plausibel, nicht isoliert nativ geprüft), `unknown` (nativ nicht belegt).  
**Referenzbasis:** Unmodifizierte Ausgangswerte der Basis-Saves liegen ausschließlich intern unter `SW-SPS-1` und `SW-SPS-2`; alle synthetischen Testwerte sind als **mit Patch** gekennzeichnet. Gold, Preise und Gates sind ausschließlich symbolisch angegeben; keine Namen, keine Originaltexte, keine Story- oder Szenenbeschreibungen.

---

## 1. Quellhashes der geprüften Originaldateien (SHA256, 12 Zeichen)

| Datei | SHA256 (12 Zeichen) | Rolle |
|---|---|---|
| `PP3MN.IO` | `942c7e11c924` | Innenraum-Skript `B == -55` (`0x0001c..0x00047`, `0x00074..0x000b4`, `cforme 0` = `mat 152`) |
| `RELICMAN.IO` | `95dc527a02ad` | Szenen-Skript `0x0058` (`0x00024..0x0010c`, `MAIN 0x519d`, `cforme 6` = `mat 160`, `0x449a[slot] = 0`, `Save 742 = 0`) |
| `MAIN.IO` | `bfab5e917593` | Eingangs-Gate `L_02d50..L_02e44` (`B == -55`, `map = 3`), Szenen-Loader `0x018c4 -> L_01a9a..0x01ab4` (`scene == 12`) |
| `EAFF.IO` | `6ab9102e2566` | Akteur-Spawner `0x00079` (`0x449a[slot] == 0x4ef2`), Typ-Switch `0x00664` (`24: L_0074a` → `clive 0x0058`) |
| `SOURIS.IO` | `78df7c73f880` | `L_004c4..L_004f0` (`mat 152` → `csend 10`, `0x1a = -15`), `L_00547..L_00567` (`mat 160` → `csend 10`, `0x1a = 6`) |
| `OBJET.IO` | `51ec1fdf24be` | Cursor-Übernahme `0x00148..0x0017b` (`T4bbc`-Stapel-Write nur für `-59..-49`) |
| `IO.IO` | `0df1f34cf251` | Save-Serialisierung (`Save 18..19`, `26..27`, `86..87`, `90..91`, `488/688/888`, `496/696/896`, `742`, `4911..5020`, `6561..6890`) |
| `CONT3.FIC` | `0340856a122e` | Karte `map = 3` (`X*60 + Y`), Eingangszelle `idx = 1270` (`X = 21, Y = 10`: `A == -5, B == -55`) |

---

## 2. Zusammenfassung der Proben (`Bündel S1`, mit Patch)

| Probe | Start → Ziel (mit Patch) | Statisch | Nativ | Gegenprobe | Reload `N -> R` |
|---|---|---|---|---|---|
| **P21 / PP3MN** | `SPSC` (`173926e19987`) → `SPSCA` (`f42c6db2dd7f`) | `known` | **`known`** (`mat 152` → Cursor **`-15`**, `Save 488/688/888: 1 -> 0`, `Save 26..27: -1 -> 0`, `-16` in `c0 bp[0]` **nicht verbraucht**) | Erneutes Betreten von `B == -55` nach Reload: **kein Respawn** (`known`) | `SPSCAR` (`0acfd2bf140b`): **0 Fachwrites** (`known`) |
| **P20 / RELICMAN** | `SPSB` (`bcab54063bde`, Basis `SW-SPS-2`) | `known` | **`unknown`** (im einzigen vorhandenen `scene == 12`-Save `SW-SPS-2` ist Akteur-Slot `69` mit `0x3d2e[69] == 24` bereits verbraucht (`Save 6850` / `0x449a[69]` verbraucht, ≠ Spawnwert `12`); sauber abgebrochen, nichts erzwungen) | `unknown` (nicht gefahren) | `unknown` (nicht gefahren) |

---

## 3. Detailbefunde

### 3.1 `P21 / PP3MN` (`mat 152` → Cursor `-15`, statisch `known`, nativ `known`)
- **Statischer Vertrag (`PP3MN.IO 942c7e11c924`, `MAIN.IO bfab5e917593`, `SOURIS.IO 78df7c73f880`, `OBJET.IO 51ec1fdf24be`):**
  - `CONT3.FIC` (`0340856a122e`, `cdim dims=60` in `MAIN.IO 0x00060`: `idx = X*60 + Y`) trägt die Zelle `A == -5, B == -55` an `idx = 1270` (`X = 21, Y = 10`); der begehbare Vorgänger liegt an `(X = 21, Y = 9)` (`idx = 1269`, `A = 0, B = 0`) mit Blickrichtung `3` (`Y + 1`).
  - `MAIN.IO L_02d50..L_02e44` prüft für `B == -55` die Tagesphase `0x519f != 3` (`Save 90..91`) sowie bei `0x4fbd <= 0` den Besitz von `-16` (`0x02d95`).
  - `PP3MN.IO 0x00074..0x000b4` spawnt bei `odirb(0x0d) == -55` und `MAIN 0x4fbd < 0` (`Save 26..27 < 0`) `cforme 0` (`mat 152`). Klick über `SOURIS.IO L_004c4..L_004f0` sendet `csend 10`, setzt `Save 488/688/888 -> 0` und übergibt `-15` an `OBJET.IO` (kein `T4bbc`-Write); `PP3MN.IO 0x00041` schreibt `MAIN 0x4fbd = 0` (`Save 26..27 = 0`).
- **Synthetischer Patch (`SPSC`, `173926e19987`, Basis `SW-SPS-1`, mit Patch):**
  - Positionierung auf `map = 3`, `(X = 21, Y = 9, dir = 3)` vor `(A == -5, B == -55)` + alle 6 Patches aus `N146`:
    1. `Save 26..27 = -1` (`0xffff`, `MAIN 0x4fbd`)
    2. `Save 90..91 = 1` (`0x0001`, `MAIN 0x519f`)
    3. `Save 1036..1037 = -16` (`0xfff0`, `c0 bp[0]`)
    4. `Save 488 = 1` (`MAIN 0x2aba[152]`)
    5. `Save 688 = 1` (`MAIN 0x2b84[152]`)
    6. `Save 888 = 1` (`MAIN 0x2c4e[152]`)
- **Native Messung (`SPSC -> SPSCA`, `f42c6db2dd7f`, voller Byte-Diff):**
  - Vorwärtsschritt betrat `PP3MN.IO` (`B == -55`), `mat 152` erschien reproduzierbar.
  - Linksklick auf `mat 152`, Raum verlassen, Cursor in freien Slot `c0 bp[1]` (`Save 1038..1039`) abgelegt, als `SPSCA` gespeichert:
    - **Cursor:** **`-15`** (`Save 1038..1039: 0 -> 0xfff1`), **0 Writes im `T4bbc`-Stapelbereich** (`Save 7629..`).
    - **Sentinels:** **`Save 488: 1 -> 0`**, **`Save 688: 1 -> 0`**, **`Save 888: 1 -> 0`**.
    - **Einmal-Flag:** **`Save 26..27: -1 -> 0`** (`0xffff -> 0x0000`).
    - **Verbrauchsprüfung `-16` (`c0 bp[0]`):** **`Save 1036..1037` blieb unverändert `-16`** — `-16` wird beim Eintritt und bei der Aufnahme **nicht verbraucht**.
    - Übrige Diff-Bytes: erwartete Blickrichtungs-Umkehr beim Verlassen (`Save 7: 3 -> 1`), Spieluhr (`Save 45, 48..49`) sowie reguläre Außenwelt-NPC-Bewegung (`Save 2784..7338`).
- **Reload `SPSCA -> SPSCAR` (`0acfd2bf140b`) nach DOSBox-X-Neustart:**
  - **0 Fachwrites** auf `Save 26..27` (`0`), `Save 488/688/888` (`0`), `Save 1036..1037` (`-16`), `Save 1038..1039` (`-15`) und `T4bbc` (nur Uhrbytes `Save 48..49` und Außenwelt-NPC-Patrouillen).
- **Gegenprobe (kein Respawn):**
  - Nach dem Reload `SPSCA` Drehung um 180° zurück auf `dir = 3` und erneutes Betreten von `(A == -5, B == -55)` bei `Save 26..27 == 0`: Raum öffnet regulär, **`mat 152` erscheint nicht erneut** (`known`).

### 3.2 Hard-Reset zwischen `P21` und `P20`
- Nach Abschluss von `P21` wurde die eigene DOSBox-X-Instanz vollständig beendet und neu gestartet (`boot`), sodass keinerlei Laufzeitzustand aus `P21` in `P20` hineinwirkte.

### 3.3 `P20 / RELICMAN` (`mat 160` → Cursor `6`, statisch `known`, nativ `unknown`)
- **Statischer Vertrag (`RELICMAN.IO 95dc527a02ad`, `MAIN.IO bfab5e917593`, `EAFF.IO 6ab9102e2566`, `SOURIS.IO 78df7c73f880`, `OBJET.IO 51ec1fdf24be`):**
  - `MAIN.IO 0x018c4 -> L_01a9a..0x01ab4` lädt `relicman.IO` (`0x0058`) exklusiv für `scene == 12` (`Save 18..19 = 12`).
  - `EAFF.IO 0x00079` instanziiert einen Akteur-Slot `s` nur dann (`0x00664` Typ `24: L_0074a -> clive 0x0058`), wenn **`MAIN 0x449a[s] == MAIN 0x4ef2`** (`Save 6781+s == scene`) und `0x36ac[s] > 0`.
  - `RELICMAN.IO 0x00050 -> L_00074..0x00106` prüft `MAIN 0x519d != 0` (`Save 86..87`), `MAIN 0x43ba[slot] > 0` (`Save 6561+slot`), setzt auf Distanz `0` (`odirb(0x0e) == 0`) `cforme 6` (`mat 160`), und löscht bei `oscan == 10` (über `SOURIS.IO L_00547..L_00567` → Cursor `6`, `Save 496/696/896 -> 0`) sowohl `MAIN 0x449a[slot] = 0` als auch `Save 742` (`WorldMap[6] = 0`) mit anschließendem `cexit`.
- **Synthetischer Patch (`SPSB`, `bcab54063bde`, Basis `SW-SPS-2`, mit Patch):**
  - Alle 6 Patches aus `N146` angewandt (`Save 18..19 = 12`, `Save 86..87 = 1`, `Save 496/696/896 = 1`, `Save 742 = 1`) und nach Hard-Reset geladen.
- **Abnahmegrenze / sauberer Abbruch (`unknown`):**
  - Die statische Prüfung aller vorhandenen `scene == 12`-Saves ergab nur ein Basis-Save (`SW-SPS-2`). Darin trägt der `RELICMAN`-Akteur-Slot `69` zwar Typ `24` (`Save 4980 = 24`) und `0x43ba[69] > 0`, befindet sich bei **`MAIN 0x449a[69]` (`Save 6850`)** aber bereits im Zustand **verbraucht (≠ Spawnwert `12`)**.
  - Gemäß `EAFF.IO 0x00079` ist der Akteur damit im vorhandenen `scene == 12`-Save bereits verbraucht und wird nicht gespawnt. Entsprechend der Vorgabe und dem Abbruchkriterium `N146` Abschnitt 2.7 wurde **nichts erzwungen** (kein blindes Umschreiben von `Save 6850` und kein künstlicher Szenenwechsel) und der Fall sauber als **statisch `known`, nativ `unknown`** abgeschlossen.

---

## 4. Statischer Code-Abgleich im Kit (`origin/workbench/playable-slice`, Commit `d4fa01598c68`)

*Hinweis: Original nativ (DOSBox-X) gegen statischen Code-Abgleich im Kit; keine native Kit-Abnahme.*

| Probe | Original (`known` / `unknown`) | Kit statisch (`d4fa01598c68`) | Abgleich |
|---|---|---|---|
| **P21 / PP3MN** (`mat 152` → `-15`, `Save 26..27: -1 -> 0`) | Statisch + nativ `known` | `src/lib/ishar/original-ground-runtime.ts:8` & `src/routes/playtest.tsx:7,1027` decken nur Boden-Pickups (`AFFOBJ` `id <= 110`) ab; kein `PP3MN`-/`mat 152`-/`0x4fbd`-Handler in `src/lib/ishar/` | **Lücke (noch nicht portiert)** |
| **P20 / RELICMAN** (`mat 160` → `6`, `0x449a[slot] -> 0`, `Save 742 -> 0`) | Statisch `known`, nativ `unknown` | `src/lib/ishar/original-actor-ai.ts:11` prüft bereits `byte(0x449a+id)!==byte(0x4ef2)` (Gebiets-/Szenen-Gate), aber kein `RELICMAN`-/`mat 160`-/`0x519d`-/`Save 742`-Handler in `src/lib/ishar/` | **Lücke (Szenen-Pickup noch nicht portiert)** |

---

## 5. Integrität, Kalibrierung und Checks

- **Ungültige Versuche / Kalibrierung:** `1` verworfenes Positionierungs-Save (`SPSA`, `b699cde7c84d`) durch initiale Verwechslung des 2D-Array-Strides (`90` statt `cdim dims=60` in `MAIN.IO 0x00060`); sofort durch Stride-Prüfung korrigiert, Folgelauf `SPSC` traf `(A == -5, B == -55)` im ersten Versuch. Keine Kämpfe ausgelöst.
- **Reload-Checks:** `P21` (`SPSCA -> SPSCAR`): **0 Fachwrites** nach DOSBox-X-Neustart. `P20`: wegen verbrauchtem Akteur im Basis-Save `SW-SPS-2` abgebrochen (`unknown`).
- **Originale:** Alle `311` Dateien vor und nach dem Lauf per SHA256 geprüft (`diff` leer); Kit-Arbeitsbaum unverändert.
