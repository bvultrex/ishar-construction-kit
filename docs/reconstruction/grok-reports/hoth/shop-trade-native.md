# Native Abnahme: Shop-Kauf (Ishar 2, MARCHAND.IO)

Stand: 2026-12-21 (Europe/Berlin). Native Prüfung in der originalen DOS-Ausführung von Ishar 2 gegen den statischen Vertrag `shop-trade-contract.md` (Nachtrag 65) und den Kit-Stand `f2a77b9` (`src/lib/ishar/original-commerce.ts`, `src/lib/ishar/original-merchants.ts`; privater Kit-Export).

Alle Startwerte der geprüften Spielstände sind **mit Patch** auf einer unveränderten Arbeitskopie erzeugt; Rohsaves, Screenshots und volle Hashes liegen privat. Alle 311 Originaldateien blieben vor und nach den Läufen hash-identisch (Prüfsummenliste `a7c5d2895314`, `known`).
**Hygiene:** Originaltexte der Meldungen sind durch neutrale Funktionsbeschreibungen ersetzt; konkrete Goldstände, Preise, Bündelmengen und Überschussmengen sind symbolisch verallgemeinert (`PT`/`PE`, `Artikelpreis − 1`, `voller Bündelpreis`), um keine Original-Shoppreise offenzulegen.


**Kein Gesamt-Grün** — jeder Prüfpunkt erhält ein eigenes Verdikt mit Evidenzlabel (`known` / `suspected` / `unknown`).

---

## 1. Methode & UI-Klickpunkte (`known`)

- Jeder Fall startet aus einem eigenen, neu angelegten Spielstand (`SW-S2`, `SW-S1`, `SW-S5`, `SW-S4A`, `SW-S4B`, `SW-S6`, `SW-S7`), alle Startwerte **mit Patch**.
- Nach Eintritt in den Laden: Bestätigung `ok` bei `(272, 133)`, Wahl des Warenplatzes im 3×2-Gitter (Reihe 0: `y = 64`, Reihe 1: `y = 105`; Spalten `0/1/2`: `x = 166 / 202 / 238`), Klick auf das Empfängerporträt von Figur `c` bei `(32 + 64*c, 170)`.
- Bei Ablehnungen bleibt die Ware am Cursor; Abbruch der Empfängerwahl über Klick im Bereich `y < 140` (`(100, 100)`), danach Verlassen über `EXIT (287, 60)`.
- Danach jeweils Neuspeicherung in einem neuen Slot (`SW-…N`), sofortiges Neuladen dieses Spielstands und Kontrollspeicherung (`SW-…R`) zur Prüfung der Save/Reload-Stabilität.
- Fachbereich für den Byte-Diff: Gold-Tausender (`1006 + 2c`), Gold-Einer (`1026 + 2c`), Inventar (`1036 + 30c + 2s`), Rüstung (`1336 + c`) und Stapelzähler (`7629 + 20c + (Code + 59)`). Zeit-, Bewegungs- und sonstige Laufzeitbytes bleiben außerhalb dieses Fachvergleichs.

---

## 2. Prüfergebnisse pro Fall

| Fall | Spielstände (12-Zeichen-Präfix) | Ausgangslage (alle **mit Patch**) | Natives Ergebnis & Save/Reload | Abgleich Kit `f2a77b9` | Verdikt |
|---|---|---|---|---|---|
| **S2: Waffencode `< −89`** | `SW-S2` (`3e49a01501e5`) → `SW-S2N` (`18b36ba240b3`) → `SW-S2R` (`6f36e4667eff`) | Figur `c = 0`: Startgold mit `E < PE` (Tausender ausreichend), Rucksack `0..8` frei. Figur `c = 1`: ausreichendes Gold. Kauf regulär angebotener Waffe Code `−114` auf `c = 0`. | Kauf erfolgreich: Abzug um `(PT, PE)` mit Tausender-Borgen (`T −= 1`, `E += 1000`), `slot[0] = −114` (`1036..1037`). Rüstung `1336` und andere Figuren unverändert. Reload: **0** Fachdiffs. | **Abweichung:** `receiveOriginalPurchase` wirft eine Exception wegen `objectCode < -89` in `original-commerce.ts:24`. | **Kit-Abweichung nativ bestätigt (`known`)** |
| **S1: Einzelzahler + Tausender-Borgen** | `SW-S1` (`56d96690420b`) → `SW-S1N` (`3bbcd5ceb820`) → `SW-S1R` (`03af47e418b9`) | Figur `c = 0`: ausreichendes Gold. Figur `c = 1`: Startgold mit `E < PE`, `slot[0] = 9`, `slot[1..8] = 0`. Kauf Nicht-Stapel Code `−61` auf **Figur `c = 1`**. | Kauf erfolgreich: nur `c = 1` zahlt, Abzug um `(PT, PE)` mit Tausender-Borgen (`T −= 1`, `E += 1000`), Ablage in ersten freien Slot `slot[1] = −61` (`1068..1069`). Figur `c = 0` und übrige Figuren unverändert. Reload: **0** Fachdiffs. | **Bytegleich im Fachbereich:** `ok: true, slot: 1`, keine verworfene Menge, identische 5 Bytes (`1009, 1028, 1029, 1068, 1069`). | **Bestätigt & bytegleich (`known`)** |
| **S5: Gold-Ablehnung** | `SW-S5` (`b4fe2c7a0597`) → `SW-S5N` (`1b6286d8f859`) → `SW-S5R` (`5b004d418664`) | Figur `c = 0`: Startgold = Artikelpreis − 1, `slot[0..8] = 0`. Figur `c = 1`: ausreichendes Gold (darf aber nicht einspringen). Kaufversuch Code `−61` auf `c = 0`. | Abgelehnt; Geldmangel-Meldung im Spielbild (Meldungsindex `−21` ohne Debugger `suspected`). Ware bleibt am Cursor bis Abbruch. **0 Fachwrites** auf Gold, Inventar, Rüstung, Stapel; `c = 1` unberührt. Reload: **0** Fachdiffs. | **Bytegleich im Fachbereich:** `ok: false, reason: 'insufficient-gold'`, 0 Fachwrites. | **Ablehnung & 0 Writes `known`**; Meldungsindex `−21` `suspected` |
| **S4a: Stapel-Teilaufnahme (Cap 10)** | `SW-S4A` (`8f4a125a1140`) → `SW-S4AN` (`c5da77f7a1ec`) → `SW-S4AR` (`d6fea0c801ce`) | Figur `c = 0`: Startgold mit `E < PE`, `slot[0] = −50`, Stapelzähler `7638` = `8`. Figur `c = 1`: ausreichendes Gold. Kauf Stapelbündel Code `−50` auf `c = 0`. | Teilaufnahme erfolgreich: voller Bündelpreis abgebucht (inkl. Borgen), Stapelzähler `7638`: `8 → 10` (`+2` aufgenommen, Überschuss verworfen). `slot[0]` bleibt `−50`, kein neuer Slot belegt. Reload: **0** Fachdiffs. | **Bytegleich im Fachbereich:** `ok: true, slot: 0, accepted: 2`, Überschuss verworfen, identische 4 Bytes (`1007, 1026, 1027, 7638`). | **Bestätigt & bytegleich (`known`)** |
| **S4b: Stapel-Teilaufnahme (Cap 20)** | `SW-S4B` (`07666ad7e0a2`) → `SW-S4BN` (`566a838b77dc`) → `SW-S4BR` (`a9daaaeb2965`) | Figur `c = 0`: Startgold mit `E < PE`, `slot[0] = −49`, Stapelzähler `7639` = `17`. Figur `c = 1`: ausreichendes Gold. Kauf Stapelbündel Code `−49` auf `c = 0`. | Teilaufnahme erfolgreich: voller Bündelpreis abgebucht (inkl. Borgen), Stapelzähler `7639`: `17 → 20` (`+3` aufgenommen, Überschuss verworfen). `slot[0]` bleibt `−49`, kein neuer Slot belegt. Reload: **0** Fachdiffs. | **Bytegleich im Fachbereich:** `ok: true, slot: 0, accepted: 3`, Überschuss verworfen, identische 4 Bytes (`1007, 1026, 1027, 7639`). | **Bestätigt & bytegleich (`known`)** |
| **S6: Ablehnung voller Stapel** | `SW-S6` (`a0353e41721b`) → `SW-S6N` (`0af4e849ed7d`) → `SW-S6R` (`73e31bc52de1`) | Figur `c = 0`: ausreichendes Gold, `slot[0] = −50`, Stapelzähler `7638` = `10` (am Cap 10). Kaufversuch Stapelbündel Code `−50` auf `c = 0`. | Abgelehnt; Rucksack-voll-Meldung im Spielbild (Meldungsindex `−43` ohne Debugger `suspected`). Ware bleibt am Cursor bis Abbruch. **0 Fachwrites** auf Gold, Inventar, Rüstung, Stapel. Reload: **0** Fachdiffs. | **Bytegleich im Fachbereich:** `ok: false, reason: 'full-stack'`, 0 Fachwrites. | **Ablehnung & 0 Writes `known`**; Meldungsindex `−43` `suspected` |
| **S7: Ablehnung volles Inventar** | `SW-S7` (`637269c2e070`) → `SW-S7N` (`4b9fa63dbe4d`) → `SW-S7R` (`30dff6c0f2c9`) | Figur `c = 0`: ausreichendes Gold, Rucksack `slot[0..8]` alle mit `9` belegt, Handslots `9..10` frei (`0`). Kaufversuch Nicht-Stapel Code `−61` auf `c = 0`. | Abgelehnt; Rucksack-voll-Meldung im Spielbild (Meldungsindex `−43` ohne Debugger `suspected`). Handslots `9/10` werden nicht belegt. **0 Fachwrites** auf Gold, Inventar, Rüstung, Stapel. Reload: **0** Fachdiffs. | **Bytegleich im Fachbereich:** `ok: false, reason: 'full-backpack'`, 0 Fachwrites. | **Ablehnung & 0 Writes `known`**; Meldungsindex `−43` `suspected` |

---

## 3. Zusammenfassung der Kit-Abweichungen (`f2a77b9`)

1. **Bestätigte Abweichung in `src/lib/ishar/original-commerce.ts:24` (`known`):**
   - Das Kit lehnt `purchase.objectCode < -89` mit einer Exception ab.
   - Im Original ist der Kauf regulär angebotener Waffencodes aus `−116..−90` (nativ belegt an Code `−114` in **S2**) vollständig funktionsfähig, schreibt den Code in den ersten freien Rucksackslot `0..8`, bucht Gold inklusive Tausender-Borgen ab und bleibt über Speichern und Neuladen stabil.
   - Die Schranke in `original-commerce.ts:24` sollte daher wie im Vertrag empfohlen auf `purchase.objectCode < -116` erweitert werden.
2. **Übereinstimmung in allen übrigen geprüften Punkten (`known`):**
   - Einzelzahler-Modell (inkl. `c ≠ 0` in **S1** und Verzicht auf Mitfinanzierung durch andere Figuren in **S5**), Tausender-Borgen (`E < PE`), Teilaufnahme bis Cap `10` (**S4a**) und Cap `20` (**S4b**) bei vollem Bündelpreis und Überschuss-Verwurf sowie schreibfreie Ablehnungen bei zu wenig Gold (**S5**), vollem Stapel (**S6**) und vollem Rucksack trotz freier Handslots (**S7**) stimmen im Fachbereich bytegleich überein.

---

## 4. Offene Punkte & Grenzen ohne Debugger

- **Meldungsindizes `−21` und `−43` (`suspected`):** Die sichtbaren Ablehnungsmeldungen (Geldmangel-Meldung bzw. Rucksack-voll-Meldung) sind per Spielbild belegt; die exakte Zuordnung auf die numerischen Indizes `−21` / `−43` sowie die interne RAM-Write-Reihenfolge (`Slot → Stapel → Tausender → Einer`) sind mangels DOSBox-Debugger nicht direkt im Speicher beobachtet, sondern nur über die statische Analyse gestützt.
- **Ungeprüfte Sonderfälle (`unknown`):** Bestehender Stapel ausschließlich in einem Handslot (`9` oder `10`) bei vollem Rucksack `0..8`, exakter Nullrest beim Borgen (`E == PE` und `T > PT`), Figur mit `HP ≤ 0` im Laden, leerer Charakterplatz (`class == 255`) sowie unnormiertes Startgold (`E ≥ 1000`).
- **Browserabnahme im Kit (`unknown`):** Dieser Bericht prüft die native DOS-Ausführung und den direkten Funktionsvergleich gegen `receiveOriginalPurchase` aus dem privaten Kit-Export; die UI-Abnahme im Kit-Browser war nicht Teil dieses Pakets.
