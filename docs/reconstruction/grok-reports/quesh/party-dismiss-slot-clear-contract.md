# Ishar 2 – Statischer Vertrag: Party-Entlassen / Rausschmiss & Slot-Räumung (`FRISE.IO` & `BUSTE.IO` gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse von `FRISE.IO` (`27117c124caf`: `L_00ae6`, `L_00c12`, `L_01a94`, `L_01b88`, `L_05e20`, `L_05f26`–`0x060d3`), `BUSTE.IO` (`0x0013`) und `TAVERNE.IO` (`ea315973f218`: `0x008ca`) gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Originaltexte.

---

## 1. Einstieg, Auslöser & Guards (`known`)

### 1.1 Spieler-Entlassen mit Abstimmung (`FRISE.IO 0x01140 → L_01a94`–`0x01b87`)
- **Auswahl:** `L_01fa1` liefert Ziel-Slot `d = odirb(0x15)` (`-1` = Abbruch).
- **Guards (`0x01a9e`, `0x01aaa`):** `d != -1` UND **`class(d) != -1`** (`Save 1276+d`) UND **`HP(d) > 0`** (`Save 996+2d`) UND **`d != odirb(0x13)`** (der aktuell ausgewählte/führende Charakter kann sich nicht selbst entlassen).
- **Abstimmung (`0x01ae0`–`0x01b55`):**
  - Stimmberechtigt: alle Slots `a ∈ 0..4` mit `class(a) != -1 && HP(a) > 0 && a != d` (Ziel `d` stimmt nicht mit).
  - **Stimmwert (`0x01b0c`):** `score(a) = 10 - Save[7356 + 5a + d]` (`-aff(a, d) + 10`, `0x4a86`).
  - Zählung über `L_019ec`: `score > 0` → Ja (`-15`), `score == 0` → Enthaltung (`-14`), `score < 0` → Nein (`-13`).
  - **Mehrheitsregel (`0x01b33`):** **`yes >= no`** gewinnt für den Rausschmiss (Unentschieden inkl. `0 == 0` gilt als Zustimmung); nur `yes < no` lehnt ab (`L_06f1f`, Meldung `-8`).
  - **Spieler-Endbestätigung (`0x01b3f`–`0x01b55`):** Meldung `-9` (`L_06f10`) + `L_018b3`; bei `odirb(0x85) < 0` → Abbruch (0 Writes).
  - **Bei Annahme (`0x01b56`–`0x01b6c`):** Zuerst `L_0194b` (Affinitäts-Malus `-10` geklemmt `>= 0` auf `Save 7356` zwischen jedem Nein- und jedem Ja-Stimmer), dann vollständige Slot-Räumung **`L_00c12(d)`**.

### 1.2 Meucheln / Eliminieren (`FRISE.IO 0x01148 → L_01b88`–`0x01d44`)
- Gleiche Guards (`d != -1 && class(d) != -1 && HP(d) > 0 && d != odirb(0x13)`), **keine Abstimmung**: setzt `Save 996+2d = 0` und ruft `L_05e20` (Stufe-1-Räumung `L_05f26`).
- **Sonder-ID `51` (`0x01bce`–`0x01bed`):** Trägt `d` die ID `Save 1476+d == 51`, wird auch der Ausführende `odirb(0x13)` sofort auf `HP = 0` gesetzt (`L_05e20`). Danach Affinitäts-Anpassungen auf `Save 7356` (`0x01bee`–`0x01d31`).

### 1.3 Tod (`L_05e20`) & endgültige Slot-Räumung (`L_00ae6 → L_00c12`)
- **Stufe 1 – sofort bei `HP(d) <= 0` (`L_05e20`, `0x05e73`):** Für `HP(d) <= 0 && class(d) != -1` ruft `L_05e20` nur **`L_05f26(d)`** auf (löscht Status/Timer/`Save 986+2d`/`Save 7111`/`Save 7579`). `Save 1276+d` (`class`), `Save 1476+d` (`id`), Gold und Inventar bleiben vorerst erhalten (so bleibt der Gefallene sichtbar). Sind alle 5 Slots `HP <= 0`, folgt Game Over (`csend 0, 18` bei `0x05edc`).
- **Stufe 2 – endgültige Räumung (`L_00ae6`, `0x00ae6`–`0x00b11`):** Für jeden Slot `d ∈ 0..4` mit **`HP(d) <= 0 && class(d) != -1`** ruft `L_00ae6` **`L_00c12(d)`** auf.

### 1.4 Tavernen-Desertion (`TAVERNE.IO 0x008ca`) & Signal `22` an `0x0013` (`BUSTE.IO`)
- `TAVERNE.IO` schreibt bei Desertion direkt `Save 1276+d = 1` (absichtlich `!= -1`!), `Save 996+2d = 0`, `Save 1476+d = -1` und sendet Signal `22` an `0x0013`.
- **Warum `Save 1276+d = 1` statt `-1` (`known`):** Genau dadurch greift beim nächsten `FRISE`-Durchlauf von `L_00ae6` die Bedingung `HP(d) <= 0 && class(d) != -1`, sodass `FRISE.IO` per **`L_00c12(d)`** `Save 1276+d = -1`, Gold, `Save 986+2d`, `Save 7111` und `Save 7579` nachzieht!
- **Signal `22` an `0x0013` (`BUSTE.IO`, 126 Instruktionen, `0x0006a → L_00086`):** Reiner Porträt-Redraw (liest `0x2fa2` und `0x2d5c`), **0 Save-Writes (`known`)**.

---

## 2. Exakte Reihenfolge aller persistenten Save-Writes (`known`)

### 2.1 Klärung `Save 986 + 2d` (`MAIN 0x2d50`, 2 B BE16)
- `Save 986 + 2d` ist das persistente **Erfahrungspunkte-/XP-Wort (`0x2d50`)** von Slot `d` (verifiziert über `IO.IO 0x00ef6` und HUD-Cache-Vergleich `FRISE 0x060d9`). Es wird in `L_05f26` (`0x05fd5`) auf `0` genullt.

### 2.2 Vollständige Slot-Räumung `L_00c12(d)` → `L_05f26(d)`
Bei Spieler-Rausschmiss (`L_01a94`) läuft **vor** `L_00c12(d)` noch `L_0194b` (`Save 7356` `-10` geklemmt `>= 0` zwischen Nein- und Ja-Stimmern). Danach exakt in dieser Reihenfolge:

1. **`L_00c12(d)` (`0x00c12`–`0x00c4c`):**
   1. `Save 996 + 2d` (`0x2d5c`, HP) `= 0`
   2. `Save 1476 + d` (`0x2fa2`, Charakter-ID) `= -1` (`0xff`)
   3. `Save 1276 + d` (`0x2e9e`, Klasse) `= -1` (`0xff`)
   4. `Save 1006 + 2d` (`0x2d68`, Gold-Tausender) `= 0`
   5. `Save 1026 + 2d` (`0x2d80`, Gold-Einer) `= 0`
2. **`L_05f26(d)` (`0x05fb7`–`0x060d3`):**
   6. `Save 7734 + d` (`0x4c7e`, Statusflag) `= 0`
   7. `Save 1206 + 2d` (`0x2e4a`, Status/Timer) `= 0`
   8. `Save 1266 + 2d` (`0x2e92`, Pending-Schaden) `= 0`
   9. **`Save 986 + 2d` (`0x2d50`, XP)** `= 0`
   10. `Save 1186 + 2d` (`0x2e26`, Timer) `= 0`
   11. `Save 1256 + 2d` (`0x2e86`, Status/Timer) `= 0`
   12. `Save 1491 + 2d` (`0x2fb6`, Status/Timer) `= 0`
   13. **Formations-Gitter `Save 7111` (`0x49e6`, `0x05ffd`–`0x0604c`):** Durchsucht `col = 0..4, row = 0..4`; setzt den ersten Eintrag `== d + 1` auf **`0`** und bricht ab. (Nur falls kein Eintrag gefunden wird und der Cursor `0x2d16 == -(d + 1)` das Formations-Icon dieses Slots hält, wird der Cursor geleert.)
   14. **Status-Icons `Save 7579 + 10d + j` (`0x4b88`, `0x0606a`–`0x0608a`):** Setzt alle 10 Bytes `j = 0..9` auf **`0`**.
   15. UI-Signale `22` an `0x0013` (`BUSTE.IO`) und `0x0090` (`BUSTE2.IO`) — 0 weitere Save-Writes.

### 2.3 Explizit NICHT veränderte Save-Bereiche (`known`)
- **Inventar (`Save 1036 + 30d + 2i`, `0x2d8e`) & Stapelzähler (`Save 7629 + 20d + j`, `0x4bd4`):** Werden **weder gelöscht noch auf den Boden geworfen**; sie verbleiben unverändert im Save, bis eine spätere Rekrutierung (`L_02151`) den Slot überschreibt.
- **Name (`936+10d`), Attribute (`1296..1316+d`), MaxHP (`1016+2d`), Food/Energie (`1326+d`/`1321+d`):** Werden von `L_00c12`/`L_05f26` nicht genullt.
- **Tavernen-Pool (`Save 8239`, `0x4ca0`) & NPC-HP (`Save 3261+2*id`, `0x36ac`):** **Keine Rückführung** – entlassene/verstorbene Begleiter bleiben dauerhaft aus dem Pool entfernt.
- **Affinitäts-Einträge (`Save 7356`):** Außer dem Abstimmungs-Malus `L_0194b` (bei `L_01a94`) bzw. Meuchel-Anpassung (`0x01bee`) werden die Einträge von Slot `d` in `Save 7356` bei `L_00c12` nicht genullt.

---

## 3. Ablehnungs- & Abbruchpfade (0 Writes, `known`)

| Fall | Ort | Meldungs-ID | Persistente Save-Writes |
|---|---|---|---|
| Abbruch bei Zielwahl (`d == -1`) | `FRISE 0x01a9e` | keine | **0** |
| Ziel ist Anführer/aktiv (`d == odirb(0x13)`), leer (`class == -1`) oder tot (`HP <= 0`) | `FRISE 0x01aaa` | keine | **0** |
| Entlassen-Abstimmung gescheitert (`yes < no`) | `FRISE 0x01b33 → L_01b70` | **`-8`** (`L_06f1f`) | **0** (kein `L_0194b`-Malus) |
| Spieler lehnt Bestätigung `-9` ab (`odirb(0x85) < 0`) | `FRISE 0x01b46` | **`-9`** (zuvor) | **0** (kein `L_0194b`-Malus) |

---

## 4. Synthetische Testfälle (6 eindeutige Start-/Endzustände)

Alle Werte rein synthetisch (aktiver Charakter `odirb(0x13) = 0`).

| # | Szenario | Startzustand | Aktion | Erwarteter Endzustand |
|---|---|---|---|---|
| **T1** | Erfolgreicher Rausschmiss (Mehrheit + `L_0194b`-Malus) | `c0(HP=30, aff→c2=2)`, `c1(HP=25, aff→c2=18, aff(c0,c1)=15)`, `c2(HP=20, ID=9, class=3, XP=400, Gold=1.200, Slot0=-73, Form=3, Icon0=99)` | `L_01a94(d=2)`, Spieler `OK` | `score(c0)=+8` (Ja), `score(c1)=-8` (Nein) → `yes=1 >= no=1`! `L_0194b`: `aff(c0,c1)=aff(c1,c0)=5`. `L_00c12(2)`: `HP=0`, `ID=-1`, `class=-1`, `Gold=0.000`, `XP=0`, `Form(3)→0`, `Icons=0`; **`Slot0=-73` bleibt erhalten**, `Save 8239` unverändert |
| **T2** | Ablehnung: Abstimmung gescheitert (`yes < no`) | `c0(aff→c2=20)`, `c1(aff→c2=15)`, `c2(HP=20, class=3)` | `L_01a94(d=2)` | `score(c0)=-10`, `score(c1)=-5` → `yes=0 < no=2`, Meldung `-8`, **0 Save-Writes** |
| **T3** | Ablehnung: Selbst-Rausschmiss (`d == odirb(0x13)`) | `c0(HP=30, class=1)`, `c1(HP=20, class=2)` | `L_01a94(d=0)` | **0 Save-Writes** |
| **T4** | Abbruch nach gewonnener Abstimmung (`-9` → Nein) | `c0(aff→c1=0)`, `c1(HP=20, class=2)` | `L_01a94(d=1)`, Bestätigung abgelehnt | **0 Save-Writes** (weder `L_0194b` noch `L_00c12`) |
| **T5** | Tod Stufe 1 (`L_05e20`) vs. Stufe 2 (`L_00ae6 → L_00c12`) | `c0(HP=30)`, `c1(HP=0, class=2, ID=5, XP=250, Gold=0.500, Form=2, Icon0=99)` | Erst `L_05e20`, später `L_00ae6` | Nach `L_05e20`: `XP=0`, `Form(2)→0`, `Icons=0`, aber **`class=2, ID=5, Gold=0.500` noch da**. Nach `L_00ae6`: `class=-1`, `ID=-1`, `Gold=0.000` |
| **T6** | Nachziehen einer Tavernen-Desertion durch `L_00ae6` | Nach `TAVERNE 0x008ca`: `c1(HP=0, class=1, ID=-1, XP=100, Gold=0.300, Form=2)` | `FRISE L_00ae6` | Da `HP<=0 && class!= -1`: `L_00c12(1)` setzt `class=-1`, `Gold=0.000`, `XP=0`, `Form(2)→0`, `Icons=0` |

---

## 5. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden:** `src/lib/ishar/ishar2-save-layout.ts` deckt alle betroffenen Save-Offsets (`986, 996, 1006, 1026, 1186, 1206, 1256, 1266, 1276, 1476, 1491, 7111, 7356, 7579, 7734`) vollständig ab.
- **Konkrete Lücken gegen `f2a77b9`:**
  1. **Kein Entlassen-/Slot-Räumungs-Adapter vorhanden:** Weder `L_01a94` (Entlassen-Abstimmung `10 - aff`), noch `L_00c12` (Vollräumung), noch `L_05f26` (Stufe-1-Räumung bei Tod inkl. `Save 7111` & `Save 986+2d`) existieren in `f2a77b9`.
  2. **Wichtige Original-Semantik für Implementierung:** Zweistufigkeit bei Tod (`L_05f26` vs. `L_00c12`), `yes >= no` bei Entlassen-Abstimmung, kein Inventar-Drop und keine Tavernen-Pool-Rückführung (`Save 8239`).
  3. **Offener Punkt (`suspected`):** Die Affinitäts-Anpassungszweige beim Meucheln (`FRISE 0x01bee`–`0x01d31`) wurden hier nur angerissen, da sie nicht zum regulären Entlassen-Pfad gehören; für einen separaten Meuchel-Adapter wären diese paarweisen `0x4a86`-Zweige separat auszudekodieren.
