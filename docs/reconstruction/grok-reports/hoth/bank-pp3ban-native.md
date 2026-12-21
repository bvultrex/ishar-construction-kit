# Native Abnahme: Bank-Dienstleister (Ishar 2, PP3BAN.IO)

Stand: 2026-12-21 (Europe/Berlin). Native Gegenprüfung in der originalen DOS-Ausführung von Ishar 2 gegen den statischen Vertrag `other-trade-service-contract.md` (Nachtrag 68) und den Kit-Stand `f2a77b9` (privater Kit-Export).

Alle Startwerte der geprüften Spielstände sind **mit Patch** auf einer unveränderten Arbeitskopie erzeugt; Rohsaves, Screenshots und volle Hashes liegen separat. Alle 311 Originaldateien blieben vor und nach den Läufen hash-identisch (Prüfsummenliste `07f458f3cb65`, `known`).

**Hygiene:** Originaltexte aus dem Spiel werden nicht zitiert; stattdessen werden neutrale Funktions- und Dialogbezeichnungen verwendet. **Kein Gesamt-Grün** — jeder Prüfpunkt erhält ein eigenes Verdikt mit Evidenzlabel (`known` / `suspected` / `unknown`).

---

## 1. Methode & UI-Klickpunkte (`known`)

- Jeder Fall startet aus einem eigenen, neu angelegten Spielstand (`SW-B1` bis `SW-B8`), alle Startwerte **mit Patch** (Angaben als `T.EEE` = Tausender `Save[56..57]` bzw. `1006+2c` und Einer `Save[54..55]` bzw. `1026+2c`, jeweils BE16 signed16; Spieltag `Save[46..47]`, Zins-Stichtag `Save[52..53]`, HP `996+2c`, Klasse `1276+c` mit `-1`/`0xff` = leer).
- Eintritt in das Bank-Skript `PP3BAN.IO` (`77346579e5ae`) per Vorwärtsschritt `(289, 30)`.
- UI-Klickpunkte im Bank-Dialog:
  - Aktion 1 (Einzahlen): `(80, 133)`
  - Aktion 2 (Abheben): `(240, 133)`
  - Betragsauswahl: `+` bei `(194, 169)`, `-` bei `(124, 169)`, Bestätigung bei `(250, 169)`, Abbruch bei `(70, 169)`
  - Verlassen: `(287, 60)`
- Nach jedem Lauf erfolgt eine Neuspeicherung in einem neuen Slot (`SW-…N` bzw. `SW-B4M`), sofortiges Neuladen dieses Spielstands und eine Kontrollspeicherung (`SW-…R` bzw. `SW-B4Q`) zur Prüfung der Save/Reload-Stabilität.
- Fachbereich für den Byte-Diff: `Save[46..47]`, `Save[52..57]`, `Save[88..89]`, `Save[996..1035]` und `Save[1276..1280]`. Zeit-, Bewegungs- und sonstige Laufzeitbytes bleiben außerhalb dieses Fachvergleichs.

---

## 2. Prüfergebnisse pro Fall

### Prüfpunkt 1: Betreten, Zinsen (`8 %/Tag`), `delta`-Deckel `10`, Bank-Cap `50.000`, `Save 52 = Save 46` & `omul`-Zwischenbreite

| Fall | Spielstände (12-Zeichen-Präfix) | Ausgangslage (alle **mit Patch**) | Natives Ergebnis & Save/Reload | Abgleich Vertrag & Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|---|
| **P1a: Standard-Zinslauf** | `SW-B1` (`06604f263df4`) → `SW-B1N` (`019a45ad5ddf`) → `SW-B1R` (`c0c459443f11`) | `Save 46 = 15`, `Save 52 = 10` (`delta = 5`), Bank `10.500` (`56=10, 54=500`), Party-Gold `0`. Betreten, sofort verlassen. | Bank `14.700` (`56=14, 54=700`: `i_th = 4000`, `i_un = 200`), `Save 52 = 15`. Fach-Diff 0→N: genau 4 Bytes (`53: 10→15`, `54: 1→2`, `55: 244→188`, `57: 10→14`). Reload N→R: **0** Fachdiffs. | Entspricht Nachtrag 68 (T1) exakt. In Kit `f2a77b9` nicht implementiert. | **Bestätigt (`known`)** |
| **P1b: `delta`-Deckel `10` + Bank-Cap `50.000`** | `SW-B2` (`d8bf7d2c9ac3`) → `SW-B2N` (`2f177d770096`) → `SW-B2R` (`916de30e756b`) | `Save 46 = 40`, `Save 52 = 10` (Differenz `30`, Deckel `10`), Bank `30.000` (`56=30, 54=0`), Party-Gold `0`. Betreten, sofort verlassen. | Bank geklemmt auf `50.000` (`56=50, 54=0`), `Save 52 = 40`. Fach-Diff 0→N: genau 2 Bytes (`53: 10→40`, `57: 30→50`). Reload N→R: **0** Fachdiffs. | Entspricht Nachtrag 68 (T2) exakt. In Kit `f2a77b9` nicht implementiert. | **Bestätigt (`known`)** *(Hinweis: Isolierter `delta`-Deckel ohne Cap-Anschlag siehe offene Punkte)* |
| **P1c: `omul`-Zwischenbreite (`> 32767`)** | `SW-B3` (`010f56321daa`) → `SW-B3N` (`663365e979d2`) → `SW-B3R` (`01ca7666de2a`) | `Save 46 = 25`, `Save 52 = 15` (`delta = 10`), Bank `45.000` (`56=45, 54=0`), sodass `45 * 80 * 10 = 36000 > 32767`. Betreten, sofort verlassen. | **16-Bit-signed-Überlauf nativ belegt:** `Save 56 = 45` (unverändert, kein Cap auf `50`), `Save 54 = -29536` (`0x8ca0`, exakt `36000 mod 65536` als signed16!), `Save 52 = 25`. Fach-Diff 0→N: 3 Bytes (`53: 15→25`, `54: 0→140`, `55: 0→160`). Reload N→R: **0** Fachdiffs (negativer Wert bleibt erhalten). | Klärung der offenen Frage aus Nachtrag 68: DOS-ALIS-VM wickelt `omul`/`sdirw(0x14)` im 16-Bit-signed-Bereich ab. Stimmt mit `signed(d6 * d7)` in `original-alis-expression.ts` überein. | **16-Bit-signed-Wrap nativ geklärt (`known`)** |

---

### Prüfpunkt 2: Einzahlung (Zwei-Pass) + Quirks Q1 & Q3

| Fall | Spielstände (12-Zeichen-Präfix) | Ausgangslage (alle **mit Patch**) | Natives Ergebnis & Save/Reload | Abgleich Vertrag & Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|---|
| **P2a: Normale Einzahlung (Zwei-Pass + Rest)** | `SW-B4` (`269903290dfa`) → `SW-B4M` (`3cae839acd03`) → `SW-B4Q` (`960d4abe1e3a`) | `delta = 0`, Bank `0.000`; `c0: 0.050`, `c1: 0.002`, `c2: 0.050` (alle lebend), `c3..c4` leer. Einzahlung Betrag `23`. | `N = 3`, `share = 7`, `rem = 2`. Pass 1: `c0 = 43`, `c1 = 0` (`deficit = 5`), `c2 = 43`; Gesamtdefizit inkl. Rest `= 7`. Pass 2: `c0: 43 → 36`. Ergebnis: Bank `0.023`, `c0 = 0.036`, `c1 = 0.000`, `c2 = 0.043` (Mengenbilanz `102 = 102`). Fach-Diff 0→M: 4 Bytes (`55: 0→23`, `1027: 50→36`, `1029: 2→0`, `1031: 50→43`). Reload M→Q: **0** Fachdiffs. | Entspricht Nachtrag 68 (Zwei-Pass-Einzahlung) exakt. In Kit `f2a77b9` kein Bank-Modul vorhanden. | **Bestätigt (`known`)** |
| **P2b: Quirk Q1 (`0x008e0`, Pass-2 ohne Borrow)** | `SW-B5` (`6fd37b1cc8db`) → `SW-B5N` (`d30e02f5e290`) → `SW-B5R` (`f173ab7435ff`) | `delta = 0`, Bank `0.000`; `c0: 0.001`, `c1: 2.005` (beide lebend), `c2..c4` leer. Einzahlung Betrag `10`. | `N = 2`, `share = 5`, `rem = 0`. Pass 1: `c0 = 0.000` (`deficit = 4`), `c1 = 2.000`. Pass 2: `c1` bleibt auf `th = 2`, `un` wird auf **`-4` (`0xfffc`)** dekrementiert (kein Borrow!). Bank `0.010`. Fach-Diff 0→N: 4 Bytes (`55: 0→10`, `1027: 1→0`, `1028: 0→255`, `1029: 5→252`). Reload N→R: **0** Fachdiffs (`0xfffc` bleibt erhalten). | **Quirk Q1 nativ bestätigt:** `L_00a78` normalisiert im Pass-2-Schlussabzug nicht für `< 0`. In Kit `f2a77b9` nicht modelliert. | **Quirk Q1 nativ bestätigt (`known`)** |
| **P2c: Quirk Q3 (`0x0025a`, `oinf`-Clamp bei `50.000`)** | `SW-B6` (`3aa877d08aaf`) → `SW-B6N` (`281f40a9e518`) → `SW-B6R` (`f315351bf923`) | `delta = 0`, Bank **`50.000`** (`56=50, 54=0`, am Deckel); `c0: 0.050` (`0 < party < 1.000`), `c1..c4` leer. Einzahlung Betrag `14`. | Aktion 1 bleibt wählbar, das UI zeigt als Maximalbetrag `50` statt `0`. Bestätigte Einzahlung `14` erhöht Bank auf **`50.014`** (`56=50, 54=14`, über dem `50.000`-Deckel!), `c0` fällt auf `0.036`. Fach-Diff 0→N: 2 Bytes (`55: 0→14`, `1027: 50→36`). Reload N→R: **0** Fachdiffs. | **Quirk Q3 nativ bestätigt:** `oinf` (`<`) statt `osup` (`>`) lässt bei `bank == 50.000` und `party < 1.000` das Klemmen aus. In Kit `f2a77b9` nicht modelliert. | **Quirk Q3 nativ bestätigt (`known`)** |

---

### Prüfpunkt 3: Abhebung (Gleichverteilung + Rest `+1`) + Quirk Q2

| Fall | Spielstände (12-Zeichen-Präfix) | Ausgangslage (alle **mit Patch**) | Natives Ergebnis & Save/Reload | Abgleich Vertrag & Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|---|
| **P3a/b: Abhebung + Rest `+1` + Carry + Quirk Q2** | `SW-B7` (`5880cb6b37ab`) → `SW-B7N` (`6d82bba3109e`) → `SW-B7R` (`e1a2fa7f8d48`) | `delta = 0`, Bank `1.001`; `c0(lebend): 0.000`, `c1(lebend): 0.999`, `c2(leer, class=-1): 0.500`, `c3(HP=0, class=18): 0.400`, `c4(leer, class=-1): 1.234`. Abhebung Betrag `5`. | `N = 2`, `share = 2`, `rem = 1`. Bank `1.001 → 0.996` (Borrow `57: 1→0`, `54..55: 1→996`). `c0: 0.000 → 0.003` (`+2` + Rest `+1`), `c1: 0.999 → 1.001` (Carry auf `1009`). **`c2 (class=-1): 0.500 → 0.000`** und **`c4 (class=-1): 1.234 → 0.000`** (sowohl `goldThousands` als auch `goldRemainder` genullt!). `c3`: `class 18 → -1`, Gold `0.000`. Reload N→R: **0** Fachdiffs. | Entspricht Nachtrag 68 (T5) und Quirk Q2 (`L_00957`) für leere Slots (`class == -1`) exakt. In Kit `f2a77b9` kein Bank-Modul vorhanden. | **Abhebung & Q2 (`class == -1`) bestätigt (`known`)** |
| **P3c: Kontrolllauf zu Q2 (Betreten + sofort Verlassen)** | `SW-B8` (`5880cb6b37ab`) → `SW-B8N` (`f2c67a7f34f7`) → `SW-B8R` (`821372ad41dc`) | Identische Ausgangslage wie `SW-B7`. Bank betreten, sofort verlassen (keine Abhebung). | **`c2 (class=-1): 0.500`** und **`c4 (class=-1): 1.234`** bleiben vollständig unverändert! Dagegen wird `c3 (HP=0, class=18)` bereits beim Schritt vor/beim Bank-Eintritt auf `class = -1` und Gold `0.000` umgewandelt (genau 3 Diff-Bytes: `1032: 1→0`, `1033: 144→0`, `1279: 18→255`). Reload N→R: **0** Fachdiffs. | Isoliert Q2 sauber: Das Nullen von `c2`/`c4` in `SW-B7` stammt eindeutig aus dem Abhebungs-Pfad `L_00957`. Der `HP <= 0`-Zweig von Q2 ist im normalen Spielablauf durch die vorgeschaltete Todesumwandlung maskiert. | **Kontrolle bestätigt (`known`)**; `HP <= 0`-Zweig von Q2 nativ nicht isoliert erreichbar (`unknown`) |

---

## 3. Abgleich mit Kit `f2a77b9` (`known`)

- **Save-Layout vorhanden (`known`):** `src/lib/ishar/ishar2-save-layout.ts` deckt alle geprüften Bank- und Party-Felder (`Save 46`, `52`, `54`, `56`, `88`, `996+2c`, `1006+2c`, `1026+2c`, `1276+c`) korrekt ab.
- **Kein Bank-Modul vorhanden (`known`):** In `f2a77b9` existiert keine Implementierung für `PP3BAN.IO` (weder Zinslauf noch Einzahlung/Abhebung noch Sonderpfad `Save 88`). Die vorhandenen Gold-/Handelsmodule (`original-commerce.ts`, `original-tavern.ts`, `original-npc-gold.ts`, `original-gold-selection.ts`) bilden `PP3BAN.IO` nicht ab.
- **VM-Arithmetik (`known`):** Die nativ in **P1c** (`SW-B3`) geklärte 16-Bit-signed-Überlaufsemantik von `omul` (`45 * 80 * 10 → -29536 / 0x8ca0`) entspricht dem bereits in `src/lib/ishar/original-alis-expression.ts` modellierten `signed(d6 * d7)`.

---

## 4. Offene Punkte & Grenzen

- **Isolierter `delta`-Deckel `10` ohne Cap-Anschlag (`unknown`):** In **P1b** griff neben dem `delta`-Deckel auch der Bank-Deckel `50.000`; ein isolierter Lauf mit kleinerem Bankguthaben (z. B. `10.000` bei `Save 46 - Save 52 > 10`) wurde nicht separat gefahren.
- **Zweiter Zweig von Q3 (`unknown`):** Getestet wurde `bank == 50.000` mit `0 < party < 1.000`. Der zweite im Vertrag genannte Q3-Fall (`party_th == cap_th && party_un < cap_un` mit zu hohem Maximalwert) bleibt ungeprüft.
- **Weitere Pfade von `PP3BAN.IO` (`unknown`):** Sonderpfad `odirb(0x0d) == -54` (`Save 88`, `+100` Tausender), Sperr-Ablehnungen bei `Bank == 0` / `Party == 0` (T6), Betrag `0` bei Abhebung (Q2-Auslösung bei `amt = 0`) sowie die genaue RAM-Write-Reihenfolge (ohne Debugger nicht direkt beobachtbar, daher Write-Reihenfolge `suspected`).
- **Todesumwandlung vor Bank-Eintritt (`known`):** Wie bereits bei der Taverne wandelt das Spiel `HP <= 0` bereits beim Bewegungsschritt in `class = -1` mit Gold `0` um; der `HP <= 0`-Teil von Q2 ist daher nativ nur über einen In-Memory-Eingriff oder Debugger isolierbar.
