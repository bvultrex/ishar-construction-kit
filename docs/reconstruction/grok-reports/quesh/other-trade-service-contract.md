# Ishar 2 – Scan weiterer Handels-/Dienstleistungsskripte & statischer Vertrag `PP3BAN.IO` (gegen Kit-Tip `f2a77b9`)

Stand: Statische ALIS-Bytecode-Analyse aller 142 Ishar-2-`.IO`-Skripte gegen Kit-Tip `f2a77b9` (Branch `workbench/playable-slice`). Alle Aussagen tragen Evidenzstufen (`known`, `suspected`, `unknown`). Keine Original-SAV-Werte, keine Original-Preistabellen, keine Originaltexte.

---

## 1. Gezielter Scan außerhalb von `MARCHAND.IO` und `TAVERNE.IO`

**Ergebnis vorweg (`known`):**
- **Kein Verkaufspfad:** Keines der 142 Ishar-2-`.IO`-Skripte wandelt Inventar-Slots (`0x2d8e`, Save `1036+30c+2s`) in Gold (`0x2d68`/`0x2d80`, Save `1006+2c`/`1026+2c`) um. Auch `MARCHAND.IO` (`a5b84f95b8b5`) ist rein kaufseitig.
- **Kein kostenpflichtiger Tempel-/Heilungs-/Trainings-Dienstleister:** `VTEMPLE.IO` (`dd2f1d2e7e10`) enthält 0 Zugriffe auf Gold, Inventar oder HP (reines Außenszenen-Skript). Kein anderes Innenraum- oder NPC-Skript zieht Gold für Heilung, Wiederbelebung, Identifikation oder Training ab.
- **Einziger weiterer Gold-Dienstleister:** **`PP3BAN.IO` (`77346579e5ae`)** — Bank-Dienstleister (Tageszinsen, Einzahlung, Abhebung sowie ein Sonderpfad `odirb(0x0d) == -54`), geladen über den Innenraum-Dispatcher in `MAIN.IO` (`0x0302d`).

### Übersichtstabelle der Gold-/Inventar-relevanten `.IO`-Skripte (ohne `MARCHAND.IO` & `TAVERNE.IO`)

| Skript | Hash-Präfix (12) | Gold `0x2d68`/`0x2d80` | Inventar `0x2d8e` | HP `0x2d5c` | Grobe Rolle / Offsets | Evidenz |
|---|---|---:|---:|---:|---|---|
| **`PP3BAN.IO`** | `77346579e5ae` | **17 / 20** | 0 | 5 | **Bank-Dienstleister**: Zinsen, Einzahlung, Abhebung, Bankkonto `0x506e`/`0x5070`/`0x5072` (Save `52`/`54`/`56`), Sonderpfad `0x519e` (Save `88`) | `known` |
| `FRISE.IO` | `27117c124caf` | ja | ja | ja | HUD/Party-UI, Partei-interne Gold-Übergabe & NPC-Goldgabe (`0x040d0`–`0x04858`), HUD-Sync (`0x06444`), Rekrutierung (`0x0220a`); kein Laden/Dienstleister | `known` |
| `IO.IO` | `0df1f34cf251` | 3 / 3 | 2 | ja | Save/Load-Serialisierung (`cfreadb`/`cfwriteb` für `0x2d68`/`0x2d80`/`0x2d8e`, `cfreadv`/`cfwritev` für `0x4fc8`, `0x506e`–`0x5072`, `0x519e`) | `known` |
| `MAIN.IO` | `bfab5e917593` | 1 / 1 | 3 | ja | `cdim`-Deklarationen (`0x0008c`–`0x0009b`), Innenraum-Dispatcher (`0x0302d` lädt `PP3BAN.IO`) | `known` |
| `PARAM.IO` | `d06a65de1362` | 4 / 3 | 53 | ja | Spielstart-Initialisierung (Startgold, Startinventar) | `known` |
| `PP12.IO` | `9020e835be88` | 0 / 0 | 2 | 1 | Innenraum-Skript mit Inventar-/HP-Prüfung (`0x0006c`–`0x0007e`), ohne Gold | `known` |
| `PP3MN.IO` | `942c7e11c924` | 0 / 0 | 2 | 2 | Innenraum-Skript mit Inventar-Prüfung (`0x00139`, `0x00177`), ohne Gold | `known` |
| `PPECHAP.IO` | `8d1c67dcccb1` | 0 / 0 | 0 | 3 | Innenraum-Skript mit HP-/Status-Zugriff, ohne Gold | `known` |
| `VTEMPLE.IO` | `dd2f1d2e7e10` | 0 / 0 | 0 | 0 | Außenszenen-Dekor (kein Dienstleistungs-Code) | `known` |
| `GERDEP.IO`, `EAFF.IO`, `EATT.IO`, `EDPLT.IO`, `ELMTAIR5.IO`, `MESSAGE*.IO` | `58d2c57ff3eb`, `6ab9102e2566`, `d5ef72a5b25e`, `2f6156c6a2ae`, `32014a484b80`, `d180a5d858c7` | 0 / 0 | ja | teils | Kampf-/Bewegungs-/Welt-/Meldungs-Skripte mit Inventarzugriff, kein Handel/Gold | `known` |

Hinweis (`known`): Rohbyte-Treffer auf `\x68\x2d` bzw. `\x80\x2d` in `DJ1.IO`, `LOSTGAME.IO`, `PP2I.IO`, `PRESENT2.IO` und `VOLEUR3.IO` lagen ausschließlich in Ressourcen-/Grafikdaten; die Disassemblierung ergab jeweils `0` Code-Referenzen.

---

## 2. Enger statischer Vertrag: Bank-Dienstleister `PP3BAN.IO`

Da kein Verkaufspfad existiert, wird gemäß Priorität der einzige verbliebene Gold-Dienstleister (`PP3BAN.IO`) vollständig spezifiziert.

### 2.1 Identität, Dekodierstand & Einstieg (`known`)
- **Skript:** `PP3BAN.IO`, SHA-256-Präfix `77346579e5ae`, Modul-ID `0x0055` (85), Einstieg `0x00018`, Codebereich `0x00018`–`0x00b1e` (532 Instruktionen).
- **Dekodierstand:** 100 % statisch dekodiert (`known`).
- **Aufruf:** `MAIN.IO` (`0x0302d` `cload 0x0055`, `0x0303e` `clive 0x0055`, setzt `odirb(0x09) = 37` und `odirb(0x0d) = olocb(0x51bc)`).
- **Einstiegsverzweigung (`0x00018`):**
  1. **Sonderpfad `odirb(0x0d) == -54` (`0x00018`–`0x000d0`):** setzt Flag `MAIN 0x519e = 1`, vergibt `+100` auf `goldThousands` des ersten Slots `c ∈ 0..4` mit `HP(c) > 0` (ohne `class`-Prüfung!), zeigt Meldungs-ID `12` (`TEXTIN.IO`, `clive 0x0035`) und beendet bei Klick.
  2. **Regulärer Bankpfad `odirb(0x0d) != -54` (`0x000d4`–`0x00aaf`):**
     - Führt sofort beim Betreten die **Zinsberechnung** (`0x000f6`–`0x00172`) aus und zeigt Begrüßungs-Meldungs-ID `-52` (`0x00195`).
     - Berechnet Party-Gold und Einzahlungsobergrenze (`L_001b3`–`0x00280`), zeigt Hauptmenü-Meldungs-ID `-50` (`0x00289`).
     - Aktionen im Hauptmenü (`odirb(0x11)`): `1` = Einzahlen, `2` = Abheben, `-1` = Verlassen (`L_00aaf`).
     - Nach Wahl `1` oder `2`: Betragsauswahl-Dialog mit Meldungs-ID `-51` (`0x003ac`) und `cswitch2` auf `MAIN 0x4f10` (`0x0045d`):
       - `1` = Betrag erhöhen (`+step`, `step ∈ {1, 10, 100}`, eskaliert nach 25 Ticks),
       - `2` = Betrag verringern (`-step`, geklemmt bei `0`),
       - `3` = Transaktion ausführen (`L_00506`), danach Rücksprung zu `L_001b3`,
       - `4` = Abbruch zurück ins Hauptmenü (`L_001b3`, 0 Transaktions-Writes),
       - `5` = Bank verlassen (`L_00aaf`, 0 Transaktions-Writes).

### 2.2 Persistente Save-Offsets (`known`, verifiziert über `IO.IO` `0df1f34cf251`)

| Main-RAM | Save-Offset | Speicherformat | Bedeutung |
|---|---:|---|---|
| `0x4fc8` | `46` | `be16-word` (2 B, BE16) | Aktueller Spieltag (nur gelesen) |
| `0x506e` | `52` | `be16-word` (2 B, BE16) | Tag der letzten Zinsberechnung |
| `0x5070` | `54` | `be16-word` (2 B, BE16) | Bankguthaben Einer (`0..999`) |
| `0x5072` | `56` | `be16-word` (2 B, BE16) | Bankguthaben Tausender (`0..50`) |
| `0x519e` | `88` | `be16-byte` (2 B, BE16-Slot für Byte) | Sonderpfad-Flag (`odirb(0x0d) == -54`) |
| `0x2d5c + 2c` | `996 + 2c` | `block` (BE16, signed16) | HP von Slot `c ∈ 0..4` (nur gelesen) |
| `0x2d68 + 2c` | `1006 + 2c` | `block` (BE16, signed16) | Gold-Tausender von Slot `c ∈ 0..4` |
| `0x2d80 + 2c` | `1026 + 2c` | `block` (BE16, signed16) | Gold-Einer von Slot `c ∈ 0..4` |
| `0x2e9e + c` | `1276 + c` | `block` (1 B, `-1`/`0xff` = leer) | Klasse von Slot `c ∈ 0..4` (nur gelesen) |

### 2.3 Zahler-/Empfänger-Regel & HP-Gate (`known`)
- **Regulärer Bankpfad (Einzahlen & Abheben):**
  - **Teilnahmebedingung (`0x001c7`, `0x0073c`, `0x00843`, `0x00902`):** Ein Slot `c ∈ 0..4` nimmt genau dann teil, wenn **`class(c) != -1` UND `HP(c) > 0`**. (Unterschied zu `TAVERNE.IO`: dort fehlt das `HP > 0`-Gate bei der Zahlung!)
  - Sei `N` (`odirb(0x12)`) die Anzahl teilnehmender Slots (`1..5`; falls `N == 0`, ist `party_gold == 0`, Einzahlen nicht wählbar; bei Abheben mit `N == 0` würde `L_0097b` durch `0` dividieren — im Spiel nicht erreichbar bei lebender Party, sollte aber im Adapter abgefangen werden).
  - **Anteilsteilung (`L_0097b`):** Zerlegt Betrag `(amt_th, amt_un)` in:
    - `rem = (amt_un + 1000 * (amt_th % N)) % N` (`0x22`),
    - `share_un = trunc((amt_un + 1000 * (amt_th % N)) / N)` (`0x1e`),
    - `share_th = trunc(amt_th / N)` (`0x1c`).
  - **Einzahlung (`L_00729`–`0x008f8`) — Zwei-Pass-Party-Abzug:**
    - **Pass 1 (`L_0073c`–`0x00805`, `c = 0..4`):** Für jeden teilnehmenden Slot:
      - Falls `gold(c) < share`: `deficit += share - gold(c)` (mit Borrow-Normalisierung `L_009b6`), danach `goldRemainder(c) = 0`, `goldThousands(c) = 0`.
      - Sonst: `gold(c) -= share` mit **korrektem Borrow** (`0x007c9`–`0x007f7`: bei `units < 0` → `thousands -= 1`, `units = 1000 - abs(units)`).
    - **Restaufschlag (`0x00808`–`0x00829`):** `deficit_un += rem`, bei `>= 1000` Übertrag `+1` auf `deficit_th` und `deficit_un %= 1000`.
    - **Pass 2 (`L_0082a`–`0x008f8`, falls `deficit != 0`, `c = 0..4`):** Für jeden teilnehmenden Slot mit `gold(c) != 0`:
      - Falls `gold(c) < deficit`: `deficit -= gold(c)` (mit Borrow `L_009b6`), `goldThousands(c) = 0`, `goldRemainder(c) = 0`.
      - Sonst (`gold(c) >= deficit`): `goldThousands(c) -= deficit_th`, `goldRemainder(c) -= deficit_un`, Aufruf `L_00a78`, Abbruch der Schleife (`cjmp24 L_008f8`).
      - **Original-Quirk Q1 (`known`, `0x008cc`–`0x008e4`):** `L_00a78` prüft nur `goldRemainder(c) >= 1000` (Carry-Up), **nicht** `< 0` (Borrow-Down)! Wenn in Pass 2 `goldThousands(c) > deficit_th` und `goldRemainder(c) < deficit_un`, bleibt `goldRemainder(c)` im Original **negativ (signed16)** und `goldThousands(c)` wird nicht um `1` dekrementiert.
  - **Abhebung (`L_008f9`–`0x0097a`) — Gleichverteilung + Rest + Nullungs-Quirk:**
    - Für `c = 0..4`:
      - Falls `HP(c) > 0 && class(c) != -1`: addiert `(share_th, share_un)` mit Carry-Normalisierung `L_00a78`; falls `rem > 0`, addiert `+1` auf `goldRemainder(c)`, `rem -= 1`, erneut `L_00a78`.
      - **Original-Quirk Q2 (`known`, `L_00957`–`0x0096a`):** Für jeden Slot mit **`HP(c) <= 0` ODER `class(c) == -1`** schreibt der `else`-Zweig **unbedingt `goldRemainder(c) = 0` und `goldThousands(c) = 0`**! Totes/leeres Slot-Gold wird bei jeder Abhebung (auch Betrag `0`) gelöscht.
- **Sonderpfad (`0x00056`–`0x00086`):** Einzel-Empfänger — erster Slot `c ∈ 0..4` mit `HP(c) > 0` (ohne `class`-Check) erhält `+100` auf `goldThousands(c)`.

### 2.4 Zins- & Begrenzungsformeln (`known`)
- **Zinsen beim Betreten (`0x000f6`–`0x00172`):**
  - `delta = min(MAIN[0x4fc8] - MAIN[0x506e], 10)` (`0x000f6`–`0x0010e`).
  - Nur wenn `delta > 0`:
    1. `i_un = trunc((8 * bank_units) / 100) * delta` (`0x0011f`, entspricht `8 %/Tag` ganzzahlig abgerundet vor Multiplikation mit `delta`).
    2. `i_th = bank_thousands * 80 * delta` (`0x00130`, entspricht `8 %` von `1000` pro Tag).
    3. `bank_units += i_th`, normalisieren via `L_009d6` (`>= 1000` → `bank_thousands += units/1000`, `units %= 1000`).
    4. `bank_units += i_un`, normalisieren via `L_009d6`.
    5. **Obergrenze (`0x00152`–`0x00165`):** Falls `bank_thousands > 49` (`>= 50`): `bank_thousands = 50`, `bank_units = 0`.
  - **Signed16-Grenze (`suspected`):** Bei `bank_thousands * 80 * delta > 32767` (z. B. `bank_thousands >= 41` und `delta == 10`) überschreitet `i_th` den signed16-Bereich; das exakte Überlaufverhalten hängt von der internen `omul`-Breite der ALIS-VM ab (16-Bit-Wrap vs. 32-Bit-Zwischenergebnis vor `sdirw(0x14)`).
  - Danach immer (`0x0016b`): `MAIN[0x506e] = MAIN[0x4fc8]` (auch bei `delta <= 0`).
- **Einzahlungs-Obergrenze (`0x0022c`–`0x0027f`):**
  - Freier Restplatz bis `50.000`:
    - `bank_units != 0`: `cap_th = 49 - bank_thousands`, `cap_un = 1000 - bank_units`.
    - `bank_units == 0`: `cap_th = 50 - bank_thousands`, `cap_un = 0`.
  - **Original-Quirk Q3 (`known`, `0x0025a`):** Der Vergleich zum Klemmen von `(party_th, party_un)` gegen `(cap_th, cap_un)` prüft `party_th > cap_th || (party_th == cap_th && party_un < cap_un)` — also **`oinf` (`<`) statt `osup` (`>`)**! Folgen:
    - Bei `bank == 50.000` (`cap = 0.000`) und `0 < party < 1.000` (`party_th == 0, party_un > 0`) greift das Klemmen **nicht**; es können bis zu `999` Gold über `50.000` eingezahlt werden.
    - Bei `party_th == cap_th` und `party_un < cap_un` wird das auswählbare Maximum fälschlich auf `cap_un` hochgesetzt (größer als das vorhandene Party-Gold).

### 2.5 Ablehnungsfälle & exakte persistente Save-Write-Reihenfolge (`known`)

**Ablehnungs- / No-Op-Fälle:**
- **Zins-Phase läuft immer vor dem Menü:** Schon das Betreten schreibt `Save 52 (0x506e) = Save 46 (0x4fc8)` und ggf. Zinsen auf `Save 54/56`. Bei `delta == 0` und ohne bestätigte Transaktion entstehen effektiv 0 Wertänderungen.
- **Einzahlen gesperrt (`0x00316`–`0x00345`):** wenn `max_deposit_un == 0 && max_deposit_th == 0` → Aktion `1` nicht wählbar (0 Transaktions-Writes).
- **Abheben gesperrt (`0x002d4`–`0x00305`):** wenn `bank_un == 0 && bank_th == 0` → Aktion `2` nicht wählbar (0 Transaktions-Writes).
- **Betrag `+` über Obergrenze (`0x00487`, `0x004bc`):** `step` wird sofort zurückgerollt (`L_009ff`, 0 Writes).
- **Betrag `-` bei `0` (`0x004e5`):** bleibt `0` (0 Writes).
- **Abbruch (`odirb(0x11) == -1`, `0x4f10 == 4` oder `5`):** 0 Transaktions-Writes.
- **Meldungs-IDs (`TEXTIN.IO`, `clive 0x0035`, `0x09 = 37`):** `-52` (Begrüßung, `0x00195`), `-50` (Hauptmenü, `0x00289`), `-51` (Betragsdialog, `0x003ac`), `12` (Sonderpfad `-54`, `0x0008c`).

**Exakte persistente Save-Write-Reihenfolge:**
1. **Betreten (regulär, `0x00113`–`0x00171`):**
   1. Falls `delta > 0`: `Save 54` (`0x5070`) `+ i_th` → `L_009d6` (`Save 56`, `Save 54`) → `Save 54` `+ i_un` → `L_009d6` (`Save 56`, `Save 54`) → bei `Save 56 > 49`: `Save 56 = 50`, `Save 54 = 0`.
   2. Immer: `Save 52` (`0x506e`) `= Save 46` (`0x4fc8`).
2. **Einzahlen bestätigt (`0x00549`–`0x0055c`, `L_00729`):**
   1. Bank zuerst: `Save 56` (`0x5072`) `+= amt_th`, `Save 54` (`0x5070`) `+= amt_un`, dann Normalisierung `L_009d6` (`Save 56`, `Save 54`).
   2. Pass 1 (`c = 0..4`): bei unzureichendem Slot-Gold `Save 1026+2c = 0`, dann `Save 1006+2c = 0`; sonst `Save 1006+2c -= share_th`, `Save 1026+2c -= share_un`, bei `< 0` Borrow auf `Save 1006+2c` und `Save 1026+2c`.
   3. Pass 2 (`c = 0..4`, falls `deficit != 0`): bei unzureichendem Slot-Gold `Save 1006+2c = 0`, dann `Save 1026+2c = 0`; beim abschließenden Zahler `Save 1006+2c -= deficit_th`, `Save 1026+2c -= deficit_un`, dann `L_00a78` (nur `>= 1000`).
3. **Abheben bestätigt (`0x00512`–`0x00544`, `L_008f9`):**
   1. Bank zuerst: `Save 56` (`0x5072`) `-= amt_th`, `Save 54` (`0x5070`) `-= amt_un`; bei `Save 54 < 0`: `Save 56 -= 1`, `Save 54 = 1000 - abs(Save 54)`.
   2. Party (`c = 0..4`): für lebende besetzte Slots `Save 1006+2c += share_th`, `Save 1026+2c += share_un`, `L_00a78`, ggf. `+1` auf `Save 1026+2c` und `L_00a78`; für tote/leere Slots `Save 1026+2c = 0`, dann `Save 1006+2c = 0`.
4. **Sonderpfad `odirb(0x0d) == -54` (`0x00036`–`0x00086`):**
   1. `Save 88` (`0x519e`) `= 1`.
   2. Erster Slot `c` mit `HP(c) > 0`: `Save 1006+2c += 100`.

---

## 3. Synthetische Testfälle (7 eindeutige Start-/Endzustände)

Alle Werte sind rein synthetisch (`class != -1` = besetzt, `class = -1` = leer; Gold als `th.un` = `(1006+2c, 1026+2c)` bzw. Bank `(56, 54)`).

| # | Szenario | Startzustand | Aktion | Erwarteter Endzustand (Original-Semantik) |
|---|---|---|---|---|
| **T1** | Tageszinsen normal | `Save 46=15`, `Save 52=10`, Bank `10.500` | Betreten, sofort verlassen (`-1`) | `delta=5`; `i_th=4000`, `i_un=200` → Bank `14.700` (`56=14, 54=700`), `Save 52=15`, Party unverändert |
| **T2** | Zins-Delta-Deckel `10` + Bank-Cap `50.000` | `Save 46=40`, `Save 52=10`, Bank `30.000` | Betreten, sofort verlassen (`-1`) | `delta` geklemmt auf `10`; `i_th=24000` → `54.000` geklemmt auf Bank `50.000` (`56=50, 54=0`), `Save 52=40` |
| **T3** | Einzahlung Zwei-Pass + `HP > 0`-Gate + Rest | `delta=0`, Bank `0.000`; `c0(HP=20): 1.000`, `c1(HP=15): 0.100`, `c2(HP=30): 2.000`, `c3(HP=0): 0.500`, `c4(leer): 0.000` | Einzahlen `1.000` | `N=3`, `share=0.333`, `rem=1`. Bank `1.000`; `c0: 0.433`, `c1: 0.000`, `c2: 1.667`, `c3: 0.500` (unberührt), `c4: 0.000` |
| **T4** | Einzahlung Pass-2-Borrow-Quirk (**Q1**) | `delta=0`, Bank `0.000`; `c0(HP=20): 0.100`, `c1(HP=20): 2.500`, `c2..c4(leer)` | Einzahlen `1.000` | `N=2`, `share=0.500`. Pass 1: `c0=0.000` (`deficit=0.400`), `c1=2.000`. Pass 2: `c1` wird `th=2, un=-400` (`0xfe70`) wegen `L_00a78` ohne Borrow; Bank `1.000` |
| **T5** | Abhebung + Rest + Nullung toter Slots (**Q2**) | `delta=0`, Bank `1.001`; `c0(HP=20): 0.000`, `c1(HP=20): 0.999`, `c2(HP=0): 0.500`, `c3..c4(leer): 0.000` | Abheben `0.005` | `N=2`, `share=0.002`, `rem=1`. Bank `0.996`; `c0: 0.003` (`+2+1`), `c1: 1.001` (Carry), **`c2: 0.000`** (genullt durch `L_00957`!) |
| **T6** | Ablehnung / 0 Writes | `delta=0`, Bank `0.000`; `c0(HP=20): 0.000`, `c1..c4(leer)` | Versuch Einzahlen / Abheben, dann Exit | Beide Menüpunkte gesperrt (`0x00316`, `0x002d4`); 0 Wertänderungen auf Bank & Party |
| **T7** | Sonderpfad `odirb(0x0d) == -54` | `Save 88=0`; `c0(HP=0): 0.000`, `c1(HP=25): 0.250`, `c2(HP=30): 0.100`, `c3..c4(leer)` | Aufruf mit `odirb(0x0d) = -54` | `Save 88=1`, `c1: 100.250` (`Save 1008 += 100`), `c0` & `c2` unverändert, Meldungs-ID `12` |

---

## 4. Abgleich mit Kit `f2a77b9` (`known`)

- **Bereits vorhanden:**
  - `src/lib/ishar/ishar2-save-layout.ts`: leitet aus `IO.IO` (`0df1f34cf251`) das komplette 8359-Byte-Layout inklusive `0x4fc8` (Save `46`), `0x506e` (Save `52`), `0x5070` (Save `54`), `0x5072` (Save `56`), `0x519e` (Save `88`, `be16-byte`) sowie `0x2d5c`/`0x2d68`/`0x2d80`/`0x2e9e` ab; `patchIshar2SavedMain` unterstützt genau diese Felder.
  - `src/lib/ishar/original-npc-gold.ts` & `src/lib/ishar/original-gold-selection.ts`: enthalten nur die `FRISE.IO`-Hilfsfunktionen (`addOriginalGold`, `debitOriginalGold`, `originalGoldSelectionInput`) für Einzelträger-Auswahl (`FRISE 0x04038`..`0x046a4`, `0x06865`..`0x0693d`).
  - `src/lib/ishar/original-tavern.ts`: Zwei-Pass-Zahlung existiert nur für `TAVERNE.IO` (dort ohne `HP > 0`-Gate und ohne Bankkonto).
- **Konkrete Lücken / Abweichungen gegen `f2a77b9`:**
  1. **Kein Bank-Modul vorhanden:** Es gibt in `f2a77b9` keinerlei Implementierung für `PP3BAN.IO` (weder Zinsberechnung `0x506e`–`0x5072`, noch Bank-Einzahlung/-Abhebung, noch Sonderpfad `0x519e`).
  2. **Keine Wiederverwendung von `original-tavern.ts` ohne Anpassung:** `PP3BAN.IO` verlangt im Gegensatz zu `TAVERNE.IO` explizit `HP(c) > 0 && class(c) != -1` und hat bei der Einzahlung Quirk **Q1** (`L_008e0 -> L_00a78` ohne Borrow), bei der Abhebung Quirk **Q2** (`L_00957` nullt tote/leere Slots) und beim Einzahlungs-Limit Quirk **Q3** (`0x0025a` `oinf` statt `osup`).
  3. **Betragsauswahl-Unterschied zu `original-gold-selection.ts`:** `PP3BAN.IO` steuert die Betragsauswahl nicht über `FRISE`-Koordinaten, sondern über `MAIN 0x4f10` (`1..5`) mit eigenem `step`-Zähler (`0x24`/`0x26`) und Rückroll-Prüfung (`L_009ff`/`L_00a43`).
  4. **Offener Punkt (`suspected`):** Bei hohen Bankguthaben und großem Tagesdelta (`bank_thousands * 80 * delta > 32767`) ist die exakte 16-Bit- vs. 32-Bit-Zwischenbreite von `omul` in der DOS-ALIS-VM vor `sdirw(0x14)` (`0x00130`) noch gegen die DOS-VM-Spezifikation (`original-alis-expression.ts`) abzugleichen, falls eine 1:1-Überlaufnachbildung gewünscht ist.
