# Feste Testlieferung: zusammengeführte Abläufe

Enthalten sind die bisherigen Ishar-2-Teilpfade für Rucksack und Hände, Stapel/Restmengen, Zweihandreservierungen, Ausrüstungsplatz12, Code16-Effektwörter, Formation, Party-Gold, Händlerkauf und Taverne (Essen/Lauschen). Save-Export und erneutes Laden erhalten die jeweils unterstützten Originalfelder. Der getrennte Ishar-1-Rohfeldeditor bleibt enthalten; die alte unbestätigte Charaktermap bleibt gesperrt.

## Starten

Anleitung in README_TEST_BUILD.txt. Die genaue Quellrevision und alle ausgelieferten Dateihashes stehen in BUILD_MANIFEST.json. Frühere Pakete werden nicht überschrieben. Nach Start zeigt die Übersichtsseite die Buildkennung; bei Versionsvergleich die Seite neu laden.

Originalarchive, Spielstände, Skriptlistings und private Testbilder sind nicht enthalten. Eigene Projekte vor Tests exportieren. Originaldateien werden nur eingelesen; Bearbeitungen als neue Kopien exportieren.

## Zusammenhängend prüfen

1. Eigene passende CONT-Karte und SAV-Arbeitskopie im Projekt/Playtest laden, Originalgrafiken über Asset Lab importieren.
2. Einen Gegenstand aufnehmen, einen konkreten Rucksackplatz wählen, dort tauschen und den alten Gegenstand an eine andere Figur geben. Einen Stapel bis zum Deckel ergänzen; Rest am Cursor an einen anderen passenden Platz geben.
3. Handpanel öffnen. Nichtstapel gegen Handstapel tauschen und den vollständigen alten Stapel weitergeben. Waffenprofile aus eigener PARAM.IO laden; Zweihandablage, reservierte Gegenhand, Entnahme und Rückgabe prüfen.
4. Einen unterstützten Code -89..-82 an Ausrüstungsplatz12 tauschen, das alte Teil einer anderen Figur anlegen. Rüstungswerte und anschließend Export/Reload vergleichen.
5. Code16 gegen einen Nichtstapel tauschen: beide Gegenstände bleiben erhalten, die Effektwörter ändern sich nicht. Bei den belegten Zutaten -59..-51 gilt hingegen die ursprüngliche Konversion mit Wortüberlauf; -50/-49 verbleiben am Cursor.
6. Im Formationsgitter einen Marker versetzen und zwei Marker tauschen. Während ein Marker gehalten wird, sind Export/Laden/Bewegen und Itemübergaben gesperrt. Umgekehrt sperrt ein gehaltenes Item das Gitter.
7. Party-Gold auswählen (+1/-1 oder Alles), an den Cursor übernehmen und einen Empfänger wählen. Bis zur erfolgreichen Übergabe bleibt der Bestand unverändert. Selbstübergabe und Abbrechen ändern den Bestand nicht. Tote/ausgeschiedene Ziele nehmen kein Gold an.
8. Eine originale Taverne betreten: Lauschen schließen, Essen bestätigen, die getrennte Essensnachricht schließen, danach verlassen. Zahlung/Nahrung/Zeit und Export/Reload vergleichen. Während der Nachrichtenphase bleiben andere Aktionen gesperrt.
9. Beim Originalhändler Ware auswählen und einer Figur übergeben. Stapeldeckel, Geldmangel und Rückgabe der gehaltenen Ware prüfen. Das Originalsortiment ist nur Kaufen, kein Verkaufspfad.
10. Auf CONT1 die unterstützten Bodenobjekte9/10 aufnehmen/übergeben;9 kann wieder vor die Gruppe gelegt werden. Gold10 wird gutgeschrieben und der Beutelbetrag geleert. Nach jeder abgeschlossenen Teilfolge einen Export und Reload prüfen.

Die automatische Gesamtprüfung und ihre Abgrenzung stehen in TEST_BUILD_VALIDATION.md. Ein daneben ausgelieferter Abnahmebericht nennt die tatsächlich geprüfte ZIP, Hashes und Ergebnisse.

## Optionaler lokaler Händlerzugang

Für Originalhändler und Figuren kann vor dem Serverstart ISHAR_MERCHANT_LISTING auf die eigene MARCHAND.IO.asm gesetzt werden. Benachbarte OBJET.IO.asm-, IO.IO.asm-, EAFF.IO.asm-, MAIN.IO.asm- und Figurenskriptlistings werden nur über127.0.0.1 bereitgestellt. Ohne diese lokalen Quellen bleiben die entsprechenden Originaldatenpfade begrenzt; Projekt-Händlerdaten funktionieren getrennt davon.

## Grenzen

Dies ist eine feste Entwicklungs-Testlieferung, kein vollständiger Nachbau. Vollständige Original-Laufzeit, Kampf/KI, Zauber, Quests, alle Karten-/Türzustände, weitere Items/Ausrüstung und allgemeine Weltinteraktionen fehlen. Die Browserprüfung kontrolliert ausgewählte Saves und sämtliche Exportbytes, ersetzt aber keine neue Original-EXE-Abnahme. Negative Goldzustände nach signed16-Überlauf werden in der Party angezeigt und übertragen; die älteren Händler-/Tavernen-/Savecodec-Randfälle sind dafür noch nicht vollständig rekonstruiert. Nicht für reguläre Handelsprüfungen mit solchen synthetischen Überlaufzuständen fortsetzen.

Ishar1 hat Struktur-/Rohfeldwerkzeuge, aber keinen gleichwertigen vollständigen Gameplay-Anschluss. Zusätzliche authored Inhalte haben nicht automatisch einen belegten Originalexport. Grok wird für diese Lieferung nicht verwendet; offene Fremdbelege bleiben offen.
