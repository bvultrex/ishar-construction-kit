# Ishar 2: Stapelware Code −49 mit Deckel 20 nativ abgenommen

Stand: 2026-12-21, Kit-Stand `f2a77b9` (eigener Klon, nur gelesen, `git status` leer). Nichts committet. Kontrollierte private Save-Patches (**mit Patch**), nur auf einer privaten Arbeitskopie.

## Ausgangspunkt und Kit-Stand (`f2a77b9`)

Eine Code-Suche im aktuellen Kit-Stand `f2a77b9` zeigt:

- `original-hand-runtime.ts` (`placeOriginalHandItem`) und `original-commerce.ts` setzen den Stapeldeckel über `id === -49 ? 20 : 10` auf exakt **20** für Code `−49` (alle übrigen Stapelcodes `−59..−50`: Deckel `10`).
- `STACK_HAND_CONTRACT.md` bindet den Original-Helper `FRISE 0x03580` (Deckel `20` bei `0x035c8`) und beschreibt:
  - charakterweiter Zähler in `MAIN 0x4bd4` (`SAV-Offset 7629 + 20·c + (code + 59)` → für Code `−49`: `+10`, also `7639`, `7659`, `7679` für die Plätze 0, 1, 2),
  - Übergabe ganzer Stapel über Tausch mit einem gehaltenen Nichtstapel (einfacher Klick mit leerem Cursor nimmt nur eine Einheit),
  - Restmenge bleibt bei Deckelüberschreitung am Cursor (`MAIN 0x4bbc` / `0x2d16`, nicht im SAV gespeichert; Speichern erfordert leeren Cursor).
- Laut `ACCEPTANCE_STATUS.md` und dem früheren Handstapel-Bericht war die native Prüfung von **Code `−49` mit Deckel 20 als Teilübergabe** noch offen.

## Methode und kontrollierte Patches

- Basis ist ein vorhandener Ishar-2-Zwischen-Save (**SW-S49-1**) auf einer Arbeitskopie mit Hash-geprüften Originaldateien.
- Für alle drei Fälle wurden gezielt gepatchte Vorher-Saves (**mit Patch**) erstellt:
  - Platz 0 erhält einen Nichtstapel (Code `9`) in Handplatz 9 (`1054..1055`) sowie Code `−49` in Handplatz 10 (`1056..1057`) mit Zähler an Offset `7639`.
  - Platz 1 erhält Code `−49` in Handplatz 9 (`1084..1085`) mit Zähler an Offset `7659`.
  - Platz 2 behält seinen leeren Handplatz 10 (`1116..1117`, Zähler `7679 = 0`) als Ablageziel für eventuelle Cursor-Reste.
- Ablauf je Fall in einer eigenen Emulator-Instanz (Original-EXE, Deutsch, kein Kampf):
  1. Hand-Panels der beteiligten Plätze in der Porträtleiste öffnen.
  2. Code `9` aus Platz 0 / Hand 9 aufnehmen und gegen Code `−49` in Platz 0 / Hand 10 tauschen (gesamter Stapel gelangt auf den Cursor).
  3. Zielhand Platz 1 / Hand 9 anklicken und Cursorzustand per Bildschirmfoto prüfen.
  4. Bleibt ein Rest am Cursor (Fälle 2 und 3), diesen auf den leeren Handplatz 10 von Platz 2 ablegen (Cursor wird frei, exakte Restmenge wird persistent messbar).
  5. Unter neuem reinem Buchstaben-Namen speichern, Emulator vollständig neu starten, Save neu laden, Hand-Panels prüfen und erneut speichern.

## Ergebnisse aller drei Fälle (mit Patch)

| Fall | Patch-Ausgangslage (mit Patch) | Beobachtetes Verhalten im Original | Mengenbilanz (c0 + c1 + c2) | Save/Reload-Stabilität |
|---|---|---|---|---|
| **1: Normale Übergabe unter Deckel** (**SW-S49-2..4**) | c0: `7`, c1: `6`, c2: `0` (Summe `13 < 20`) | Vollständige Übergabe auf c1 (`6 → 13`), c0 auf `0`, Cursor sofort wieder leer (normaler Pfeil). | vorher `7 + 6 + 0 = 13` → nachher `0 + 13 + 0 = 13` → nach Reload `0 + 13 + 0 = 13` | **stabil** (Reload-Diff: nur Uhr + Akteur-Neuwürfelung beim Laden) |
| **2: Teilübergabe bis exakt Deckel 20** (**SW-S49-5..7**) | c0: `9`, c1: `15`, c2: `0` (Summe `24 > 20`) | c1 füllt exakt auf `20` (`+5`), **Rest `4` bleibt sichtbar am Cursor** (Objekt-Sprite statt Pfeil). Ablage auf c2 / Hand 10 setzt c2 auf `4` und gibt den Cursor frei. | vorher `9 + 15 + 0 = 24` → nachher `0 + 20 + 4 = 24` → nach Reload `0 + 20 + 4 = 24` | **stabil** (Reload-Diff: nur 3 Uhr-Bytes, 0 Akteur-Bytes) |
| **3: Voller Stapel bei 20** (**SW-S49-8..10**) | c0: `6`, c1: `20`, c2: `0` (Summe `26`, Ziel am Deckel) | **Keine Überfüllung:** c1 bleibt unverändert bei `20` (`+0`), die gesamte Menge `6` bleibt am Cursor. Ablage auf c2 / Hand 10 setzt c2 auf `6` und gibt den Cursor frei. | vorher `6 + 20 + 0 = 26` → nachher `0 + 20 + 6 = 26` → nach Reload `0 + 20 + 6 = 26` | **stabil** (Reload-Diff: nur 3 Uhr-Bytes, 0 Akteur-Bytes) |

## Relevante Offsets und Byte-Diffs

| SAV-Offset | MAIN-Adresse | Fälle | Änderung (mit Patch) | Bedeutung | Label |
|---|---|---|---|---|---|
| `45`, `48`, `49` | `0x4fc6`, `0x4fca` | 1, 2, 3, Reload | fortgeschrieben | Spieluhr (Stunde, Tick) | `known` |
| `1055` | `0x2d8e` (c0, Slot 9 Low-Byte) | 1, 2, 3 | `9 → 0` | Hand 9 von c0 nach Aufnahme geleert | `known` |
| `1056..1057` | `0x2d8e` (c0, Slot 10) | 1, 2, 3 | `-49 → 9` | Hand 10 von c0 nach Tausch gegen Nichtstapel | `known` |
| `1116..1117` | `0x2d8e` (c2, Slot 10) | 2, 3 | `0 → -49` | Hand 10 von c2 nimmt Cursor-Rest als Stapel auf | `known` |
| `7639` | `0x4bd4` (c0, Code `−49`) | 1, 2, 3 | `7→0` / `9→0` / `6→0` | Stapelzähler c0 bei Ganzstapel-Tausch auf Cursor geleert | `known` |
| `7659` | `0x4bd4` (c1, Code `−49`) | 1, 2 (3 unverändert) | `6→13` / `15→20` / `20` (unverändert) | Stapelzähler c1: Vollübernahme, exakte Deckelung auf `20`, keine Überfüllung | `known` |
| `7679` | `0x4bd4` (c2, Code `−49`) | 2, 3 | `0→4` / `0→6` | Stapelzähler c2: exakte abgelegte Restmenge vom Cursor | `known` |
| `2700..7400` (einzelne Bytes) | Akteurbereich (`EDPLT`) | Fall 1 & Reload 1 | 38 bzw. 29 Bytes | bekannte Akteur-Neuwürfelung beim Laden (in Fällen 2 und 3: 0 Bytes) | `known` (Mechanismus) |

Weitere geänderte Bytes außerhalb dieser Tabelle traten in keinem der sechs Ergebnis-/Reload-Saves auf.

## Vergleich zum Kit-Stand `f2a77b9`

Alle drei Fälle wurden zusätzlich mit `placeOriginalHandItem` aus Kit-Stand `f2a77b9` auf denselben gepatchten Vorher-Saves nachgerechnet und byteweise gegen die nativen Nachher- und Reload-Saves verglichen:

- **Fall 1 (unter Deckel):** `accepted = 7`, `held = null`, `c1 = 13` — **stimmt (0 Abweichungen außerhalb von Uhr/EDPLT)**.
- **Fall 2 (Teilübergabe bis Deckel 20):** `accepted = 5`, `held = {id: -49, quantity: 4}`, nach Ablage auf c2 `c1 = 20, c2 = 4, held = null` — **stimmt (0 Abweichungen außerhalb von Uhr/EDPLT)**.
- **Fall 3 (voller Stapel bei 20):** `accepted = 0`, `held = {id: -49, quantity: 6}`, nach Ablage auf c2 `c1 = 20, c2 = 6, held = null` — **stimmt (0 Abweichungen außerhalb von Uhr/EDPLT)**.

**Gesamtbewertung:** Code `−49` mit Deckel `20` (unter Deckel, Teilübergabe mit Rest am Cursor, voller Stapel ohne Überfüllung, Mengenbilanz und Save/Reload-Stabilität) ist nativ **belegt (mit Patch)** und stimmt bytegenau mit Kit-Stand `f2a77b9` überein.

## Risiken und Grenzen

- Die Restmenge am Cursor selbst (`MAIN 0x4bbc` / `0x2d16`) ist im Spielstand nicht speicherbar, weil der Disk-Button bei belegtem Cursor gesperrt ist (`FRISE 0x00982`). Der Nachweis der exakten Restmenge erfolgte deshalb kombiniert über das Bildschirmfoto direkt nach dem Zielklick (gehaltenes Objekt am Cursor) und die anschließende Ablage auf einen leeren Handplatz mit Byte-Diff.
- Getestet wurde Hand-zu-Hand-Übergabe auf gleichem Stapelcode (`−49` auf `−49`) mit konsistenten Ausgangszuständen. Sonderfälle wie Reservierung `−125`, Effektcode `16` oder Shop-Kauf von Code `−49` waren nicht Gegenstand dieses Pakets.

## Prüfungen und Regeln

- Originale vorher = nachher (alle 311 Dateien hash-identisch), `CONT1`–`CONT7` unverändert.
- Kit-Klon unverändert auf `f2a77b9`, `git status` leer, nichts committet.
- Nur eigene Emulator-Instanz genutzt und sauber beendet, kein Kampf, keine Kerndateien geändert.
- Öffentlicher Bericht ohne Save-Werte, ohne Original-Bytes, ohne Palettenwerte, ohne Namen und ohne Box-Pfade.
