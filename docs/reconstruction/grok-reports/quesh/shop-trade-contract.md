# Vertrag: Shop-Kauf und -Verkauf (Ishar 2, MARCHAND.IO)
Stand: 2026-12-21 (Europe/Berlin). Nur statische Analyse. Alle Preise, Goldbestände und Mengen in den Testfällen sind synthetisch.

## Skript und Quellen
- **Original:** `MARCHAND.IO` `a5b84f95b8b5` (vollständige Dekodierung, 99,9 % Codeabdeckung, `stops = 0`):
  - Einstieg & Auswahl: `0x00018`–`0x00404` (nur `ok`/`exit` und Warengitter `0..5`)
  - Kaufablauf & Zahlung: `0x00405`–`0x00600`
  - Gold-Subtraktion: `L_00603` (`0x00603`–`0x00692`)
  - Inventar- & Stapelablage: `L_00693` (`0x00693`–`0x00774`), `L_00775` (`0x00775`–`0x0083f`)
  - Händler-Sortimentstabelle: `L_00840` (`0x00840`–`0x0129c`, Selektoren `1..17`, `7`/`8` leer)
- **Kit-Stand:** `f2a77b9` (`workbench/playable-slice`):
  - `src/lib/ishar/original-commerce.ts` (`receiveOriginalPurchase`, Z. 21–45)
  - `src/lib/ishar/original-merchants.ts` (`subtractOriginalPrice`, Z. 39–43)
- **Save-Offsets (Ishar 2, `known`):**
  - Gold-Tausender `T2d68[c]`: `1006 + 2c` (BE16), Gold-Einer `T2d80[c]`: `1026 + 2c` (BE16)
  - Inventarslot `s` von Figur `c` (`T2d8e[c][s]`): `1036 + 30c + 2s` (BE16)
  - Klasse `T2e9e[c]`: `1276 + c` (Byte, `−1`/`255` = leer)
  - Stapelzähler `T4bd4[c][j]` (`j = code + 59`): `7629 + 20c + j` (Byte)

---

## 1. Kein Verkaufspfad in Ishar 2 (`known`)
`MARCHAND.IO` (`a5b84f95b8b5`) besitzt **keinen Verkaufspfad**:
- Es gibt keine Gold-Gutschrift (alle Zugriffe auf `0x2d68`/`0x2d80` liegen ausschließlich in der Kaufprüfung `0x004d4` und der Kaufabbuchung `0x0059e`–`0x005c0`).
- Es gibt keine Item-Entnahme aus Inventar, Hand oder Cursor und keinen Verkaufs-Button (nur `ok`/`exit` bei `0x000c6`/`0x000d5`).
- Alle Verkaufspunkt-Fragen (Verkaufspreis, Gutschrift-Übertrag, Entnahme, Rüstung/`−125` beim Verkauf) entfallen daher im Original.

---

## 2. Preisberechnung beim Kauf (`L_00840`, `0x00840`–`0x0129c`, `known`)
- Jeder Händler-Selektor (`odirb(0x0c) ∈ {1..17}`, `0x00884`) füllt bis zu 6 statische Warenplätze `0..5` in `dirti(0x28)[slot][0..3]`:
  - Feld `0`: `objectCode` (alle Originalwaren liegen in `−116..−14`, inkl. Waffen `−116..−90`, Rüstungen `−89..−61`, Stapel `−57..−49`, sonstige `−41..−14`).
  - Feld `1`: Preis-Tausender (`PT`, ganzzahlig `≥ 0`).
  - Feld `2`: Preis-Einer (`PE`, `0..999`).
  - Feld `3`: Bündelmenge (`qty`, Standard `1` bei `0x00869`, bei Stapelbündeln größer `1`).
- **Keine Modifikatoren, keine Rundung:** Weder Charisma noch Shop-Typ, Klasse oder Stückzahl verändern den Tabellenpreis.
- **Unbegrenzter Bestand:** Der Kaufpfad schreibt nicht zurück in `dirti(0x28)`.

---

## 3. Gold-Abbuchung (`0x004b8`–`0x005c0`, `L_00603`, `known`)
- **Einzelzahler:** Es zahlt **ausschließlich** die angeklickte Empfängerfigur `c = x div 64` (`0x004b8`). Anders als in `TAVERNE.IO` gibt es **keinen** Mehrfiguren-/Zwei-Pass-Durchgang.
- **Prüfung (`0x004d4`):** Reicht das Gold von Figur `c` nicht (`PT > T[c]` oder `PT == T[c] && PE > E[c]`), folgt Meldung `−21` (`0x00513`) und Rücksprung zur Empfängerwahl (`L_00477`).
- **Subtraktion & Borgen (`L_00603`, `0x00603`–`0x00692`):**
  - `E = E[c] − PE`, `T = T[c] − PT` (`0x00614`/`0x00619`).
  - Falls `E < 0` (`0x0061e`): Borgen aus den Tausendern (`0x0062a`–`0x0065d`, `E += 1000`, `T -= 1`, identisch zu `TAVERNE L_00b6f`; setzt Division mit Abschneiden gegen 0 voraus, `suspected`).
  - Bei `E == 0` nach Modulo (`0x00647`) wird nicht zusätzlich `1` von `T` abgezogen.

---

## 4. Item-Ablage: Stapel vs. Nicht-Stapel (`L_00693`, `L_00775`, `known`)
- **Nicht-Stapel (`code ∉ [−59, −49]`):**
  - Sucht ersten freien **Rucksackslot `s ∈ [0..8]`** (`0x006d8`–`0x00712`, Handslots `9`/`10` werden nicht genutzt).
  - Gefunden: `T2d8e[c][s] = code` (`0x006ef`), setzt Erfolgsflag `dirb(0x19) = 0` (`0x0074e`).
  - Voll: `0x00714 cret` mit `dirb(0x19) = 1`.
- **Stapel (`code ∈ [−59, −49]`, `j = code + 59`):**
  - `0x00540` lädt `T4bbc[j] = qty` (Bündelmenge).
  - **Slot-Suche:** Zuerst Suche nach bestehendem `T2d8e[c][s] == code` in **Slots `0..10`** (`0x006ae`–`0x006d6`, inkl. Hand `9`/`10`). Falls nicht vorhanden, erster freier **Rucksackslot `0..8`** (`0x006dd`–`0x00712`); dort `T2d8e[c][s] = code` (`0x006ef`).
  - **Mengenbuchung (`L_00775`, `0x00775`–`0x0083f`):** Deckel `D = 20` für `−49`, sonst `D = 10` (`0x0078b`–`0x007b7`).
    - Passt komplett (`count + qty ≤ D`, `0x007bc`): `T4bd4[c][j] += qty` (`0x007de`), `T4bbc[j] = 0` (`0x007f8`).
    - Teilaufnahme (`count + qty > D`, `0x0080a`): `accepted = D − count`, `T4bbc[j] -= accepted` (`0x00820`), `T4bd4[c][j] = D` (`0x0082e`).
  - **Erfolg vs. voller Stapel (`0x0072b`):** Erfolg (`dirb(0x19) = 0`) gilt genau dann, wenn `T4bbc[j] != qty` (also `accepted ≥ 1`).
    - Bei **Teilaufnahme** (`1 ≤ accepted < qty`): **voller Bündelpreis** wird abgebucht, der Rest in `T4bbc[j]` wird bei `0x005e0` auf `0` gesetzt (**verworfen**).
    - Bei **vollem Stapel** (`count == D`, `accepted == 0`): `dirb(0x19)` bleibt `1` → Meldung `−43`, **kein Gold-Write**.
- **Kein Rüstungs-Write:** Gekaufte Items landen in `0..8` (oder erhöhen nur den Zähler eines bestehenden Handstapels); `1336 + c` und `−125` werden nie verändert.

---

## 5. Ablehnungsregeln & Persistente Write-Reihenfolge (`known`)

**Ablehnungsregeln (bei regulärem Spielstand bleiben alle Save-Bytes unverändert):**
1. **Leerer Charakterplatz** (`T2e9e[c] == −1`, `0x004c3`): stiller Rücksprung zu `L_00477`, kein Write. *(Hinweis: **kein `hp > 0`-Gate** in `MARCHAND.IO`.)*
2. **Zu wenig Gold** (`0x004d4`): Meldung `−21`, kein Write.
3. **Volles Inventar** (`0x00714`): Meldung `−43`, kein Write.
4. **Voller Stapel** (`count == D`, `0x0072b`): Meldung `−43`, kein Gold-Write. *(Theoretischer Grenzfall nur bei inkonsistentem Save mit `count == D`, aber keinem Slot für `code`: `0x006ef` hätte den Slot vor `0x0072b` bereits beschrieben.)*
5. **Abbruch** (Rechtsklick `0x0047e` oder Klick `y > 60` `0x004a7`): `L_005ca` räumt `T4bbc` und Cursor auf, kein Save-Write.

**Exakte persistente Write-Reihenfolge beim erfolgreichen Kauf:**
1. `0x006ef`: Inventarslot `1036 + 30c + 2s` (nur wenn ein neuer Rucksackslot `0..8` belegt wird).
2. `0x007de` / `0x0082e`: Stapelzähler `7629 + 20c + (code + 59)` (nur bei Stapelcode `−59..−49`).
3. `0x005b6`: Gold-Tausender `1006 + 2c`.
4. `0x005c0`: Gold-Einer `1026 + 2c`.

---

## 6. Synthetische Testfälle für Codex (`known`)

Startbasis: Figur `c = 0` belegt (`classes[0] ≠ 255`), Figur `c = 1` belegt mit Gold `(5, 0)` (bleibt in allen Fällen unverändert — Einzelzahler!).

| Fall | Startzustand Figur `c = 0` | Ware `(code, [PT, PE], qty)` | Erwarteter Endzustand |
|---|---|---|---|
| **S1: Kauf Nicht-Stapel + Borgen** | Gold `(2, 100)`, `slot[0] = 9, slot[1] = 0` | `(-61, [1, 800], 1)` | Gold `(0, 300)` (`1006 = 0, 1026 = 300`), `slot[1] = -61`. Figur `1` unverändert. |
| **S2: Kauf Waffencode `< −89`** | Gold `(1, 500)`, `slot[0] = 0` | `(-114, [1, 200], 1)` | Gold `(0, 300)`, `slot[0] = -114`. *(Deckt Kit-Abweichung in `original-commerce.ts:24` auf.)* |
| **S3: Kauf Stapel neu** | Gold `(0, 500)`, `slot[0] = 0`, `stack[-50] = 0` | `(-50, [0, 300], 5)` | Gold `(0, 200)`, `slot[0] = -50`, `stack[-50] = 5`. |
| **S4: Kauf Stapel auf Handslot + Cap-Teilaufnahme** | Gold `(0, 500)`, `slot[0..8]` voll, `slot[9] = -50`, `stack[-50] = 8` | `(-50, [0, 300], 5)` | Gold `(0, 200)` (voller Preis!), `slot[9] = -50` (kein neuer Slot), `stack[-50] = 10` (`accepted = 2`, `discarded = 3`). |
| **S5: Ablehnung zu wenig Gold** | Gold `(0, 299)` (auch wenn Figur `1` reich ist!) | `(-50, [0, 300], 5)` | Ablehnung (Meldung `−21`); **alle Save-Bytes unverändert**. |
| **S6: Ablehnung voller Stapel** | Gold `(1, 0)`, `slot[0] = -50`, `stack[-50] = 10` (bzw. `−49` bei `20`) | `(-50, [0, 300], 5)` | Ablehnung (Meldung `−43`); **alle Save-Bytes unverändert** (Gold bleibt `(1, 0)`). |
| **S7: Ablehnung volles Inventar** | Gold `(1, 0)`, `slot[0..8]` alle `≠ 0` (kein `−61` / kein `−50` in `0..10`) | `(-61, [0, 500], 1)` | Ablehnung (Meldung `−43`); **alle Save-Bytes unverändert**. |

*(Verkaufs-Testfälle entfallen, da `MARCHAND.IO` keinen Verkaufspfad enthält.)*

---

## 7. Kurzer Abgleich mit Kit `f2a77b9` (`known`)

- **`src/lib/ishar/original-commerce.ts` (`receiveOriginalPurchase`) & `original-merchants.ts` (`subtractOriginalPrice`):**
  - **Übereinstimmung:** Einzelzahler, `present`-Gate ohne `hp > 0`, Goldprüfung + Borgen, Slot-Suche (`0..10` für bestehenden Stapel, `0..8` für frei), Cap `20`/`10`, Ablehnung bei vollem Stapel/Inventar ohne Goldabbuchung, voller Bündelpreis bei Teilaufnahme mit Rest-Verwurf, Write-Reihenfolge (Slot → Stapel → Tausender → Einer), kein Verkaufspfad.
  - **Konkrete Abweichung (`original-commerce.ts:24` ↔ `MARCHAND.IO L_00840`):** Z. 24 lehnt `purchase.objectCode < -89` mit Exception ab (`Ungültige Originalware`). `MARCHAND.IO` verkauft jedoch regulär Waffencodes bis **`−116`** (`−116..−90`). **Empfehlung:** Schranke in `original-commerce.ts:24` auf `purchase.objectCode < -116` erweitern (und `slot`-Write in Z. 39 optional bei bestehendem Stapel überspringen).

## Offene Punkte
- **Andere Händler-/Sonderskripte (`unknown`):** Hier wurde ausschließlich `MARCHAND.IO` (`a5b84f95b8b5`) geprüft; ob ein anderes Skript (z. B. `MARIN.IO` oder ein NPC-Dialog) eigene Handels- oder Goldgutschrift-Pfade hat, lag außerhalb des Pakets.
- **Unnormiertes Gold (`E[c] ≥ 1000`) im Save:** `MARCHAND.IO` normiert `E[c]` nicht (`original-merchants.ts:40` lehnt `>= 1000` konservativ ab).

Keine Original-SAV-Werte, Originalbytes, Dumps, Namen, Box- oder Backup-Pfade in diesem Bericht.
