# Ishar 1: lokaler Abgleich des Inventarvertrags

Bezug: Alderaans [statischer Inventarvertrag](grok-reports/alderaan/ishar1-inventory-contract.md), Nachtrag103, und das lokale DOS-Profil. Der neue Prüfer `scripts/check-ishar1-inventory-contract-local.mjs` benötigt `ISHAR1_DIR` und liest ausschließlich `MAIN.IO`, `FRISE.IO` und `PARAM.IO`. Keine SAV-Datei wird geändert oder erzeugt, kein Produktwriter oder Browserpfad freigeschaltet.

## Lokal gegen Originaldateien geprüft

- Alle drei vollständigen SHA256-Profile stimmen mit den berichteten Präfixen überein. Das vorhandene `deriveIshar1SaveLayout` prüft die vollständige deckungsgleiche MAIN-Reader-/Writerfolge mit107 Feldern und5216 Dateibytes.
- Acht abgeleitete Felder sind bestätigt: Inventar MAIN1568→SAV498/130B; HP1542→468/10B; Klasse1664→728/5B; Konstitution168c→748/5B; Rüstung16d4→783/5B; Stapel3e22→4971/50B sowie Akkumulatoren3e54/3e56→10/12. Cursor1506, Cursorentity1742, Cursormengen403a und Bogenflag137f überschneiden keinen gespeicherten MAIN-Bereich.
- MAIN-Dimensionen belegen26 Inventarbytes und10 Stapelbytes je Charakter. PARAMs vollständige ausgewählte Initialisierungsschleife bindet den Nullwrite samt innerem0..12-/äußerem0..4-Gate und beiden Rückkanten: fünf Charaktere mit jeweils13 Slots.
- FRISEs ausgewähltes unteres Porträtgate bindet HP>0 und Klasse≠-1. Die Entnahmeprüfung weist0 und-125 ab. Die gesamte siebenfach verknüpfte Zweihandcode-Auswahl ist verglichen, einschließlich beider Reservierungswrites und beider Gegenhandfreigaben samt Aufrufen.
- Beide ausgewählten Ausrüstungsspeicherpfade schreiben Code+5. Die komplette Verzweigung zur Stapeldeckelwahl ist gebunden: -57→5, -58→20, andere Codes im geprüften Stapelband-66..-57→10. Die Mergearithmetik selbst wird hier nicht ausgeführt.
- Ursprüngliche Quellpuffer und die erneut gelesenen Dateien bleiben bytegleich. Lokaler Lauf des neuen Prüfers bestanden.

## Grenzen

Dies ist eine gezielte statische Originalbyte-/I/O-Bindung, keine vollständige FRISE-Ausführung. Nicht alle Aussagen des Berichts sind damit lokal abgenommen: Klickkanten, Rüstungswerte, Konstitutionsgates, Rekrutierungsaltzustand, vollständige Einzel-/Ganzstapel-/Mergepfade und native Bedienung bleiben getrennte Aufgaben. Die HP-/Inventarblöcke sind im bestehenden Save-Layout weiterhin `opaque`; ihre Bereichslage ist bestätigt, nicht durch einen neuen nativen Ladefall ihre Wort-Endianness. Die beiden skalaren Akkumulatoren sind aus der I/O-Sequenz als BE16 ausgewiesen. Der Bericht trägt die Inventar-BE16-Semantik als Interpreterableitung; dieser Prüfer erhebt dafür keinen zusätzlichen nativen Nachweis.

Die bestehende Sperre der veralteten Ishar1-Charaktermap bleibt bestehen. Der bereits vorhandene generische Rohfeldwriter ist davon zu unterscheiden; der neue Prüfer ruft ihn nicht auf. Ein vollständiger Ishar1-Inventaradapter oder ein exportierter Inventareingriff wird nicht behauptet.
