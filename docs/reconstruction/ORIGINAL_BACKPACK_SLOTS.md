# Ishar2: direkte Rucksackablage und Tausch

## Vertrag und Implementierung

`placeOriginalInventorySlotItem(bytes, held, carrier, slot, profile?)` in `original-hand-runtime.ts` bildet direkte Klickablage in Slots0..10 ab. Der vorhandene `placeOriginalHandItem` bleibt ein strikt auf9/10 begrenzter Wrapper. Für Rucksack0..8 gelten dieselbe frühe Stapelmengenbuchung, Restcursor-Sperre, Ganzstapeltausch, Vermeidung doppelter Stapelslots und Code16-Zutatenkonversion wie im belegten FRISE-Kern. Waffen im Gepäck benötigen kein PARAM-Profil. Rucksackklicks verändern weder Handreservierungen noch Rüstung.

Originalbezug: [Queshs D1/D2-Vertrag](grok-reports/quesh/code16-nonstack-swap-d1d2-contract.md), [Alderaans native Rucksackprüfung](grok-reports/alderaan/backpack-slots-native.md) und [Hoths native Zutatenprüfung](grok-reports/hoth/alchemy-brew-native.md). Beide neu übernommenen nativen Berichte prüfen Originalausführung gegen den historischen Kitstandf2a77b9; die hier implementierte Funktion wird dadurch nicht selbst als nativ abgenommen dargestellt.

Ein Nichtstapel auf16 tauscht regulär, ohne Effektwortwrite. Zutaten-59..-51 auf16 verbrauchen den Cursor und schreiben die belegten Effektwörter mit signed16-Überlauf; -50/-49 behalten Cursor und Ziel. Bei anderen Zielen kann die frühe Stapelbuchung bereits Zähler ändern, obwohl ein Cursorrest den Tausch verhindert. Ist derselbe Stapel schon anderswo vorhanden, bleibt nur dessen bestehender Slot erhalten; bei anschließendem Tausch wird der angeklickte Slot geleert und sein alter Inhalt kommt an den Cursor.

## Prüfung

`node scripts/check-original-backpack-slot.mjs` prüft2700 synthetische Fälle über alle45 Rucksackziele (fünf Figuren × neun Slots). Vollständige8359-Byte-Erwartungen, Eingabeimmutabilität und Cursor-/Mengenwerte sind unabhängig aufgebaut. Geprüft: genaue Zielablage, Nichtstapeltausch einschließlich16, Waffen ohne PARAM, Schild ohne Rüstungswrite, Stapeldeckel10/20 und Rest, volle alte Stapel am Cursor, verschiedene Stapeltausche, bestehender gleicher Stapel anderswo, frühe Teilbuchung ohne Tausch, alle elf Stapelcodes auf16 mit Überlauf sowie fehlerhafte Eingaben und Subarrays. Beide Hände enthalten dabei absichtlich eine Zweihandwaffe und deren-125-Marker; sie bleiben bei jedem Rucksackfall unverändert.

Zusätzlich bestanden die bisherigen880 Handfälle und270 Code16-Fälle sowie Typecheck. Es wurde kein bestehender Handvertrag durch eine Rucksacksonderregel ersetzt.

Der optionale lokale Prüfer `scripts/check-original-backpack-slot-local.mjs` mit ISHAR2_DIR bindet die hashgeprüfte FRISE.IO direkt: vollständiges Slot9/10-Gate vor Zweihandbehandlung, komplette Gegenhand-cswitch-Tabelle mit ausschließlich Fällen9/10 und Exit für0..8, beide vollständigen Rüstungs-Tauschguards mit Handbedingung, gemeinsame Code16-Auswahl und exakter Slotwrite. Ursprünglicher Puffer und Datei bleiben bytegleich. Lokaler Lauf bestanden; kein neuer Original-EXE-Lauf.

## Grenzen

Es gelten weiterhin die vorhandenen konservativen Klassen-/HP-Empfängergates und unterstützten Codebereiche. Damit wird kein vollständiges pixelgleiches Charakterblatt einschließlich dortiger abweichender Gates behauptet. Inkonsistente Doppelstapel, ungültige Zähler und ein-125-Marker im Rucksack werden abgewiesen. Weitere Ausrüstungsslots, Itembenutzung, Weltübergaben und Code16-Weltrezepte sind nicht Teil dieses Adapters. Browser-/Export-/Reloadabnahme ist getrennt von diesen Funktions- und Originalbyteprüfungen zu dokumentieren.


## Browser und Persistenz

Auf Buildserver4189 geprüft:9 aus Figur1/Rucksack0 gegen16 in Figur2/Rucksack2 tauschen, Cursor16 gezielt in Figur3/Rucksack8 ablegen; anschließend zwei Einzelentnahmen aus-50×3. Der erste Direktdrop ergänzt Figur2/Rucksack3 von9 auf10, der nächste Drop auf den vollen Stapel behält Cursor1; dieser landet gezielt in Figur3/Rucksack7. Export ist während belegtem Cursor gesperrt.

Alle8359 Exportbytes stimmen mit unabhängig direkt geschriebenen Erwartungsbytes überein. Nach Reload zeigt die Oberfläche9/16 an den gewählten Plätzen sowie Stapelmengen1/10/1. Effektwörter123/456, Hände-114/-125 und Rüstung bleiben unverändert. SHA256 b4f848022bb175055e5d20b15bdeba0713603e0f19f539f40461f03f7c491150. Privater Beleg ../analysis-output/backpack-browser-acceptance/browser-check.json; reproduzierbarer Befehl test:original-backpack-browser mit ISHAR2_DIR und optional PLAYTEST_ORIGIN. Die private Projektvorbereitung ist dieselbe wie bei test:original-code16-browser. Keine neue Original-EXE-Ausführung.
