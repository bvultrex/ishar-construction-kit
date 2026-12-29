# Prüfplan dieser festen Testlieferung

Die Quellrevision wird durch BUILD_MANIFEST.json festgelegt. Die Abnahme erfolgt auf den unveränderten Paketdateien, nicht auf einem später überschriebenen Repo-dist.

## Prüfstrecken

- 28 quellenfreie Prüfprogramme für Codecs, Palette/Szenen, Items/NPC-Teilpfade, Savefelder, Inventar/Waffen/Stapel/Code16/Rucksack/Formation/Gold/Ausrüstung, Taverne, Händler, Ishar1-Schutz/Rohfeldwriter, Modkopierer und ausgewählte physische Laufzeitbausteine.
- Typecheck und Produktionsbuild.
- Hashvergleich jedes Nutzfiles zwischen Manifest, Paketordner und ZIP; keine Originalressourcen/SAVs/EXEs oder privaten Belege im Paket.
- Frischer Produktionsabhängigkeits-Installationslauf in einer isolierten Kopie außerhalb des Entwicklungsrepos, dort Start und acht HTTP-Routen samt Buildkennung/Root-Assets.
- Zusammenhängende Browserfolge auf einer fortgeschriebenen synthetischen Ishar2-SAV: Asset-Lab-Import, Rucksack/Code16/Stapel, Handtausch, Zweihandreservierung, Ausrüstung12, Formation, Gold, Taverne/Lauschen, Händler sowie Boden9/Gold10. Alle Export-Checkpoints werden vollständig byteverglichen und erneut geladen.
- Zusätzliche getrennte Browsergrenzfälle für Lauschen, Code16, Rucksack, Formation und Party-Gold (inkl.signed16-Überlauf).

## Abgrenzung der Gesamtfolge

Die Party-/Inventarwerte sind kontrollierte Testwerte in einer Kopie der hashgebundenen lokalen S.SAV. Originale bleiben unverändert. Die Gesamtfolge wird über denselben fortgeschriebenen Save geprüft. Für den Wechsel vom CONT3-Tavernenabschnitt zum CONT1-Händlerabschnitt werden ausschließlich Kamerafelder gezielt gepatcht und gesondert dokumentiert. Das ist kein Nachweis eines originalen Gebietswechsels und keine vollständige Spielsimulation.

Erwartete Savebytes werden direkt und unabhängig aufgebaut; die produktiven Transfer-/Zahlungsfunktionen erzeugen nicht ihre eigenen Erwartungen. Die lokalen Originaldateien und ein bewusst begrenztes Originalgrafik-Testarchiv liegen nur im privaten Prüfbereich, nicht in der Lieferung.

Der tatsächliche Abnahmebericht liegt neben der ZIP als testbuild-COMMIT-VALIDATION.md. Er enthält Paket-SHA256, Quellcommit, Dateianzahl und konkrete Pass-/Fail-Ergebnisse. Fehlende Original-EXE-Prüfungen werden dadurch nicht geschlossen.
