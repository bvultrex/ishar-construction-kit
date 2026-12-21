# Ishar 2: Todesumwandlung (HP ≤ 0 → Nicht-Zahler) nativ eingegrenzt

Stand: 2026-12-21, Kit-Stand `f2a77b9` (eigener Klon, nur gelesen, `git status` leer). Nichts committet. Kontrollierter privater Save-Patch (**mit Patch**), nur auf einer privaten Arbeitskopie.

## Ausgangspunkt und Kit-Stand (`f2a77b9`)

Eine Code-Suche im aktuellen Kit-Stand `f2a77b9` zeigt:

- `original-tavern.ts` trennt Zahlung und Nahrung sauber:
  - `payOriginalTavernMeal` prüft das Klassenbyte (`!= 255` = Zahler, `255` = Nicht-Zahler).
  - `feedOriginalTavernParty` prüft signierte HP (`> 0` = Esser).
- `original-commerce.ts`, `original-hand-runtime.ts` und `original-inventory-runtime.ts` lesen `present` (`Klasse != 255`) und `hp <= 0`.
- Eine automatische Todesumwandlung, die einen Charakter mit HP ≤ 0 nachträglich auf Klasse `255` und Gold `0` setzt sowie die zugehörigen Status-/Formationsfelder löscht (`FRISE L_00ae1 / L_00c12 / L_05f26`), ist in `f2a77b9` **nicht implementiert**. Insbesondere schreiben die Runtime-Funktionen in `src/` keine der hier geprüften Offsets `991`, `1478`, `7120` oder `8036`.

## Original-Code (statische Gegenprobe in `FRISE.IO`)

- Beim Start/Laden initialisiert `FRISE` seine gemerkte Position (`0x67`/`0x68`) auf die aktuelle Party-Position (`0x2ab4`/`0x2ab5`) und den HP-Schatten (`0xd2`) auf die geladenen HP (`0x2d5c`).
- In der Hauptschleife (`0x00a81`) ruft `FRISE` die Prüfroutine `L_00ae1` nur auf, wenn sich die Party-Position (`0x2ab4` oder `0x2ab5`) ändert **oder** das Gebäude-/Innenraum-Flag `0x4aa0 == 1` gesetzt ist.
- `L_00ae1` prüft alle fünf Plätze: Ist `HP <= 0` (`0x2d5c`) und `Klasse != -1` (`0x2e9e`), ruft es `L_00c12` (mit Unterroutine `L_05f26`) auf und setzt den Platz auf leer (Nicht-Zahler).

## Kontrollierter Patch und Methode

- Basis ist ein vorhandener Ishar-2-Zwischen-Save (**SW-DTN-1**, **SW-DTN-2**), auf einer Arbeitskopie mit Hash-geprüften Originaldateien.
- **Mit Patch** (3 Bytes auf Charakter-Slot 2, **SW-DTN-3**):
  - HP von Charakter-Slot 2 auf `0` gesetzt (Offset `1001`), um HP ≤ 0 ohne Kampf herzustellen.
  - Gold von Charakter-Slot 2 auf einen definierten Nichtnull-Wert in beiden Goldfeldern gesetzt (Tausender Offset `1011` und Einer Offset `1031`), damit die Nullung auf Gold `0` direkt beobachtbar ist.
- Alle Läufe starteten in einer eigenen Emulator-Instanz (Original-EXE, Deutsch) jeweils frisch vom gepatchten Basis-Save. Kein Kampf, keine Tavernenforschung. Alle neuen Saves erhielten reine Buchstaben-Namen; vor dem Reload-Test erfolgte ein vollständiger Neustart des Emulators.

## Isolierte Auslöser-Prüfung

| Lauf | Getesteter Auslöser (ab frischem Laden, mit Patch) | Todesumwandlung ausgelöst? | Beobachtung & Diff-Umfang |
|---|---|---|---|
| 1 (**SW-DTN-4**) | Direkt beim Laden (ohne Aktion) | **nein** | Platz 2 bleibt als toter Gruppenplatz (Kugel-Porträt, Name sichtbar); Klasse, Gold und alle Zielfelder unverändert. Diff: nur Uhr + Akteur-Neuwürfelung beim Laden. |
| 2 (**SW-DTN-5**) | Drehung (ohne Positionswechsel) | **nein** | Platz 2 bleibt unverändert tot in der Gruppe. Diff: nur Blickrichtung + Uhr (3 Bytes). |
| 3 (**SW-DTN-6**) | Untätig warten / Zeitablauf (Uhr-Tick über volle Stundenwechsel) | **nein** | Platz 2 bleibt unverändert tot in der Gruppe. Diff: nur Uhr (2 Bytes). Einen separaten Warten-Button auf der Hauptoberfläche hat Ishar 2 nicht. |
| 4 (**SW-DTN-7**) | Bewegungsschritt (Positionswechsel auf begehbares Nachbarfeld) | **ja** | Platz 2 wird sofort zum leeren Gruppenplatz (Emblem statt Porträt, Name entfernt). Exakt 12 geänderte Bytes (0 Akteur-Re-Roll-Bytes). |

## Dokumentierte Offsets und Deltas (Lauf 4, mit Patch)

Vollständiger Byte-Diff nach Auslösung durch den Bewegungsschritt (**SW-DTN-7** gegen **SW-DTN-3**):

| SAV-Offset | MAIN-Adresse | Änderung (Delta) | Bedeutung | Label |
|---|---|---|---|---|
| `3` | `0x2ab4` | +1 Zeile | Party-Zeile durch Bewegungsschritt | `known` |
| `7` | `0x2ab6` | Blickrichtungswechsel | vorherige Drehung auf das Nachbarfeld | `known` |
| `45`, `49` | `0x4fc6`, `0x4fca` | fortgeschrieben | Spieluhr (Stunde, Tick) | `known` |
| `991` | `0x2d50` (Slot 2, Low-Byte) | auf `0` gelöscht | XP von Slot 2 (`FRISE L_05f26 @ 0x05fd5`) | `known` |
| `1011` | `0x2d68` (Slot 2, Low-Byte) | auf `0` gelöscht (mit Patch) | Gold-Tausender von Slot 2 (`FRISE L_00c12 @ 0x00c30`) | `known` |
| `1031` | `0x2d80` (Slot 2, Low-Byte) | auf `0` gelöscht (mit Patch) | Gold-Einer von Slot 2 (`FRISE L_00c12 @ 0x00c3a`) | `known` |
| `1278` | `0x2e9e` (Slot 2) | auf `255` (`-1`) gesetzt | Klasse von Slot 2 → leer / Nicht-Zahler (`FRISE L_00c12 @ 0x00c26`) | `known` |
| `1478` | `0x2fa2` (Slot 2) | auf `255` (`-1`) gesetzt | Charakter-/Porträt-ID von Slot 2 (`FRISE L_00c12 @ 0x00c1c`) | `known` |
| `7120` | `0x49e6` (Zelle von Slot 2) | auf `0` gelöscht | Formationsraster 5×5: Eintrag für Slot 2 entfernt (`FRISE L_05f26 @ 0x0601e`) | `known` |
| `7577` | `0x4b81` (Block `0x4b80`, 3 B) | `0` → Welt-Akteur-ID (beim Rückschritt wieder → `0`) | kein Todesumwandlungs-Write; positionsabhängiges Welt-Akteur-Feld (Nachbarfeld-Begegnung, beim Rückschritt reversibel) | `known` (Abgrenzung), genaue Semantik innerhalb `0x4b80` `suspected` |
| `8036` | `0x5068` (Slot 2) | auf `0` gelöscht | Porträt-/Status-Overlay-Flag von Slot 2 (`FRISE L_05f26 @ 0x05f30`, Gegenlesung `GESORT 0x00120` / `FRISE 0x00b94`) | `known` |

Hinweis zu weiteren Feldern aus `L_05f26`: `FRISE L_05f26` nullt zusätzlich weitere Slot-Felder (`0x4c7e`, `0x2e4a`, `0x2e92`, `0x2e26`, `0x2e86`, `0x2fb6`, `0x4b88`). Diese waren im Basis-Save bereits `0`, erzeugten daher kein Byte-Delta.

## Save/Reload-Stabilität (Lauf 5)

Nach einem vollständigen Emulator-Neustart wurde der umgewandelte Save geladen, sofort erneut gespeichert (**SW-DTN-8**) und anschließend mit einem Rückschritt auf das Ausgangsfeld erneut gespeichert (**SW-DTN-9**):

- **Direkt nach Reload (ohne Aktion):** Alle Todesumwandlungs-Offsets (`991`, `1001`, `1011`, `1031`, `1278`, `1478`, `7120`, `8036`) bleiben **bytegenau unverändert**. Geändert sind nur Uhr (3 Bytes) und die bekannte Akteur-Neuwürfelung beim Laden (30 Bytes).
- **Nach erneutem Bewegungsschritt zurück:** Alle Todesumwandlungs-Offsets bleiben **bytegenau unverändert**; Platz 2 bleibt leer. Geändert sind nur Position (`3`), Blickrichtung (`7`), Tick (`48`, `49`), das positionsabhängige Feld `7577` (zurück auf `0`) sowie 1 Akteur-Byte.
- **Ergebnis:** Der umgewandelte Zustand ist über Save/Reload und weitere Bewegung hinweg vollständig stabil (**belegt**).

## Risiken und Grenzen

- Getestet wurde HP = `0` (mit Patch) auf Slot 2. Negative HP (`< 0`) folgen laut Code demselben `<= 0`-Vergleich (`FRISE 0x00ae6`), wurden aber nicht separat nativ gepatcht.
- Der zweite Code-Zweig in `FRISE 0x00a81` (`MAIN 0x4aa0 == 1`, Betreten eines Innenraums/Gebäudes ohne Straßen-Positionswechsel) ist statisch im Listing sichtbar, wurde hier gemäß Auftrag („keine breite Tavernenforschung“) nicht separat nativ geprüft.
- Im Kit-Stand `f2a77b9` fehlt diese Todesumwandlung weiterhin; dadurch bleibt ein Charakter mit HP ≤ 0 im Kit nach Bewegung ein Zahler, solange `Klasse != 255` steht.

## Prüfungen und Regeln

- Originale vorher = nachher (alle 311 Dateien hash-identisch), `CONT1`–`CONT7` unverändert.
- Kit-Klon unverändert auf `f2a77b9`, `git status` leer, nichts committet.
- Nur eigene Emulator-Instanz genutzt und sauber beendet, kein Kampf, keine Kerndateien geändert.
- Öffentlicher Bericht ohne Save-Werte, ohne Original-Bytes, ohne Palettenwerte, ohne Namen und ohne Box-Pfade.
