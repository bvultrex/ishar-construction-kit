# Ishar 2 – Native Verifikation Welle 25: Bündel 6a (D13, W11, H4), B7-T7 und P13-Zwischenstand

## 1. Rahmen, Quellen & Hygiene

- **Gegenstand:** Native Prüfung von Bündel 6a (`D13`, `W11`, `H4`) nach N151, von `B7-T7` nach N145 sowie des P13-Zwischenstands aus Welle 24 (`SW-OBJ35`). `P20` und `P21` wurden nicht angefasst (bereits durch N152/N153 abgeschlossen).
- **Quellen:** N151 und N145 lagen lokal vor.
- **Methodik:** Jede Probe startete mit einem frisch geladenen eigenen Patch-Slot (Reset). Zu jedem Lauf gehört der Save/Reload-Check (`N -> R`). Kein Slot wurde überschrieben; alle Patches stehen im privaten Patch-Protokoll.
- **Instanz:** Gearbeitet wurde nur mit dem installierten `dosbox-x` (2025.02.01) in der eigenen Instanz. Fremde Instanzen und fremde Builds wurden weder gestartet noch kopiert.
- **Originale:** Alle 311 Originaldateien sind vorher und nachher hash-identisch (SHA-256-Präfix der Hashliste `07f458f3cb65`).
- **Kit:** `workbench/playable-slice`, Commit `d4fa01598c68` nach Fetch mit vollständigem Refspec, privater Export, nur statisch gelesen. **Keine native Kit-Abnahme.**
- **Kein Commit, kein Push.** Kein Gesamt-Grün; jeder Punkt hat ein eigenes Verdikt.

## 2. Ergebnisse

| Punkt | Erwartung | Befund | Verdikt |
|---|---|---|---|
| `D13` | Drop von `111` auf die Frontzelle: `Save 447 = r_f`, `647 = c_f`, `847 = 1`, `8150 = facing`, `Save 1036..1037 = 0` | `447: 0 -> r_f`, `647: 0 -> c_f`, `847: 0 -> 1`, `8150: 0 -> facing`; Party auf `(r, c)` mit Blick nach vorn, Frontzelle `(r_f, c_f) = (r + 1, c)`; `Inv[c0,s0] 111 -> 0`. `N -> R` nur Uhr-Bytes. Gegenprobe (Klick auf die Frontzelle nach dem Drop): gegenüber `N` nur Uhr-Bytes, kein Boden-Sprite angeklickt | **bestätigt** (`known`) |
| `W11` | `-18` auf Nicht-Typ-`30`-Akteur bei Distanz `0`: 0 Fachwrites, `Save 76..77` bleibt `0`, `-18` bleibt erhalten | `bp0` bleibt `-18`, `Save 76..77` bleibt `0`. `Save 7577: 0 -> L_val` tritt auch im reinen Lade-Lauf `W25W11BL` ohne Akteur-Klick auf, ist also kein Fachwrite der Probe. `N -> R` nur Uhr-Bytes. Der Akteur war im Sichtfeld, kein Kampf | **bestätigt** (`known`) für die geprüfte Basis mit friedlichem Akteur; die im Lauf `N` zusätzlich genullten Laufzeit-Tabellen (u. a. `2782..3450`) sind im Lade-Lauf nicht genullt und werden als Darstellungs-/Laufzeitzustand eingeordnet (`suspected`) |
| `H4` | Kauf Stapel `-50`, `q = B_menge`: `Save 1036..1037: 0 -> -50`, `Save 7638: 0 -> B_menge`, Gold `c0` um `P_ware` verringert | `1036..1037: 0 -> -50` (`255, 206`); `7638: 0 -> B_menge`; übrige Stapel `7629..7648` bleiben `0`; Gold `c0` (mit Patch) um genau `P_ware` verringert (symbolisch). `facing 2 -> 1` durch Drehen zum Händler. `N -> R` nur Uhr-Bytes | **bestätigt** (`known`) |
| `B7-T7` Hauptprobe | Vorwärtsschritt auf die Sondereingangszelle: `Save 88..89: 0 -> 1`, Gold-Tausender `c0` um `G_bank` erhöht; `N -> R` 0 Fachwrites | Nach Korrektur der Blickrichtung (`facing 0 -> 4`, Slot `W25B7K`): `row r -> r + 1`, `Save 88..89: 0 -> 1`, Gold-Tausender `c0` (mit Patch) um `G_bank` erhöht, Meldung sichtbar und geschlossen. `N -> R` (`W25B7N -> W25B7R`) nur Uhr-Bytes | **bestätigt** (`known`) |
| `B7-T7` Gegenprobe | Erneuter Vorwärtsschritt bei `Save 88..89 == 1`: 0 Writes | Erster Versuch: Slot nicht gefunden („File nicht gefunden“), kein gültiger Lauf. Zweiter Versuch: `W25B7P` geladen (Party `(r, c)`, `facing 4`, `88..89 = 1`, Gold nach Bonus), Vorwärtsschritt, gespeichert als `W25B7S`, Reload `W25B7T`. `W25B7P -> W25B7T`: nur Uhr-Bytes; `88..89` bleibt `1`, Gold unverändert, Position bleibt `(r, c)`, `facing 4`; keine Meldung. `W25B7S` enthält zusätzlich Laufzeit-Tabellenbytes, die der Reload wieder auf den Stand von `P` zurücksetzt | **0 Fachwrites bestätigt** (`known`); dass der Vorwärtsschritt die Eingangszelle tatsächlich erreicht hat, ist nur indirekt belegt (Position unverändert, Bild unverändert), daher Auslösung des Gates `suspected` |
| `P13`-Zwischenstand | Nach Aufnahme von Welt-ID `60`: `Save 14..17 = (10, 0)` vor dem Porträt-Drop | Das installierte `dosbox-x` bietet keinen Debugger und keinen Speicherabbild-Weg (keine Debugger-Option in der Hilfe, keine Debugger-Symbole, Menüs ohne Debugger). Der Speicherzustand des Emulators wurde als Ersatz geprüft, aber nicht als Speicherabbild ausgewertet; der Bemerkungsdialog wurde abgebrochen, es entstand kein auswertbarer Zustand. Fremde Debug-Builds wurden gemäß Vorgabe nicht verwendet | **`unknown`** – Begründung: „kein Debugger in der eigenen Instanz“ |

## 3. Hash-Tabelle (SHA-256-Präfix)

| Slot | Rolle | Hash |
|---|---|---|
| `W25D13` | D13 Eingang | `3af3c28d2c71` |
| `W25D13N` / `W25D13R` | D13 `N` / `R` | `79d08fb4eef9` / `075d4d90931a` |
| `W25D13C` | D13 Gegenprobe | `3e2109131697` |
| `W25W11` | W11 Eingang | `60da8f113163` |
| `W25W11N` / `W25W11R` | W11 `N` / `R` | `0dd5256c8932` / `685906aba295` |
| `W25W11BL` | W11 nur laden | `39a8efc5f538` |
| `W25H4` | H4 Eingang | `8b283b561b61` |
| `W25H4N` / `W25H4R` | H4 `N` / `R` | `5f56ef27e6ee` / `1697053b1e40` |
| `W25B7K` | B7-T7 Eingang (facing 4) | `3a081a2512e7` |
| `W25B7N` / `W25B7R` | B7-T7 `N` / `R` | `6c8e3de47c57` / `6239e28e060a` |
| `W25B7P` | Gegenprobe Eingang | `25a9da4fd4ca` |
| `W25B7S` / `W25B7T` | Gegenprobe `N` / `R` | `59e1ca994128` / `be266faa024d` |
| `W25P13` | P13 Kopie, unverändert | `d67e01b354e5` |

## 4. Statischer Kit-Abgleich (`d4fa01598c68`)

| Punkt | Kit | Abgleich |
|---|---|---|
| `D13` | `dropOriginalGround` akzeptiert nur die IDs `9` und `10` und gibt für `111` `null` zurück; die Bodenanzeige kennt ebenfalls nur `9` und `10` | Abweichung: Der native Drop von `111` ist im Kit nicht umgesetzt (`known`, statisch) |
| `W11` | Keine Laufzeit für die Verwendung eines gehaltenen Items auf einen Akteur gefunden | Nicht umgesetzt (`suspected`, keine erschöpfende Suche aller Aufrufer) |
| `H4` | `receiveOriginalPurchase`: Codes `-59..-49` stapelbar, Stapelindex `code + 59`, Basis `7629`, also `-50 -> 7638`; Menge wird addiert, Preis abgezogen; Menge kommt aus dem Sortiment | Stimmt statisch mit dem nativen Befund `7638: 0 -> B_menge` und `-50` im Slot überein (`known`, statisch) |
| `B7-T7` | `canStep` meldet für Ebene `A = -5` die Nachricht `17` mit Ebene `B`; `originalShopEntry` behandelt nur Händler und Taverne und liefert für `-54` `null`; die Oberfläche meldet dann einen noch nicht umgesetzten Eingang | Abweichung: Der Bank-Sondereingang mit `Save 88..89` und `+G_bank` ist im Kit nicht umgesetzt (`known`, statisch) |
| `P13` | Nicht abgeglichen, da der Zwischenstand nativ `unknown` ist | `unknown` |

## 5. Grenzen

- Alle Befunde gelten nur für die geprüften synthetischen Patch-Zustände.
- `P13`-Zwischenstand bleibt offen, bis ein Debugger oder Speicherabbild in der eigenen Instanz verfügbar ist.
- Die Gegenprobe zu `B7-T7` zeigt 0 Fachwrites, aber die tatsächliche Auslösung des Eingangs-Gates ist nicht direkt sichtbar.
