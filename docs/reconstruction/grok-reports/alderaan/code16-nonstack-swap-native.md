# Ishar 2: Nicht-Stapel-Tausch und Zweihand-Reservierung auf Handfeld mit Code 16 nativ geprüft

Stand: 2026-12-21, Kit-Stand `f2a77b9` (eigener Klon, nur gelesen, `git status` leer). Nichts committet. Kontrollierte private Save-Patches (**mit Patch**), nur auf einer privaten Arbeitskopie.

## Gegenstand und Methode

Geprüft wurde die statisch gemeldete Kit-Abweichung **D1** (und der Defensivfall **D2**) zwischen dem Originalspiel (`FRISE 0x02e20..0x03348`) und Kit-Stand `f2a77b9` (`original-hand-runtime.ts:22–30`, `original-inventory-runtime.ts:47`):

- Basis ist ein vorhandener Zwischen-Save (**SW-C16D-1**).
- Alle vier gepatchten Vorher-Saves (**mit Patch**) setzen die Effekt-Akkumulatoren auf `Save 10..11 = 123` (`0x4c38`) und `Save 12..13 = 456` (`0x4c3a`) sowie Code `16` in Handplatz 9 von Charakterplatz 0 (**SW-C16D-2, -6, -8, -10**). Als Zweihandwaffe wurde `W2 = −114` (aus `PARAM.IO`, `Feld 2 mod 10 == 2`) eingesetzt.
- Jeder Fall wurde nativ in einer eigenen Emulator-Instanz (Original-EXE, Deutsch, kein Kampf) gespielt, unter neuen reinen Buchstaben-Savenamen gespeichert, nach vollständigem Emulator-Neustart neu geladen und gegen `placeOriginalHandItem` aus Kit `f2a77b9` verglichen.

## Ergebnisse und Verdikt pro Fall (mit Patch)

| Fall | Startzustand (mit Patch) | Natives Originalverhalten | Kit `f2a77b9` (`placeOriginalHandItem`) | Verdikt |
|---|---|---|---|---|
| **T1a: Nicht-Stapel (`9`) auf Handslot mit `16`** (**SW-C16D-2..3**) | Cursor `9`; `c0` Hand 9 = `16`, Hand 10 = `0`; `Save 10/12 = (123, 456)` | **Regulärer Tausch:** `c0` Hand 9 wird `9`, Code `16` wechselt an den Cursor; **`Save 10/12` bleibt `(123, 456)`**. Reload stabil. | Schreibt `NaN → 0` nach `Save 10..11` (`123 → 0`), löscht Code `9` (`held: null`), lässt `16` im Slot. | **Abweichung D1 nativ bestätigt** |
| **T1b: Gegenrichtung (`16` auf Handslot mit `9`) & Rucksack-Tausch (`9 ↔ 16`)** (**SW-C16D-4..5**) | Hand: Cursor `16` auf `c0` Hand 9 = `9`; Rucksack: Cursor `9` auf `c0` Slot 2 = `16`; `Save 10/12 = (123, 456)` | **Regulärer Tausch** in Hand und Rucksack (`1055: 9 → 16` bzw. `1041: 16 → 9`); **`Save 10/12` bleibt `(123, 456)`**. | Lehnt Code `16` im Nicht-Stapel-Tausch ab (`transferableOriginalInventoryCode(16) === false`, `original-inventory-runtime.ts:47`). | **Originaltausch nativ bestätigt** (Kit-Unterstützung offen) |
| **T2: Zweihänder `W2 = −114` auf `16`, Gegenhand frei (`0`)** (**SW-C16D-6..7**) | Cursor `−114`; `c0` Hand 9 = `16`, Hand 10 = `0`; `Save 10/12 = (123, 456)` | **Reservierung + Tausch:** `c0` Hand 9 wird `−114`, **`c0` Hand 10 wird `−125`**, Code `16` wechselt an den Cursor; **`Save 10/12` bleibt `(123, 456)`**. Reload stabil. | Schreibt `NaN → 0` nach `Save 12..13` (`456 → 0`), löscht `W2` (`held: null`), setzt **kein** `−125`, lässt `16` im Slot. | **Abweichung D1 nativ bestätigt** |
| **T3a: Zweihänder `W2 = −114` auf `16`, Gegenhand belegt (`9`)** (**SW-C16D-8..9**) | Cursor `−114`; `c0` Hand 9 = `16`, Hand 10 = `9`; `Save 10/12 = (123, 456)` | **Abbruch (blockiert):** `W2 = −114` bleibt am Cursor; `c0` bleibt `(16, 9)`; **`Save 10/12` bleibt `(123, 456)`** (`0` Inventar-Diff-Bytes). Reload stabil. | Bricht nicht ab, sondern schreibt `0` nach `Save 12..13` (`456 → 0`) und löscht `W2` (`held: null`). | **Abweichung D1 nativ bestätigt** |
| **T4 (Defensivfall D2): Inkonsistenter Start `c0 = (16, −125)`, Stapel `−57 × 3` auf `16`** (**SW-C16D-10..11**) | Cursor `−57 × 3`; `c0` Hand 9 = `16`, Hand 10 = `−125`; `Save 10/12 = (123, 456)` | **`L_03b98` löscht `c0` Hand 10 `−125 → 0`** vor der Code-16-Weiche und konvertiert `−57 × 3` nach **`Save 12..13 = 486`** (`+30`), Cursor leer. Reload stabil. | Rechnet `Save 12..13 = 486` richtig, lässt aber `c0` Hand 10 auf **`−125`** stehen (ruft `L_03b98` im `old === 16`-Zweig nicht auf). | **Abweichung D2 nativ bestätigt** |

## Save/Reload-Stabilität und relevante Offsets

Alle vier Reload-Läufe nach vollständigem Emulator-Neustart (`T1a`, `T2`, `T3a`, `T4`) zeigten **0 Änderungen** an Inventar-, Reservierungs-, Stapel- oder Effekt-Offsets (ausschließlich 2 Spieluhr-Bytes `48, 49` sowie bei `T1a` 45 bekannte Akteur-Neuwürfelungs-Bytes).

| SAV-Offset | MAIN-Adresse | Bedeutung | Label |
|---|---|---|---|
| `10..11`, `12..13` | `0x4c38`, `0x4c3a` | Code-16-Akkumulatoren (in `T1a`–`T3a` unverändert `123`/`456`; in `T4`: `456 → 486`) | `known` |
| `45`, `48`, `49` | `0x4fc6`, `0x4fca` | Spieluhr (Stunde, Tick) | `known` |
| `1040..1041` | `0x2d8e` (c0, Slot 2) | Rucksackplatz von `c0` (Rucksack-Tausch `16 ↔ 9`) | `known` |
| `1054..1055`, `1056..1057` | `0x2d8e` (c0, Hand 9 / Hand 10) | Zielhand (`16 ↔ 9` bzw. `16 ↔ −114`) und Gegenhand (Reservierung `0 → −125` in `T2`, Freigabe `−125 → 0` in `T4`) | `known` |
| `1084..1085`, `1086..1087` | `0x2d8e` (c1, Hand 9 / Hand 10) | Quell-/Ablagehand von `c1` | `known` |
| `7651` | `0x4bd4` (c1, Code `−57`) | Stapelzähler `c1` für `−57` in `T4` (`3 → 0`) | `known` |
| `2700..7400` (einzelne Bytes) | Akteurbereich (`EDPLT`) | Bekannte Akteur-Neuwürfelung beim Laden (`T1a`: `30`/`45` Bytes; übrige Fälle: `0` Bytes) | `known` (Mechanismus) |

## Gesamtbewertung gegen Kit-Stand `f2a77b9`

- **D1 ist nativ voll bestätigt:** In `original-hand-runtime.ts:22–30` greift `if (old === 16)` fälschlich auch für Nicht-Stapel (`9`, `W2 = −114`), überspringt Zweihand-Prüfung/Reservierung sowie den regulären Tausch, nullt `Save 10` bzw. `Save 12` über `NaN` und löscht das gehaltene Objekt. Im Original tauscht `FRISE` Nicht-Stapel auf Handslot `16` regulär (mit unverändertem `Save 10/12`), setzt bei `W2` und freier Gegenhand `−125` und blockiert bei belegter Gegenhand.
- **D2 ist nativ bestätigt:** Auf dem (mit Patch erzeugten) inkonsistenten Ausgangszustand `(16, −125)` löscht `FRISE` `−125` vor dem Code-16-Effektzweig auf `0`; Kit `f2a77b9` lässt `−125` stehen.
- **Behebungshinweis:** Einschränkung von `original-hand-runtime.ts:22` auf `old === 16 && incomingStack` plus Zulassung von `old === 16` im Hand-Tauschpfad (`original-hand-runtime.ts:32`, `original-inventory-runtime.ts:47`) sowie optional die Einzeiler-Freigabe `L_03b98` für D2 schließt alle geprüften Fälle `T1a`–`T4`.

## Prüfungen und Regeln

- Originale vorher = nachher (alle 311 Dateien hash-identisch), `CONT1`–`CONT7` unverändert.
- Kit-Klon unverändert auf `f2a77b9`, `git status` leer, nichts committet.
- Nur eigene Emulator-Instanz genutzt und sauber beendet, kein Kampf, keine Kerndateien geändert.
- Öffentlicher Bericht ohne Save-Werte, ohne Original-Bytes, ohne Palettenwerte, ohne Namen, ohne Display-Namen und ohne Box-Pfade.
