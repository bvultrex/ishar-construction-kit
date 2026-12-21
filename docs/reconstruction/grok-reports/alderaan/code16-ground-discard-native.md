# Ishar 2: Code 16 Bodenablage, Hitbox und zweistufiges Verwerfen nativ abgenommen

Stand: 2026-12-21, Kit-Stand `f2a77b9` (eigener Klon, nur gelesen, `git status` leer). Nichts committet. Kontrollierte private Save-Patches (**mit Patch**), nur auf einer privaten Arbeitskopie.

## Ausgangspunkt und Kit-Stand (`f2a77b9`)

Im Kit-Stand `f2a77b9` bildet `original-hand-runtime.ts` den Effekt-Konverter für Code `16` (`FRISE 0x03046..0x03150`, `Save 10..13`) ab. Die Bodenablage-/Aufnahme-Runtime (`original-ground-runtime.ts`) ist in `f2a77b9` noch auf Code `9` und Gold `10` beschränkt; weder die Code-16-Bodenablage (`352/552/752/8055`), noch die Code-16-Hitbox (`CONT1`, Tiefe 0, Mitte), noch das zweistufige Verwerfen (`FRISE 0x03a31`) sind dort bereits integriert.

Ziel dieses Laufs war die native Gegenprüfung im Originalspiel für:
1. **(a)** Code `16` Bodenablage, Reload-Stabilität, Erhalt von `Save 10/12`, exakte **Hitbox-Kanten** (insbesondere linker Rand und unterer Rand am HUD) sowie Aufnahme + Reload,
2. **(b)** **zweistufiges Verwerfen (`FRISE 0x03a31`)** bei `Save 10/12 ≠ 0` (Zwischenstand nach Klick 1, Endstand nach Klick 2, Reload).

## Methode und kontrollierte Patches

- Basis ist ein vorhandener `CONT1`-Save vor einer begehbaren Frontzelle (**SW-C16-1**).
- Mit kontrollierten Patches (**mit Patch**) wurden identische Vorher-Saves für Teil (a) und Teil (b) erstellt (**SW-C16-2**): `Save 10..11 = 11` (`0x4c38`), `Save 12..13 = 10` (`0x4c3a`), Code `16` im freien Handplatz 10 von Charakterplatz 0 (`1057 = 16`).
- Alle Schritte wurden in einer eigenen Emulator-Instanz (Original-EXE, Deutsch, kein Kampf) gespielt, unter neuen reinen Buchstaben-Savenamen gespeichert und nach vollständigem Emulator-Neustart neu geladen.

## Ergebnisse

### Teil (a): Code 16 Bodenablage, Reload, Hitbox-Kanten & Aufnahme (mit Patch)

1. **Bodenablage & Erhalt von `Save 10/12` (**SW-C16-3..4**):**
   - Nach Ablegen von Code `16` auf die `CONT1`-Frontzelle werden exakt die vier Weltobjekt-Bytes geschrieben: `352`, `552`, `752` (`= 1`) und `8055` (`= Blickrichtung`); Handplatz `1057` wird genullt.
   - **`Save 10..13` (`0x4c38 = 11`, `0x4c3a = 10`) bleibt vollständig unverändert.**
   - **Save/Reload-Stabilität:** Nach vollständigem Neustart und Reload bleibt Code `16` sichtbar auf dem Boden; der Reload-Diff enthält nur 3 Uhr-Bytes (`45, 48, 49`) und 8 bekannte Akteur-Neuwürfelungs-Bytes.
2. **Exakte native Hitbox-Kanten auf `CONT1` (Tiefe 0, Mitte — **SW-C16-5**):**

| Kante | Prüfkoordinaten `(x, y)` | Natives Ergebnis | Befund |
|---|---|---|---|
| **Links** (`y = 120`) | `(118, 120)`, `(119, 120)` → **`(120, 120)`**, `(121, 120)` | `118`: MISS, `119`: **MISS**, **`120`: HIT**, `121`: HIT | Linke Kante liegt bei **`x = 120`** (1 px enger als theoretisches `119`). |
| **Rechts** (`y = 120`) | **`(139, 120)`** → `(140, 120)` | **`139`: HIT**, `140`: MISS | Rechte Kante liegt exakt bei **`x = 139`**. |
| **Oben** (`x = 128`) | `(128, 105)` → **`(128, 106)`** | `105`: MISS, **`106`: HIT** | Obere Kante liegt exakt bei **`y = 106`**. |
| **Unten** (`x = 128`) | **`(128, 125)`**, **`(128, 126)`** → `(128, 127)`, `(128, 130..133)` | **`125..126`: HIT**, **`127`: MISS**, `130..133`: MISS | Untere Kante liegt bei **`y = 126`** (HUD-Leiste schneidet ab `y = 127` ab; 6 px kürzer als unbeschnittenes `132`). |

   - **Gemessenes geschlossenes Trefferrechteck:** **`x = 120..139` (Breite 20) × `y = 106..126` (Höhe 21)**.
3. **Aufnahme & Reload (**SW-C16-6**):**
   - Aufnahme von Code `16` vom Boden und Übergabe an Charakterplatz 0 nullt `352`, `552`, `752`, lässt `8055` unverändert, schreibt `16` in den ersten freien Rucksackplatz (`1036..1037`) und lässt **`Save 10..13` (`11, 10`) unverändert**.
   - **Save/Reload-Stabilität:** Nach vollständigem Neustart und Reload enthält der Diff nur 3 Uhr-Bytes (`45, 48, 49`) + 19 Akteur-Bytes.

### Teil (b): Zweistufiges Verwerfen (`FRISE 0x03a31`) bei `Save 10/12 ≠ 0` (mit Patch)

Im Charakterbogen liegt das Mülleimer-Icon bei `(244, 92)` (`FRISE 0x02ae3..0x02afb → L_03a01`):

1. **1. Klick auf das Mülleimer-Icon (**SW-C16-7**):**
   - **Code `16` bleibt am Cursor** (Cursor wird nicht geleert; das Cursor-Sprite wechselt sichtbar vom gefüllten zum leeren Kessel).
   - Zum persistenten Nachweis des Zwischenstands wurde Code `16` kurz in den freien Handplatz 10 zurückgelegt und gespeichert: Der Byte-Diff zeigt exakt **`11: 11 → 0` (`0x4c38 = 0`)** und **`13: 10 → 0` (`0x4c3a = 0`)**, während **`1057 = 16`** erhalten bleibt (`0` Akteur-Bytes).
2. **2. Klick auf das Mülleimer-Icon (**SW-C16-8..9**):**
   - Nach erneutem Aufnehmen und 2. Klick auf `(244, 92)` wird der **Cursor geleert** (normaler Pfeil); Code `16` ist vollständig verworfen (`1057: 16 → 0`, `0` Akteur-Bytes).
   - **Save/Reload-Stabilität:** Nach vollständigem Neustart und Reload enthält der Diff ausschließlich 3 Uhr-Bytes (`45, 48, 49`), `0` Akteur-Bytes.

## Relevante Offsets und Labels

| SAV-Offset | MAIN-Adresse | Bedeutung | Label |
|---|---|---|---|
| `10..11`, `12..13` | `0x4c38`, `0x4c3a` | Effekt-Speicher von Code `16`; bei Bodenablage/Aufnahme erhalten, beim 1. Verwerfen-Klick (`FRISE 0x03a31`) genullt | `known` |
| `45`, `48`, `49` | `0x4fc6`, `0x4fca` | Spieluhr (Stunde, Tick) | `known` |
| `352`, `552`, `752`, `8055` | `T2aba/T2b84/T2c4e/T50c8[16]` | Boden-Zeile, -Spalte, -Karte und Blickrichtung von Code `16` (`8055` bei Aufnahme nicht genullt) | `known` |
| `1036..1037` | `0x2d8e` (c0, Slot 0) | Erster freier Rucksackplatz (nimmt Code `16` bei Porträt-Übergabe auf) | `known` |
| `1056..1057` | `0x2d8e` (c0, Hand 10) | Handplatz 10 (Quelle mit Patch; nach Bodenablage bzw. 2. Verwerfen-Klick auf `0`) | `known` |
| `2700..7400` (einzelne Bytes) | Akteurbereich (`EDPLT`) | Bekannte Akteur-Neuwürfelung beim Laden (`0` bis `19` Bytes je Lauf) | `known` (Mechanismus) |

## Vergleich zum Kit-Stand `f2a77b9`

- **Status in `f2a77b9`:** `original-ground-runtime.ts` unterstützt bislang nur Code `9` und Gold `10`; Code-16-Bodenablage/-Hitbox sowie `FRISE 0x03a31`-Verwerfen fehlen dort noch (nur der Hand-Effektkonverter ist in `original-hand-runtime.ts` umgesetzt).
- **Wichtige Korrektur für die künftige Kit-Anbindung:** Gegenüber dem theoretisch erwarteten Rechteck `x = 119..139, y = 106..132` ergab die native Messung auf `CONT1` (Tiefe 0, Mitte) das engere Rechteck **`x = 120..139, y = 106..126`** (`x = 119` ist ein Fehlklick; die HUD-Leiste schneidet die Trefferfläche ab `y = 127` ab).
- **Bodenablage, Erhalt von `Save 10/12` und zweistufiges Verwerfen (`FRISE 0x03a31`):** vollständig nativ bestätigt und mit dem Original-Listing konsistent.

## Prüfungen und Regeln

- Originale vorher = nachher (alle 311 Dateien hash-identisch), `CONT1`–`CONT7` unverändert.
- Kit-Klon unverändert auf `f2a77b9`, `git status` leer, nichts committet.
- Nur eigene Emulator-Instanz genutzt und sauber beendet, kein Kampf, keine Kerndateien geändert.
- Öffentlicher Bericht ohne Save-Werte, ohne Original-Bytes, ohne Palettenwerte, ohne Namen und ohne Box-Pfade.
