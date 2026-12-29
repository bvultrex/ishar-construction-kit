# Ishar2: originales Formationsgitter

## Vertrag und Adapter

[Alderaans nativer Bericht](grok-reports/alderaan/formation-grid-native.md) belegt das Gitter in SAV7111..7135, MAIN49e6. Die25 Bytes verwenden Index `5*col+row`, mit Spalten0..4 von links nach rechts und Zeilen0..4 von unten nach oben. Die obere Anzeigezeile ist also Zeile4. Wert0 bedeutet leer; Werte1..5 bezeichnen die jeweiligen Partyplätze0..4. Die Bedienung verschiebt diese Marker, nicht Klasse, ID oder Inventar der Figuren.

`readOriginalFormation` liefert eine Kopie der25 Werte. `takeOriginalFormationMarker` entfernt den Marker sofort aus der gewählten Zelle und gibt ihn positiv an den aufrufenden transienten Cursor zurück. `placeOriginalFormationMarker` schreibt den gehaltenen Marker in die gewählte Zelle; deren bisheriger Wert bleibt bei belegter Zelle am Cursor, bei leerer Zelle wird der Cursor freigegeben. Im Original hat der Cursor den negativen Markerwert; die Adapter-API verwendet positive Werte1..5 und überlässt die Cursorrepräsentation dem Aufrufer.

Der Formationspfad prüft keine HP und keine Klasse. Ein verbliebener Marker einer toten oder ausgeschiedenen Figur wird deshalb weder entfernt noch gesperrt. Die natürliche Todesbereinigung ist ein anderer Ablauf und hier nicht ergänzt. Es gibt keine nachträgliche Sortierung und keine erfundene globale Eindeutigkeitsregel für gepatchte Gitter. Für ungültige Saves, Koordinaten außerhalb0..4, Cursorwerte außerhalb1..5 oder Gitterwerte außerhalb0..5 liefern die Funktionen `null`; jede gültige Operation arbeitet auf einer Kopie.

## Prüfung

`scripts/check-original-formation.mjs` prüft1025 Quellen-/Ziel-/Markerfälle über alle25 Zellen und fünf Marker. Vollständige8359-Byte-Erwartungen und Eingabeimmutabilität belegen, dass ausschließlich die gewählte Zelle verändert wird. Zusätzlich geprüft: die genaue native Verschiebe-/Tauschfolge des Berichts, leerer Klick, synthetischer toter/klassenloser Marker, doppelte Marker ohne Normalisierung, Subarrays, Reader-Kopie und fehlerhafte Saves/Koordinaten/Marker. Der Cursor wird nicht in den Save geschrieben.

Der optionale lokale Prüfer `scripts/check-original-formation-local.mjs` mit ISHAR2_DIR bindet die vollständige hashgeprüfte IO-Reader-/Writerfolge an den25-Byte-Block7111, MAINs Schrittweite5 sowie ausgewählte FRISE-Koordinaten-, Aufnahme-, Ablage- und Tauschschreibstellen. Die Quelldateien bleiben bytegleich. Dies ist eine gezielte statische Originalbyteprüfung, keine vollständige Ausführung des FRISE-Handlers.

## Grenzen

Der übernommene native Bericht prüft Originalausführung mit kontrollierten Saves und belegt Verschieben, Tausch, leere Klicks und einen verbliebenen toten Marker samt Reload. Er ist kein neuer nativer Lauf dieses Adapters. Pixelidentische HUD-Kanten, natürliche Todesauslösung, Kampfrelevanz und ein eigener Party-Führer-Index sind hier nicht rekonstruiert. Produktbedienung und deren Export-/Reloadsperren sowie Browserpersistenz werden getrennt durch den Hauptadapter angeschlossen und geprüft.


## Produktbedienung und Browserpersistenz

Der Playtest zeigt nach SAV-Import ein5×5-Gitter mit Zeile4 oben. Klick auf belegte Zelle nimmt deren Marker sofort auf; Zielklick legt ab oder tauscht. Der transiente Originalcursor verwendet dafür id=-marker, wie der FRISE-Pfad. Export, SAV-Laden, Schließen/Neustart und Bewegung sind während des Haltens gesperrt. Normale Itemübergaben sind dann verborgen/gesperrt; umgekehrt ist das Gitter bei gehaltenem Item gesperrt. Der Cursor zeigt ein Symbol mit zugänglichem Markernamen, keine Gegenstandsgrafik. Der Marker kann jederzeit in ein freies Gitterfeld zurückgelegt werden; Escape führt keine erfundene Rückbuchung aus.

Browser4191 tatsächlich geprüft: leerer Klick, Marker1von(0,0)nach(0,4), Tausch2/5 zwischen(1,1)und(4,4), verbliebener Marker3mit HP0von(2,4)nach(2,0). Item9-Aufnahme/Rückgabe vor und nach diesen Aktionen prüft die gegenseitige Sperre ohne Inventar-Nettoänderung. Exportsperre, SAV-Input, Bewegung und Inventaraufnahme während Markerhaltung geprüft. Vollständiger8359-Byte-Export stimmt zur unabhängig direkt aufgebauten Erwartung; HP-/Klassen-/ID-Blöcke bleiben unverändert. Reload zeigt die erwarteten sieben kontrollierten Zellen. SHA256 f12ff50d9356f20bb534d1dd4fd8aa5c64666ed97c9f0741927075df471868a8. Privater Beleg ../analysis-output/formation-browser-acceptance/browser-check.json und formation.png; Gitterlayout visuell geprüft.

Reproduktion: ISHAR2_DIR setzen, vorhandene private Tavernenprojektvorbereitung wie bei test:original-backpack-browser verwenden, Playtestserver starten und test:original-formation-browser ausführen (Standardport4191;4190 ist browserseitig gesperrt). Die neue Browserprüfung erzeugt INPUT/EXPECTED und Screenshot ausschließlich außerhalb des Repos. Typecheck und Produktionsbuild bestanden. Kein neuer nativer Kitexport-Ladefall.
