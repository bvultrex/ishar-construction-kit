# Code16: korrigierter Handadapter

## Geprüfter Umfang

Quellbasis f2a77b9. Die statische Prüfung [Quesh](grok-reports/quesh/code16-effects-check-f2a77b9.md) und der native [Nichtstapel-/Zweihandbericht](grok-reports/alderaan/code16-nonstack-swap-native.md) bestätigen D1: Ein Nichtstapel auf Handcode16 muss regulär tauschen. Der bisherige Adapter leitete auch solche Codes in die Effektarithmetik, schrieb über NaN einen Akkumulator auf0 und löschte den Cursorgegenstand. Das ist korrigiert.

Nur eingehende Stapel nehmen bei Ziel16 den Effektpfad. Codes-59..-51 verwenden weiterhin die belegten Akkumulatorformeln; -50/-49 behalten den Cursor. Code16 ist nun als gewöhnlicher Nichtstapel für Entnahme, Porträttransfer und Handtausch zugelassen. Nichtstapel9 auf16 tauscht, Code16 kommt an den Cursor; die Effektwörter bleiben unverändert. Zweihandwaffen führen zuerst die normale PARAM-Prüfung aus, reservieren eine freie Gegenhand mit-125 und werden bei belegter Gegenhand abgewiesen. Auch die Gegenrichtung16 auf9 ist unterstützt.

D2 ist im nativen Bericht als kontrolliert gepatchter, inkonsistenter Ausgangszustand bestätigt: Ziel16/Gegenhand-125. Der Originalaufruf L_03b98 gibt die Reservierung vor dem Effektzweig frei. Der Adapter löscht sie jetzt sowohl bei erfolgreicher Umwandlung als auch bei -50/-49 mit verbleibendem Cursor. Daraus wird keine reguläre Erreichbarkeit dieses Zustands behauptet.

## Prüfung

- Neuer quellenfreier Prüfer: node scripts/check-original-code16-adapter.mjs.270 Fälle über alle fünf Charaktere und beide Hände: Nichtstapel-/Zweihandtausch, freie/belegte/reservierte Gegenhand, Effekt- und Abbruchpfad, Code16-Entnahme/Porträttransfer, Subarray sowie ungültige Cursorzustände. Vergleich vollständiger Erwartungsbytes und unveränderter Eingabe.
- Bestehende880 Stapel-Handfälle und825 Code9-Transferpfade bestanden; Typecheck bestanden.
- Lokaler FRISE-Prüfer test:original-stack-hand-contract-local ergänzt um vollständiges Effekt-Gate03053 und beide Sentinel-Löschblätter03bb8/03bde, bestehender Aufruf02e32→03b98 bleibt gebunden. Geprüft mit lokaler hashgebundener FRISE.IO; Originaldatei unverändert.

## Grenzen

Die nativen Berichte sind fremde Originalausführungsnachweise gegen f2a77b9, nicht ein neuer Original-EXE-Lauf dieses korrigierten Adapters. Hoths [Code16-/Reservierungsbericht](grok-reports/hoth/code16-reservation-native.md) bestätigt ausgewählte Effekt- und Reservierungsfälle separat. Die nachfolgende Browserabnahme schließt den geprüften Nichtstapel-D1-Pfad; weitere Browserfälle bleiben offen. Weitere Nichtstapelcodes, direkter Rucksack-Klicktausch und Code16-Welt-/Alchemiesemantik bleiben außerhalb dieser Korrektur. Keine neuen fachlichen Namen für die Akkumulatoren eingeführt.


## Browserabnahme des korrigierten D1-Pfads

Reproduzierbarer Prüfer: ISHAR2_DIR setzen und node scripts/check-original-code16-browser.mjs ausführen, optional PLAYTEST_ORIGIN setzen (Standard4188). Der Prüfer nutzt die vorhandene private Tavernenprojektdatei unter ../analysis-output/tavern-listen-browser-2026-11-15/ und die hashgebundene S.SAV. Er schreibt synthetisch veränderte INPUT/EXPECTED.SAV und Metadaten ausschließlich nach ../analysis-output/code16-browser-acceptance; keine Originalmaterialien im Repo. Die unabhängige Erwartung wird über direkte Slotwrites aufgebaut, ohne den Transferadapter zu verwenden. Die Position ist bereits row17/col56/map3/facing3 synchronisiert; keine Weltbewegung im Test.

Auf korrigiertem Buildserver4188 tatsächlich geprüft: Code9 aus Charakter1/Rucksack0 aufnehmen, Charakter2-Handpanel öffnen, gegen16 in Hand9 tauschen, Cursor16 an Charakter3/Gepäck übergeben. Export bleibt bei beiden belegten Cursorzuständen gesperrt. Der vollständige Export stimmt in sämtlichen8359 Bytes mit der unabhängigen Erwartung überein; Effektwörter123/456 bleiben erhalten. SHA256: b1af291f9510256957aa3699f51374dacdd3f326a01db9ade1289e29273ec2fb. Nach Reload zeigt die UI Code9 in Charakter2/Hand9 und Code16 in Charakter3/Rucksack0 sowie freigegebenen Export. Privater Beleg: ../analysis-output/code16-browser-acceptance/browser-check.json.

Dies schließt Browser/Export/Reload für diesen D1-Nichtstapeltausch. Zweihand- und D2-Browserabläufe wurden damit nicht zusätzlich gespielt; deren Adapter-/Originalberichtsnachweise bleiben getrennt.


## Abgleich Nachtrag102 gegen da466ac

Der neue [D1/D2-Prüfvertrag](grok-reports/quesh/code16-nonstack-swap-d1d2-contract.md) bewertet f2a77b9, nicht den inzwischen gepushten Fixda466ac. Der tatsächliche Remote-Branch wurde über git ls-remote mit vollständigem SHA da466ac4ade771a4e146cecd50b91b3dd155a9dc bestätigt. Cupero ist über den neuen Stand und das vollständige Fetch-Refspec informiert.

Die zusätzlichen U3-/U11-Varianten sind nun über beide Hände und alle fünf Figuren geprüft: Einhandwaffe auf16 bei belegter Gegenhand; gehaltenes16 auf Zweihandwaffe mit Gegenhand-125. U11 gibt die regulär bestehende Reservierung frei und tauscht die Waffe an den Cursor, ohne Effektwörter oder andere Bytes zu verändern. Zusammen270 quellenfreie Fälle. D2-Zustand Ziel16/Gegenhand-125 bleibt ausdrücklich ein defensiver Fall; die Handwahl ist symmetrisch.

Der lokale Prüfer leitet zusätzlich die IO-Save-Abbildung für Effektwörter10/12, Inventar1036/150B, Zähler7629/100B und Rüstung1336/5B aus vollständiger hashgebundener Reader-/Writerfolge ab. Cursor-Code2d16, Cursor-Mengen4bbc und Cursor-Entity2fc0 liegen außerhalb aller gespeicherten MAIN-Bereiche.

U10 (Direktklick-Tausch im Rucksack) bleibt eine Produktlücke. Die vorhandene Porträtablage sucht freien Platz und ist kein Ersatz dafür. Dieser Bericht schließt weder U10 noch Code16-Boden-/Weltinteraktionen oder weitere Original-UI-Abläufe.


Nachtrag U10: Der zuvor offene Rucksack-Direkttausch ist inzwischen im gemeinsamen Slotadapter und Browser angebunden; [ORIGINAL_BACKPACK_SLOTS.md](ORIGINAL_BACKPACK_SLOTS.md) dokumentiert2700 Fälle, lokale Originalgates und bytegleiche Browserpersistenz. Die frühere U10-Offenmarkierung oben ist damit historisch. Weltbenutzung und vollständige Originalgates bleiben offen.
