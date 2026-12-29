# Ishar2: Party-Goldtransfer

## Originalvertrag und Adapter

Bezug: Alderaans [nativer Party-Goldbericht](grok-reports/alderaan/party-gold-transfer-native.md), Nachtrag104. Dessen sieben synthetisch vorbereitete Originalfälle belegen Teiltransfer, Volltransfer mit Tausenderübertrag, Nullbetrag, signed16-Überlauf, Selbstablage und Ablehnungen bei totem/ausgeschiedenem Ziel samt Reload. Die privaten Rohsaves liegen hier nicht vor. Der Bericht bewertet den Kitstand6e4ee7c statisch, nicht den neuen Adapter nativ.

`readOriginalPartyGold(bytes,carrier)` liest beide Wörter bei1006+2c und1026+2c als signed16 BE. Er korrigiert die Anzeige und die Eingaben dieses neuen Party-Pfads, ohne die bestehende unsigned-Commerce-/Savecodec-Semantik pauschal zu verändern. Insbesondere bleiben Shop und Taverne eigenständige Pfade.

`transferOriginalPartyGold(bytes,source,target,amount)` liefert eine neue SAV-Kopie und eine kopierte Betragspaarung, oder `null` ohne Write. Ziel-HP muss >0 sein und Zielklasse darf nicht255 sein. Die Quelle wird vom Auswahl-UI aufgelöst; der Transferkern erfindet kein zusätzliches Quellen-HP-/Klassengate. Beide Goldwörter und die Auswahl werden als signed16 behandelt. Auswahl, Quelle/Ziel und Cursor-7 bleiben transient; die persistenten Bodenfund-Beträge14/16 werden nicht verwendet.

Der Betrag wird erst nach gültigem Ziel von der Quelle abgezogen. **FRISE043e2/043ea prüft ausdrücklich das Debit-Fehlerflag**, bevor Quelle oder Ziel geschrieben werden. Eine unzureichende Quelle bewirkt deshalb keinen Transfer. Anders als beim separaten NPC-Unterprogramm darf hier kein Empfänger trotz gescheitertem Abzug gutgeschrieben werden. Die Quelldaten werden vor dem erneuten Lesen des Zielgoldes geschrieben. Bei identischer Quelle und Ziel führt die kanonische Selbstablage daher netto zu unveränderten Bytes.

Wichtige Präzisierung der Betragssperre: Der Originalauswahlpfad04329 vergleicht **beide Wörter auf ungleich0**, mit OR; er prüft nicht >0 wie der separate NPC-Helfer. Darum lehnt der neue Kern nur das Nullpaar ab und erhält auch nichtkanonische signierte Paararithmetik. Beispielsweise bleibt ein übergelaufener Tausenderwert negativ. Daraus wird keine native Abnahme sämtlicher negativer Auswahlanzeigen abgeleitet; diese sind im Originalbericht ausdrücklich offen. Ungültige Saves, Charakterindizes, Auswahlformen oder Werte außerhalb signed16 werden abgewiesen.

## Prüfung

`node scripts/check-original-party-gold.mjs` prüft907 kombinierte Quellen-/Ziel-/Betrags-/Native-Beispielfälle, zusätzlich signierte und nichtkanonische Werte, Null-/Debit-/Zielgates, ungültige Auswahl, Subarrays und unveränderte Eingaben. Die kanonischen Erwartungen verwenden unabhängig skalare Geldarithmetik, nicht die produktiven Additions-/Abzugshilfen. Vollständige8359-Byte-Vergleiche erhalten sämtliche Fremdbytes, darunter Bodenfund14/16, Inventar, HP, Klasse, IDs und Formation. Die beschriebenen GLDA–GLDG-Fälle sind mit ihren tatsächlichen übertragenen Beträgen nachgebaut; ein einzelner Plus-Klick wird nicht fälschlich als nativ bewiesener Zweierschritt interpretiert.

`node scripts/check-original-party-gold-local.mjs` benötigt ISHAR2_DIR. Hashgebundene FRISE.IO und die vollständig dekodierte IO-Reader-/Writerfolge binden die Gold-/HP-/Klassenfelder, Nichtnull-Betragsgate, Cursor-7, Zielgate, Debit-Aufruf und Fehlerzweig sowie sämtliche Quellen-/Zielwrites und deren Reihenfolge. Die Originaldateien bleiben bytegleich. Lokaler Lauf und quellenfreie Fälle bestanden; Typecheck bestanden. Dies ist eine gezielte statische Originalbyteprüfung, keine vollständige FRISE-Ausführung oder neue Original-EXE-Prüfung.

## Grenzen

Die Benutzeroberfläche muss ihre Auswahl-/Cursorphasen und Sperren selbst halten und wird vom Hauptadapter ergänzt. Schrittbeschleunigung, Auswahlrechtecke und All-Auswahl existieren getrennt in original-gold-selection.ts; der neue Transferadapter bildet keine Mauswiederholung oder Zeitbasis nach. Neue Browser-/Export-/Reloadabnahme ist getrennt zu dokumentieren. Eine native Ladung des neuen Kitexports, negative Auswahlanzeigen sowie die legacy unsigned-Commerce-/Savecodec-Felder bleiben offene beziehungsweise getrennte Aufgaben.


## Browser und Produktanschluss

Goldauswahl mit einzelnen+1/-1-Klicks und Alles-Auswahl nutzt den bestehenden Auswahlhelfer. Nach jedem Einzelklick wird die Releasephase angewendet; Haltebeschleunigung und originale Klickgeometrie sind damit nicht nachgebaut. Auswahl und Übergabe halten den transienten Cursor-7, sperren Export/Laden/Bewegung/Itemaktionen und Formation. Vor erfolgreichem Zielklick wird kein Gold abgebucht; Abbrechen verändert keine SAV-Bytes. Bei totem/ausgeschiedenem Ziel bleibt die Übergabe gesperrt. Die Party-Goldanzeige liest jetzt signed16; ältere unsigned-Commerce-/Savecodec-Felder bleiben getrennte offene Arbeit.

Browser4192 geprüft: Abbruch ohne Abbuchung, Selbsttransfer, Teilbetrag2, Rest/Alles-Transfer, Empfängerüberlauf auf(-32767,900), Nullquelle, Zielgates sowie Auswahl-/Cursorsperren. Vollständiger8359-Byte-Export und Reload entsprechen unabhängig direkt geschriebenem EXPECTED. HP/Klasse/IDs, Formation, Inventar und Bodenfund14/16 bleiben unverändert. SHA256480bc07caefbed0b8cad75bbb6c8db7d6d951ba9555d9f473bb4a14ef6aff401. Privater Beleg ../analysis-output/party-gold-browser-acceptance/browser-check.json.907 Fälle, lokaler FRISE/IO-Vertrag, bestehende Commerce- und7500 Tavernenfälle, Typecheck und Produktionsbuild bestanden. Kein neuer nativer Kitexport-Ladefall.
