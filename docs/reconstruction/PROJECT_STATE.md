# Konsolidierter Projektstand

## Einordnung

Vorhanden ist ein funktionierender Toolkit-Prototyp mit spielbarem Ishar2-Browserausschnitt und vielen nachgewiesenen Format-/Laufzeitbausteinen. Die vollständige Rekonstruktion beider Spiele und ein universeller Content-Editor sind nicht abgeschlossen. Ishar1 ist im Produktanschluss deutlich hinter Ishar2. Eine belastbare Gesamt-Prozentzahl wird nicht aus Dateizahlen oder Testfällen abgeleitet.

## Belegte Lieferstrecken

| Bereich | Aktueller belastbarer Stand | Wesentliche Grenze |
|---|---|---|
| Ishar2-Inventar | Aufnahme/Weitergabe unterstützter Codes, Rucksack-Direktablage/Tausch, Stapel/Restmengen, Hände/Zweihandreservierungen, Ausrüstungsplatz12, Code16-Effektwörter; ausgewählte Browserexports bytegleich | Weitere Codes/Ausrüstung/Originalgates, Benutzen, Weltinteraktionen und vollständiges Original-HUD fehlen |
| Ishar2-Party | Formation mit Aufnahme/Versetzen/Tausch und Cursorinterlocks; Party-Goldauswahl/-Transfer mit signed16 und Zielgates | Natürlicher Tod/Kampfbezug, vollständige Charaktersteuerung und native Ladung der neuen Kitexports offen |
| Ishar2-Handel/Taverne | Ausgewählter Originalkauf inkl.Stapel und Mahlzeit/Lauschen mit Export/Reload geprüft | Kein allgemeiner NPC-/Dialog-/Questabschluss; negative Goldzustände im älteren Shop-/Tavernenadapter sind nicht vollständig rekonstruiert |
| Formate/Originalmod | Hashgebundene CONT-/ALIS-/A1-/SAV-Bausteine, gezielte Patches und Quellschutz; sichtbarer LOGO-Palettenmod beider Spiele nativ berichtet und Zielhashes geprüft | Kein beliebiger neuer Content mit vollständig nachgewiesener Original-Ausführung |
| Ishar1 | MAIN/SAV-Struktur, Rohfeldwriter/-editor, lokaler Inventarvertragsabgleich; alte unbestätigte Charaktermap gesperrt | Keine durchgängige Produkt-Party-/Inventar-/Handelsstrecke und keine native Abnahme einer neuen Inventar-SAV |
| Originale Laufzeit | Viele lokale/native Teilnachweise zu Loader, Grafik, Scheduler und Bytecode | Kein vollständig nachgewiesener Gesamtstart und vollständiger Spielablauf der rekonstruierten Engine |

## Große offene Bereiche

Originale KI, vollständiger Kampf/Zauber/Effekte, Tod/Respawn, Dialoge/Quests/Trigger, sämtliche Karten-/Gebiets-/Türzustände, komplette Grafik-/Audio-/UI-Kompatibilität sowie Ressourcenabhängigkeiten und neue Inhalte mit Originalexport. Die authored Demo-Begegnungen ersetzen diese Originalsysteme nicht.

## Nachweis- und Lieferstatus

Lokale Funktionstests, lokale Originalbytebindung, Browserbedienung und Original-EXE-Ausführung sind getrennte Abnahmen. Die aktuellen Browserpfade wurden für ausgewählte kontrollierte Saves vollständig byteverglichen; das belegt keine allgemeine Spielkompatibilität. Aktuelle Remote-CI wurde in dieser Bestandsaufnahme nicht erneut ausgewertet. Laut Lieferjournal ist0b05b0c die letzte feste browserabgenommene Tavernen-Testlieferung; die danach gepushten Inventar-/Formations-/Goldänderungen sind neuer und noch nicht als neues konsolidiertes ZIP ausgeliefert.

## Grok und offene Fremdbelege

Grok steht laut Nutzer mangels Credits derzeit nicht zur Verfügung. Keine laufenden Grok-Aufgaben oder künftigen Lieferungen voraussetzen. Letzter geholt/veröffentlichter Berichtsstand:257fd54, Nachtrag104 von Alderaan (Party-Gold nativ, Kitvergleich statisch). Hoths letzter gelesener Zwischenstand: WIU1 gespeichert/neugeladen/erneut gespeichert, Diff-Auswertung noch offen; weitere WIU-Läufe und anschließend hashgleicher Tavernenexport noch ohne veröffentlichten Abschluss. Daraus wird keine Abnahme geschlossen. Vorhandene Berichte bleiben nutzbar; fehlende Originalausführungsbelege müssen später unabhängig erbracht werden.

## Sinnvolle nächste Reihenfolge

1. Den jetzigen Quellstand in einer neuen festen Testlieferung zusammenführen und die wichtigsten vorhandenen Abläufe zusammenhängend prüfen.
2. Ausstehende native Export-/Reloadabnahmen und bekannte semantische Randfälle abarbeiten, insbesondere signed-Gold in älteren Commerce-/SAV-Editorpfaden; keine nur ähnliche Originalfolge als hashgleichen Beleg werten.
3. Einen zusammenhängenden Originalspielpfad mit Weltinteraktion, NPC und Zustandsfortschreibung schließen; danach die großen Lücken in Kampf/KI/Quests gezielt angehen. Ishar1 separat mit eigener Abnahmematrix fortführen.

Detaillierte Belege: [Abnahmetabelle](ACCEPTANCE_STATUS.md), [Arbeitsjournal](CURRENT_REVIEW_2026-11-14.md), [Gesamtumfang](PLAN.md). Historische Offenmarkierungen in den langen Journals sind gegen die jüngsten Nachträge zu lesen.
