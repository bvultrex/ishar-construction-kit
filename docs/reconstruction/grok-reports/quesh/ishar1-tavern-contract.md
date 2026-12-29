# Ishar 1 — Tavernenvertrag (statisch)

Stand: 2026-12-29 (Europe/Berlin). Rein statisch. SAV-Schreibsperre: keine Ishar-1-Save-Datei geschrieben oder geändert, keine Save-schreibenden Läufe, Originale unverändert. Keine native Abnahme. Keine Original-NPC-Stammdaten, Preistabellen oder Texte; alle Werte in den Testfällen sind synthetisch.

Evidenzstufen: **known** = im Listing gelesen; **suspected** = abgeleitet, nicht geschlossen; **unknown** = offen.

## 0. Skripte und Quellen

| Datei | SHA-256-Präfix | Rolle |
|---|---|---|
| `ITAVERNE.IO` | `f3bed78c5fb9` | Taverne: Menü, Zuhören, Essen, Rasten, Nacht-Ereignis, Rekrutierungsliste (99,6 % decodiert) |
| `MAIN.IO` | `27c5834de005` | Gebäude-Dispatch, Tavernen-Ortstabelle `0x3f94`, Save-Writer |
| `FRISE.IO` | `3bd158963fda` | Rekrutierung (Signal `24`), Entlassen (`L_0176c`), Slot-Räumung (`L_00a37`/`L_00a76`) |
| `BUSTE.IO` | `883f807a2b3b` | Porträt-Redraw (Signal `22`), 0 Save-Writes |

Im lokalen Originalverzeichnis existiert nur `ITAVERNE.IO`, keine separate `TAVERNE.IO`.

Save-Zuordnung (aus dem MAIN-Save-Writer abgeleitet, **known**):

| RAM | Save | Breite | Bedeutung |
|---|---|---|---|
| `0x41e4` | `20` | BE16 | Sonder-Flag (NPC 27) |
| `0x1542[c]` | `468 + 2c` | BE16 | HP |
| `0x154e[c]` | `478 + 2c` | BE16 | Gold-Tausender |
| `0x155a[c]` | `488 + 2c` | BE16 | maxHP |
| `0x1568[c][k]` | `498 + 26c + 2k` | BE16 | Inventar |
| `0x1664[c]` | `728 + c` | Byte | Klasse (`-1` / `255` = leer) |
| `0x16b4[c]` | `768 + c` | Byte | Energie / Mental |
| `0x16bc[c]` | `773 + c` | Byte | Sättigung |
| `0x1b22[n]` | `1728 + 2n` | BE16 | Welt-NPC-HP |
| `0x364c[r][col]` | `3758 + 5r + col` | Byte | Formationsraster (`c + 1`, `0` = leer) |
| `0x3770[c]` | `3993 + 2c` | BE16 | Gold-Einheiten (`0..999`) |
| `0x377e[i][j]` | `4003 + 5i + j` | Byte (s8) | Beziehungsmatrix |
| `0x3908[c]` | `4028 + c` | Byte (s8) | NPC-ID (`-1` = leer) |
| `0x3f18[t][p]` | `5046 + 8t + p` | Byte (s8) | Tavernen-Kandidatenpool (`15 × 8`, `-1` = leer) |

Preis/Restschuld `0x3f10`/`0x3f12` und Rekrutierungs-Flag `0x3ead` sind transient.

## 1. Einstieg und Gates

**Einstieg (known).** MAIN-Ereignis `17` (`0x00330` → `0x003b5`) speichert den Scanwert in `0x425b` und startet `L_03542`. Bei `0x425b == 1` (`0x036c6`) sucht MAIN in der Ortstabelle `0x3f94` (Zeilen `0..14`, Vergleich von Zone, X und Y) die Tavernennummer `t` nach `0x425c` und übergibt sie in `dirb 0x0c` (`0x037e3`/`0x037f6`). MAIN lädt `ITAVERNE.IO` bei `0x4232 != 0`, sonst `taverne.IO`. Bei fehlendem Tabellentreffer bleibt der vorige Wert in `0x425c` erhalten (**suspected**). MAIN setzt `0x399e = 1` (`0x037ff`).

**Hauptmenü (known).** `ITAVERNE.IO L_0006f`–`0x00136`:
- `62 < y < 72` (`0x0006f`): `dirb 0x18 = (x / 80) + 1` → Aktionen `1..4`.
- `74 < y < 101` und `277 < x < 299` (`0x000bb`): `dirb 0x18 = -1` (Verlassen).
- Auslösung `0x000fa`: Linksklick `0x007a == 1`, `dirb 0x18 != 0`, leerer Cursor `0x1506 == 0`, Charakterbogen zu `0x137f == 0`.
- `cswitch2 0x00120`: `-1` Verlassen (`L_00b91`, `0x007b = 1`), `1` Zuhören (`0x0013e`), `2` Essen (`L_00168`), `3` Rasten (`L_00168`), `4` Rekrutieren (`L_008bb`).

**Zahler-Gate (known).** Alle Slots `c = 0..4` mit Klasse `0x1664[c] != -1` zählen mit und zahlen mit — **kein `HP > 0`-Gate** bei der Bezahlung. Tote besetzte Slots werden einbezogen.

**Ablehnungen ohne Save-Writes (known):**
- Gruppensumme `< Preis` (`0x0021f`) → Meldung `-21`, `cret`, 0 Writes.
- In der Bestätigung (`L_002a2`–`0x003c7`): Rechtsklick (`0x0034e`) oder Wahl `2` (`0x003af`) → `cret`, 0 Writes; Wahl `-1` (`0x0039b`) → Verlassen `L_00b91`, 0 Writes.
- Rekrutieren: Abbruch, `live_count >= 5`, oder Abstimmung `yes < no` → 0 Writes.

## 2. Essen und Rasten (`L_00168`)

### 2.1 Preisformel

**known.** Mit Tavernenparameter `t = dirb 0x0c`:
- **Essen (`dirb 0x18 == 2`, `0x00194`):** `P = 500 + 40 · t`
- **Rasten (`dirb 0x18 == 3`, `0x0017f`):** `P = 900 + 80 · t`

Aufteilung in `(0x3f12, 0x3f10)` (`0x001a5`–`0x001ca`):
- Bei `P > 1000`: `0x3f12 = 1`, `0x3f10 = P − 1000`.
- Sonst: `0x3f12 = 0`, `0x3f10 = P`.
- Grenzwert-Quirk (**known**): `1000` wird höchstens einmal abgezogen; bei `t = 14` (`P = 2020`) entsteht das nicht-kanonische Paar `(1, 1020)`.

### 2.2 Zahlung (`0x001d0`–`0x005cd`, `L_00ab0`, `L_00ade`, `L_00b6e`)

**known.**
1. **Prüfung (`0x001e4`–`0x0023a`):** Summiert Gold aller Slots mit `Klasse != -1` per `L_00ab0` (Übertrag ab `> 999`) und zählt `n` in `dirb 0x17`. Reicht die Summe nicht → Meldung `-21`, 0 Writes.
2. **Bestätigung (`0x0024d`–`0x003c7`):** Meldung `-20` (Essen) bzw. `-24` (Rasten), Auswahl Bestätigen (`1`) / Abbruch (`2` oder Rechtsklick) / Verlassen (`-1`).
3. **Anteil (`0x0043e`–`0x00458`, `L_00b6e`):** `share = P div n` (Tausender und Einheiten).
4. **Durchgang 1 (`L_00462`–`0x00519`):** Für `c = 0..4` mit `Klasse != -1`: zieht `share` per `L_00ade` ab (gleiche Borg-Logik über `1000` wie im Händler; Abschneiden der Division gegen 0 **suspected**). Reicht das Gold von `c` nicht (`dirb 0x16 != 0`), wird `c` auf `(0, 0)` gesetzt und die Restschuld `(0x3f12, 0x3f10)` sinkt um das bisherige Gold von `c`; sonst sinkt die Restschuld um `share`.
5. **Durchgang 2 (`L_00526`–`0x005cd`):** Für `c = 0..4` mit `Klasse != -1`: versucht, die gesamte Restschuld abzubuchen. Reicht das Gold von `c`, zahlt `c` den Rest und Durchgang 2 endet (`0x005bc` → `L_005d0`); sonst wird `c` auf `(0, 0)` gesetzt und die Restschuld entsprechend gemindert.

Netto sinkt das Gruppengold um genau `P`.

### 2.3 Effekte auf Figuren und Uhr

Effekt-Gate: nur Slots `c = 0..4` mit **`HP 0x1542[c] > 0`** (**known**).

- **Essen (`0x005d3`–`0x00642`, known):**
  - Sättigung `Save 773+c`: wenn `> 60` → `100`; sonst `+40`, geklemmt auf `100`.
  - Keine Änderung an HP, Energie/Mental oder Inventar. Kein Nacht-Ereignis.
- **Rasten (`0x00646`–`0x006e4`, known):**
  - Sättigung `Save 773+c`: `+15`, geklemmt auf `100`.
  - Energie/Mental `Save 768+c`: wenn `> 50` → `100`; sonst `+50`, geklemmt auf `100`.
  - HP `Save 468+2c`: `+= (maxHP − HP) div 5` (`0x006bd`).
- **Uhr / Tag / Tick (`known`):** Weder `ITAVERNE.IO` noch `MAIN.IO L_03a12` schreiben ein Zeit-, Stunden-, Tag- oder Tick-Feld. Essen und Rasten rücken in Ishar 1 keine Uhr vor.

### 2.4 Nacht-Ereignis nach Rasten (`0x006e7`–`0x008ba`)

**known.** Läuft nur nach Rasten, nicht nach Essen:
1. **Deserteurwahl `d` (`dirb 0x19`):**
   - Mit `rnd(3) == 0` (`0x006e7`): erster Slot `0..4` mit `NPC-ID 0x3908` in `{21, 28, 15, 10}`.
   - Sonst (und falls keiner gefunden): erster Slot `i` mit `NPC-ID != -1`, für den **kein** anderer Slot `j != i` (`NPC-ID != -1`) Beziehung `Save 4003 + 5i + j > -2` hat (`0x00746`–`0x007ba`).
   - Kein Treffer → `cret` (`0x007bc`).
2. **Allein-Prüfung (`0x007bd`–`0x007fe`):** Gibt es keinen anderen Slot mit `NPC-ID != -1`, sofort `cret`, keine Writes.
3. **Diebstahl (`0x007ff`–`0x0086d`):** Jeder andere Slot `j != d` (`NPC-ID != -1`) verliert den **ersten** Rucksack-Slot `k ∈ 0..8` mit `-57 < Code < -19` (`Save 498 + 26j + 2k → 0`).
4. **Deserteur-Writes (`0x00879`–`0x0088d`):** `Save 728+d = 1` (Klasse), `Save 468+2d = 0` (HP), `Save 4028+d = -1` (NPC-ID). Gold des Deserteurs bleibt hier noch stehen. Signal `22` an `BUSTE.IO` (`0x0089d`, reiner Redraw, 0 Save-Writes), Meldung `-29`.
5. **Nachlaufende Slot-Räumung (`FRISE.IO L_00a37`, known):** Da `MAIN` in Gebäuden `0x399e = 1` setzt, führt `FRISE.IO 0x009d7` `L_00a37` aus. Weil `HP <= 0` und `Klasse == 1 != -1`, ruft `0x00a56` `L_00a76` auf: setzt `HP = 0`, `NPC-ID = -1`, `Klasse = -1`, `Gold = (0, 0)` und über `L_06dbe` die Status-Timer sowie die Rasterzelle in `Save 3758` auf `0`.

### 2.5 Persistente Write-Reihenfolge

**known.**
1. Gold-Tausender/Einheiten je Zahler in Durchgang 1 (`0x004ba`/`0x004c4` oder `0x004d2`/`0x004dc`), dann Durchgang 2 (`0x00580`/`0x0058a` oder `0x005a8`/`0x005b2`).
2. Bei Essen: `Save 773+c` für `c = 0..4`.
3. Bei Rasten: je `c = 0..4` nacheinander `Save 773+c` (`0x0065a`/`0x00673`), `Save 768+c` (`0x0068c`/`0x0069a`/`0x006b3`), `Save 468+2c` (`0x006bd`).
4. Falls Nacht-Ereignis greift: gestohlene Rucksack-Slots `Save 498+26j+2k` (`0x00840`), dann `Save 728+d = 1` (`0x00879`), `Save 468+2d = 0` (`0x00883`), `Save 4028+d = -1` (`0x0088d`).

## 3. Zuhören, Rekrutieren, Entlassen

### 3.1 Zuhören (`dirb 0x18 == 1`, `0x0013e`)

**known.** Startet Text-Entität `0x002f` mit Meldungsnummer `100 + t` und wartet (`csleep`). **0 Save-Writes.**

### 3.2 Rekrutieren (`ITAVERNE.IO L_008bb` + `FRISE.IO L_00080` → `L_0100d`)

**known.**
- **Pool:** `0x3f18`, **Save `5046`**, `120` Bytes (`15` Tavernen × `8` Plätze, Stride `8`, 1 Byte/Platz, `-1` = leer).
- **Kostenlos:** kein Goldabzug; aufgenommener Begleiter bringt seine NPC-Stammdaten inkl. Gold mit.
- **Auswahl (`0x0099e`–`0x00a39`):** Klick im Raster (`y > 74`, `x < 257`, `p = (x − 1) / 64`, `+4` bei `y < 136`) auf belegten Platz `p` (`Save 5046 + 8t + p != -1`) sendet Signal `24` mit `cand` an `FRISE.IO` (`0x00a29`), zuvor `0x3ead = 0` (`0x0094b`). (Hinweis: Die Vorabprüfung `0x008c6`–`0x008f1` setzt `dirb 0x15`, das bei `0x00951` ungenutzt überschrieben wird.)
- **FRISE-Ablauf (`0x0006e` → `L_00080` → `L_0100d` → `L_01148` → `L_011d6`):**
  1. Vorschau + Bestätigung (`L_01148`); Abbruch → 0 Writes.
  2. **Voll-Gate (`0x01287`):** zählt `live_count` (`Klasse != -1 && HP > 0`). Bei `live_count >= 5` → Ablehnung (`L_0166d`), 0 Writes.
  3. **Abstimmung (`0x011e8`–`0x01327`):** Jedes lebende Mitglied `j` stimmt mit
     `v_j = 0x379c[cls_j][0x1e76[n]] − 2 + 2 · 0x3eb2[0x166c_j − 1][0x1ebe[n] − 1] − |0x16cc_j − 0x206e[n]|`.
     `v > 0` Ja, `v == 0` Enthaltung, `v < 0` Nein. Angenommen bei **`yes >= no`** (`0x01327`), sonst Ablehnung (`L_0161d`), 0 Writes. Danach Endbestätigung `L_0133b`.
  4. **Ziel-Slot (`0x013d8`):** erster Slot `s ∈ 0..4` mit **`HP == 0`** (leerer **oder toter** Slot wird überschrieben).
  5. **Writes:** `L_03543` kopiert Werte/Gold/Inventar/Zauber und setzt `Mental = 100`; `0x01413` `Save 4028+s = n`; `0x0142e` `Save 1728+2n = 0`; `0x0149f`/`0x014b9` symmetrische Beziehung `Save 4003` (Quirk: ohne `−1` auf `0x166c`); `0x01550` Raster `Save 3758` (Zeilen `4 → 0`, Spalten `0 → 4`); bei `n != 27` `0x3ead = 1` (`0x015c2`/`0x015df`).
- **Pool-Austrag (`ITAVERNE.IO 0x00a3a`–`0x00a8b`):** Bei `0x3ead != 0` schreibt `0x00a4d` `Save 5046 + 8t + p = -1`. Die Schleife endet, wenn kein Slot mehr `Klasse == -1` hat.

### 3.3 Entlassen (`FRISE.IO L_0176c`)

**known.** `ITAVERNE.IO` hat keinen eigenen Entlassen-Pfad; Entlassen erfolgt global über das Aktionsmenü in `FRISE.IO` (Fall `4`, `L_0176c`):
- **Gates (`0x01787`–`0x017b1`):** Ziel `t != -1`, `Klasse != -1`, `HP > 0`, `t != Akteur`. Sonst 0 Writes.
- **Abstimmung (`0x017ce`–`0x018b9`):** Alle lebenden `j != t` stimmen mit `Save 4003 + 5j + t`: **`< 0` = Ja** (`0x01867`), `== 0` = Enthaltung, `> 0` = Nein. Angenommen bei **`yes >= no`** (`0x018b1`) und Endbestätigung `L_018c5`. Sonst 0 Writes.
- **Writes (`0x0195a`–`0x01980`, `L_00a76` + `L_06dbe`):** `HP = 0`, `NPC-ID = -1`, `Klasse = -1`, `Gold = (0, 0)`, Status-Timer `= 0`, Rasterzelle `= 0`; bei `n == 27` `Save 20 = 2`. Inventar und Stapelzähler werden in `L_00a76`/`L_06dbe` nicht geleert.

## 4. Abgleich mit dem früheren Ishar-1-Vertrag

Die älteren Verträge wurden nicht geändert. Gegen den Bytecode ergibt sich:

| Punkt dort | Befund | Stufe |
|---|---|---|
| Einstieg `0x3f94`, Preisformeln `500+40t` / `900+80t`, Zwei-Pass-Zahlung, Sättigung/Mental/HP, Desertion + Diebstahl, Pool `0x3f18` | bestätigt | known |
| Menü-Mapping auf `dirb 0x18` „in another entity, unknown“ | **korrigiert:** liegt direkt in `ITAVERNE.IO` `0x0006f`–`0x000f9` (`(x / 80) + 1` bei `62 < y < 72`, Exit bei `74 < y < 101`, `277 < x < 299`) | known |
| „unknown whether MAIN advances a clock“ | **geschlossen:** weder `ITAVERNE.IO` noch `MAIN.IO L_03a12` rücken eine Uhr vor | known |
| Desertion `0x1664 = 1` „meaning unknown“ | **geschlossen:** triggert `FRISE.IO L_00a37` → `L_00a76` (Räumung von Klasse, Gold, Status und Raster) | known |
| Rekrutierungs-Link „message 24 → FRISE L_0133b suspected“ | **geschlossen:** `FRISE.IO 0x0006e` → `L_00080` → `L_0100d` → `L_01148` → `L_011d6` (Abstimmung) → `L_0133b` (Endbestätigung) | known |
| Entlassen-Stimmwert `v_j = rel[j][t]` ohne Vorzeichenhinweis | **präzisiert:** in `FRISE.IO 0x01867` stimmt `rel[j][t] < 0` mit Ja (für Entlassen) | known |

## 5. Unterschiede zu Ishar 2

| Punkt | Ishar 1 (`ITAVERNE.IO`) | Ishar 2 (`TAVERNE.IO`) |
|---|---|---|
| Einstieg | MAIN Ortstabelle `0x3f94` (`0x425b == 1`) | MAIN Zell-Scan `0 < \|B\| < 16`, `t = \|B\| − 1` |
| Uhr bei Rasten | kein Uhr-Write | `Save 44` (Stunde) `+= 7` |
| Save-Offsets | `468`, `478`, `728`, `768`, `773`, `3993`, `4003`, `4028`, `5046` | `996`, `1006`, `1276`, `1326`, `1026`, `7356`, `1476`, `8239` |
| Rekrutierungs-Abstimmung | Klassenmatrix `0x379c` + `2 · 0x3eb2` − `\|Δ\|` (mit `0x166c`-Quirk beim Matrix-Write) | Rassenmatrix `0x4c42 − 3 · \|Δalign\|`, Sonderregel `+10` für `51`/`52` |
| Entlassen-Abstimmung | `rel < 0` → Ja, kein Affinitäts-Malus nach Abstimmung | `10 − aff > 0` → Ja, danach Affinitäts-Malus `-10` zwischen Nein/Ja |
| Preisformeln, Zwei-Pass-Zahlung, Essen/Rasten-Effekte, `HP == 0`-Zielslot, Desertions-Trick `Klasse = 1`, Zuhören `100+t` (0 Writes) | gleich | gleich |

## 6. Kit-Abgleich `d4fa015`

**known**, nur `git show`. Keine native Abnahme.

- `src/lib/ishar/original-tavern.ts` (`feedOriginalTavernParty`, `originalTavernMealPrice`, `payOriginalTavernMeal`) prüft `isOriginalSave` (`8359` Bytes, Ishar 2) und schreibt auf Ishar-2-Offsets.
- `src/lib/ishar/original-tavern-dialogue.ts` (`originalTavernRumour`) ist auf das Ishar-2-Profil (`0..10`) gebunden.
- Eine Ishar-1-Tavernenabbildung (Essen, Rasten, Zuhören, Rekrutieren, Entlassen) ist im Kit `d4fa015` nicht vorhanden.

## 7. Synthetische Testfälle

Alle Zahlen sind synthetisch. Gold als `(Tausender, Einheiten)`.

| Fall | Start | Aktion | Erwartung |
|---|---|---|---|
| T1 Essen, Einzelzahler | `t = 0` (`P = 500`), nur `c0` belegt, HP `20`, Sättigung `50`, Gold `(1, 0)` | Essen bestätigen | Gold `(0, 500)`; `Save 773 = 90`; keine Uhr-/HP-Änderung |
| T2 Essen, Zwei-Pass + Toter | `t = 0` (`P = 500`), `c0` lebend Gold `(0, 100)` Sätt. `70`, `c1` tot (`HP 0, Klasse != -1`) Gold `(0, 600)` Sätt. `10` | Essen bestätigen | `n = 2`, `share = 250`: `c0 → (0, 0)`, `c1 → (0, 200)`; `Save 773 = 100`; `Save 774` bleibt `10` |
| T3 Zu wenig Gold | `t = 1` (`P = 540`), Summe `(0, 539)` | Essen wählen | Meldung `-21`; 0 Save-Writes |
| T4 Abbruch | `t = 0`, genug Gold | Essen wählen, dann Rechtsklick | 0 Save-Writes |
| T5 Rasten ohne Deserteur | `t = 2` (`P = 1060`), 2 lebende Figuren mit `rel > -2`, keine Sonder-IDs, `c0`: HP `10/25`, Mental `40`, Sätt. `90`, Gold `(2, 0)` | Rasten bestätigen | Gold-Summe `−1060`; `c0`: Sätt. `100`, Mental `90`, HP `13`; kein Zeit-Write |
| T6 Rasten, Desertion + Diebstahl | 2 Figuren, `c1` hat keine `rel > -2` zu `c0`, `c0` trägt Code `-30` in Slot `0` | Rasten bestätigen | `c0` Slot `0 → 0`; `c1`: `Save 729 = 1`, `HP = 0`, `NPC = -1`; beim `FRISE`-Durchlauf `Klasse = -1`, `Gold = 0`, Rasterzelle `= 0` |
| T7 Zuhören | beliebig | Aktion `1` | Meldung `100 + t`; 0 Save-Writes |
| T8 Rekrutieren angenommen | `live_count = 2`, `c2` tot (`HP = 0`), Pool-Slot `p` mit Kandidat `n`, `yes >= no` | Rekrutieren + bestätigen | `c2` (erster `HP == 0`-Slot) überschrieben; `Save 5046+8t+p = -1` (bei `n != 27`); kein Goldabzug |
| T9 Rekrutieren abgelehnt | `live_count = 5` (oder `yes < no`) | Rekrutieren | 0 Save-Writes, Pool unverändert |
| T10 Entlassen angenommen | `c0` entlässt `c1` (lebend), `rel[c0][c1] < 0` (`yes >= no`) | Entlassen + bestätigen | `c1`: `HP = 0`, `NPC = -1`, `Klasse = -1`, `Gold = (0, 0)`, Rasterzelle `= 0` |
| T11 Entlassen abgelehnt | `c0` entlässt `c1`, `rel[c0][c1] > 0` (`yes < no`) | Entlassen | 0 Save-Writes |
| T12 Grenzwert `t = 14` | `t = 14`, Rasten (`P = 2020`) | Preisnormierung `0x001a5` | transientes Paar `(1, 1020)` (nicht-kanonisch) |

## 8. Abnahmegrenzen

- Nur statische Listings und Save-Writer. Keine native Prüfung, keine Save-Änderung, keine Kit-Abnahme.
- Keine Originaltexte, Original-NPC-Werte oder Original-Preistabellen.
- Offen: Verhalten bei fehlendem Ortstabellen-Treffer in `0x3f94` (`suspected`), Divisionsrichtung beim Borgen (`suspected`), und eine nicht im Originalverzeichnis vorhandene `taverne.IO` (`unknown`).
