# Ishar 2: Tavernen-Mehrzahler-Randfälle nativ abgenommen

Stand: 2026-12-21, Kit-Stand `f2a77b9` (eigener Klon, nur gelesen, `git status` leer). Nichts committet. Kontrollierte private Save-Patches (**mit Patch**), nur auf einer privaten Arbeitskopie.

## Ausgangspunkt und Kit-Stand (`f2a77b9`)

In `original-tavern.ts` (`f2a77b9`) bildet `payOriginalTavernMeal` die Original-Zahlung (`TAVERNE 0x00499..0x0062b`) für den Mahlzeitenpreis `500 + 40·t` in zwei Durchläufen ab:

1. **Durchlauf 1:** Alle belegten Plätze (`Klasse ≠ 255`) zahlen in Platzreihenfolge `min(Gold, floor(Preis / n))`.
2. **Durchlauf 2:** Verbleibende Restschuld (Divisionsrest und Unterdeckungen armer Plätze) wird in Platzreihenfolge vom verbleibenden Gold der belegten Plätze abgezogen.
3. Anschließend erhöht `feedOriginalTavernParty` (`TAVERNE 0x0062e..0x0069d`) die Sättigung jedes Platzes mit `HP > 0` um `+40` (Deckel `100`).

Offen waren als native Abnahme: **(a)** Teilung mit echtem Divisionsrest (`n = 3` bei `t = 2`, Preis `580`), **(b)** exakte Punktlandung (`Goldsumme = 580 → alle 0`) sowie **(c)** eine Taverne mit `t ≥ 13` (Preis `≥ 1000`).

## Methode und kontrollierte Patches

- Basis ist ein vorhandener Zwischen-Save direkt vor Taverne `t = 2` (Preis `580 po`, **SW-TME-1**).
- Mit kontrollierten privaten Patches (**mit Patch**) wurden die Plätze `c3` und `c4` als unbelegt markiert (`Klasse = 255`, `HP = 0`), sodass genau `n = 3` aktive Zahler (`c0, c1, c2`) verbleiben:
  - **Fall (a) Teilung mit Rest (**SW-TME-2**):** Goldstände (mit Patch) `c0 = 1000` (`1·1000 + 0`, prüft zusätzlich den Tausender-Übertrag), `c1 = 300`, `c2 = 250` (Summe `1550`).
  - **Fall (b) Summe exakt gleich Preis (**SW-TME-5**):** Goldstände (mit Patch) `c0 = 100`, `c1 = 200`, `c2 = 280` (Summe exakt `580`).
- In beiden Fällen wurde in einer eigenen Emulator-Instanz (Original-EXE, Deutsch, kein Kampf) Taverne `t = 2` betreten, die Mahlzeit bestellt und bestätigt (`ok` → Schließklick → Ausgang), unter einem neuen reinen Buchstaben-Namen gespeichert und nach vollständigem Emulator-Neustart neu geladen und erneut gespeichert.

## Ergebnisse

### Fall (a): Teilung mit Rest (`n = 3`, Preis `580`, Rest `1` in Pass 2) — **SW-TME-2..4**

| Platz | Gold vorher (mit Patch) | Erwartet / Kit `f2a77b9` | Nativ beobachtet | Gezahlt (Pass 1 + Pass 2) | Sättigung |
|---|---|---|---|---|---|
| `c0` | `1000` (`1·1000 + 0`) | `806` (`0·1000 + 806`) | **`806`** | `193 + 1 = 194` (inkl. Tausender-Borrow) | auf `100` (Deckel) |
| `c1` | `300` | `107` | **`107`** | `193 + 0 = 193` | auf `100` (Deckel) |
| `c2` | `250` | `57` | **`57`** | `193 + 0 = 193` | auf `100` (Deckel) |
| **Summe** | **`1550`** | **`970`** | **`970`** | **`580`** | `c3, c4` unverändert |

- **Save/Reload-Stabilität (**SW-TME-4**):** Nach vollständigem Neustart und Reload bleiben alle Gold- und Sättigungsbytes unverändert (Reload-Diff: nur 3 Uhr-Bytes + 41 bekannte Akteur-Neuwürfelungs-Bytes).

### Fall (b): Summe exakt gleich Preis (`n = 3`, `100 + 200 + 280 = 580`) — **SW-TME-5..7**

| Platz | Gold vorher (mit Patch) | Erwartet / Kit `f2a77b9` | Nativ beobachtet | Gezahlt (Pass 1 + Pass 2) | Sättigung |
|---|---|---|---|---|---|
| `c0` | `100` | `0` | **`0`** | `100 + 0 = 100` (Defizit `93`) | auf `100` (Deckel) |
| `c1` | `200` | `0` | **`0`** | `193 + 7 = 200` | auf `100` (Deckel) |
| `c2` | `280` | `0` | **`0`** | `193 + 87 = 280` | auf `100` (Deckel) |
| **Summe** | **`580`** | **`0`** | **`0`** | **`580`** | `c3, c4` unverändert |

- **Save/Reload-Stabilität (**SW-TME-7**):** Nach vollständigem Neustart und Reload bleiben alle Gold- und Sättigungsbytes unverändert (Reload-Diff: ausschließlich 3 Uhr-Bytes, `0` Akteur-Bytes).

### Fall (c): Taverne mit `t ≥ 13` (Preis `≥ 1000`) — **nicht abgedeckt (auf Originalkarten nicht vorhanden)**

- Eine Prüfung aller sieben unmodifizierten Originalkarten (`CONT1`–`CONT7`, Eingangstyp nach `GERDEP 0x00e54/0x00e74`, Tavernen-Bereich `B ∈ {-16..-1}` nach `MAIN 0x03229..0x03280` mit `t = -B - 1`) zeigt ausschließlich Tavernen mit `B = -3..-11` auf Karte 3 (`t = 2..10`, Maximalpreis `500 + 40·10 = 900 po`).
- Eine Taverne mit `t ≥ 13` (`Preis ≥ 1000`) existiert auf den unmodifizierten Originalkarten nicht und wurde daher bewusst nicht über Karten-Patches erzwungen. Der Tausender-Borrow beim Abzug (`1·1000 + 0 → 0·1000 + 806`) wurde unabhängig davon in Fall (a) auf `c0` nativ mitgeprüft.

## Relevante Offsets und Labels

| SAV-Offset | Bedeutung | Fälle | Label |
|---|---|---|---|
| `45`, `48`, `49` | Spieluhr (Stunde, Tick; Essen rückt Stunde vor) | a, b, Reload | `known` |
| `1002..1005` | Lebenspunkte `c3, c4` (mit Patch auf `0`) | a, b | `known` |
| `1006..1007` | Gold-Tausender `c0` (Fall a: `1 → 0`, Borrow belegt) | a | `known` |
| `1026..1031` | Gold-Einheiten `c0, c1, c2` (Fall a: `0→806, 300→107, 250→57`; Fall b: `100→0, 200→0, 280→0`) | a, b | `known` |
| `1279`, `1280` | Klassen `c3, c4` (mit Patch auf `255` = unbelegt) | a, b | `known` |
| `1326..1328` | Sättigung `c0, c1, c2` (jeweils auf Deckel `100`) | a, b | `known` |
| `2700..7400` (einzelne Bytes) | Akteurbereich (`EDPLT`), bekannte Neuwürfelung beim Laden (Fall a: `40`/`41` Bytes, Fall b: `0` Bytes) | a | `known` (Mechanismus) |

## Bytevergleich gegen `payOriginalTavernMeal` (`f2a77b9`)

Beide gepatchten Vorher-Saves wurden mit `feedOriginalTavernParty(payOriginalTavernMeal(bytes, 2).bytes)` aus Kit-Stand `f2a77b9` nachgerechnet und byteweise gegen alle vier nativen Nachher- und Reload-Saves verglichen:

- **Fall (a):** **0 Abweichungen** außerhalb von Spieluhr (`44..49`) und `EDPLT` (`2700..7400`).
- **Fall (b):** **0 Abweichungen** außerhalb von Spieluhr (`44..49`) (`0` EDPLT-Bytes).

## Prüfungen und Regeln

- Originale vorher = nachher (alle 311 Dateien hash-identisch), `CONT1`–`CONT7` unverändert.
- Kit-Klon unverändert auf `f2a77b9`, `git status` leer, nichts committet.
- Nur eigene Emulator-Instanz genutzt und sauber beendet, kein Kampf, keine Kerndateien geändert.
- Öffentlicher Bericht ohne Save-Werte, ohne Original-Bytes, ohne Palettenwerte, ohne Namen und ohne Box-Pfade.
