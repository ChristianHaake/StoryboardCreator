# Auditkorrekturen vom 8. Dezember 2026

Diese Änderungen beheben die neun Code-, Redesign- und Testbefunde des Audits
von `d627ccb` sowie die beiden Empfehlungen zur Abschlussnavigation.
Es erfolgt kein Deployment und keine Änderung des Projektformats 1.7.

## Daten

- Der Decoder erhält bis zu 20 Nutzerfelder zusätzlich zu den endlich vielen
  bekannten Format-Presets. Gleiche Beschriftungen mit verschiedenen stabilen
  Schlüsseln bleiben beim Laden erhalten. Die Begrenzung neuer aktiver Felder
  und die Ressourcenprüfung für Fremddateien bleiben bestehen.
- Bildverarbeitung prüft Upload-Reihenfolge, Szenenexistenz und eine nur im
  Arbeitsspeicher geführte Projektsitzung vor dem Schreiben. Reset, Import,
  Undo/Redo und Unmount machen ausstehende Uploads ungültig. Eine Sitzung wird
  auch beim erneuten Öffnen derselben Projekt- und Szenen-IDs gewechselt.
- Fehlende referenzierte ZIP-Bilder führen zu einer konkreten Fehlermeldung.
  Der Import ersetzt das aktuelle Projekt erst nach vollständiger Validierung.

## Oberfläche und Bedienung

- Menü und Statusmeldungen verwenden zusammengehörige semantische Farbrollen.
  Löschung, Importfehler, Erfolg und PWA-Hinweis behalten lesbaren Kontrast in
  Hell-, Dunkel- und Kontrastmodus. Der Felddialog nutzt die vorhandene primäre
  Aktion; gemeinsame Eingabe- und Buttonfokusringe verwenden `--focus`.
- Lange Szenentitel umbrechen im gemeinsamen Dokumentrenderer.
- Mobile Schrittnamen bleiben für Screenreader vorhanden; `aria-current`
  kennzeichnet das Listenelement statt eines visuell ausgeblendeten Kindes.
- Sortierpfeile melden die neue Szenenposition. Einzelne Szenen nennen beim
  Ein-/Ausklappen ihre Nummer statt eine globale Aktion anzukündigen.
- Fortschritt und Abschlussnavigation liegen außerhalb des umschaltbaren
  Editorpanels. Damit ist „Prüfen & Abschließen“ auch in der Vorschau erreichbar.
  Nach der letzten Szene führt „Weiter zur Prüfung“ ebenfalls zum Prüfschritt.

## WebKit-Skip-Link und verlässliche Tests

Mac-WebKit überspringt gewöhnliche Links bei normalem Tab abhängig von seiner
nativen Tastaturnavigation. Option+Tab erreicht diese Links. Der statische
Skip-Link und der Skip-Link der App erhalten deshalb ausdrücklich `tabindex="0"`. Das Ziel `main`
erhält `tabindex="-1"`: Ohne diese Fokussierbarkeit blieb nach Enter in allen
geprüften Browsern der Fokus auf `body`.

Die Regression verwendet ohne JavaScript einen echten ersten Tab und Enter.
Sie setzt den Fokus nicht programmgesteuert und überspringt WebKit nicht.
Für die anschließende Navigation zu gewöhnlichen Inhaltslinks verwendet sie
WebKits natives Option+Tab; der Skip-Link selbst benötigt keinen Modifikator.

Eine gemeinsame automatische Browser-Fixture beantwortet das externe
Analytics-Skript deterministisch und blockiert externe Berichte. Die
CSP-Integration wird weiterhin separat mit synthetischem Beacon und geprüften
Quellberechtigungen getestet. Projekt-/Offline-/PDF-Tests warten damit nicht
auf fremde Netzwerke. Firefox erhält beim Offline-Umschalten vorübergehend keine Routeninterzeption, damit seine Service-Worker-Navigation nicht vorzeitig mit `NS_ERROR_OFFLINE` abbricht. Die echte Netzwerkabschaltung bleibt aktiv; nach dem Onlinewechsel wird die Analytics-Isolation wiederhergestellt. Der Repository-weite Übersetzungs-AST-Scan hat einen
separaten Zeitrahmen von 15 Sekunden, da Coverage und parallele CI-Prozesse
keine Aussage über die Geschwindigkeit einer Nutzeraktion liefern.

## Verifikation

Mit Node **22.23.3** bestanden: `npm run verify` einschließlich 232 Unit-/
Komponententests, 33 isolierten Domain-Tests, Coverage, Lint ohne Warnungen,
Typecheck, Format-/Formatmatrix-Prüfung, Creator-Prüfsummen, acht Release-Tooltests,
Lizenzprüfung, Produktionsbuild und SEO-Prüfung. Domain-/Store-Coverage:
90,74 % Statements, 85,19 % Branches.

Die 33 gezielten Browserfälle für Auditkorrekturen, App-/SEO-Skip-Link und
Navigation bestanden in Chromium, WebKit und Firefox. Der vollständige
Browserlauf des finalen Produktionsbuilds bestand anschließend mit **331
bestandenen Fällen und 29 dokumentierten Auslassungen** (360 Fälle, 3,8 Minuten,
drei Worker, keine automatischen Wiederholungen). Die Report-Prüfung meldet
`unexpected: 0`, `flaky: 0` und `runner errors: 0`.

Die abschließende Suite lief isoliert gegen einen separat gestarteten
Vite-Previewserver. Ein vorheriger Lauf wurde nach Ausfall seines verwalteten
Prüfservers verworfen; dessen Verbindungsfehler werden nicht als Produktfehler
oder bestandene Fälle gewertet. Die beiden Firefox-Offlinefälle wurden nach der
Fixture-Korrektur zusätzlich isoliert nachgewiesen (fünf bestanden, eine bereits
dokumentierte WebKit-Auslassung).

Im echten Chrome-Browser wurden der korrigierte Dunkelmodus-Dialog samt
Fokusring, das Kopfmenü und der direkte Weg aus der Vorschau zur Prüfung
zusätzlich visuell kontrolliert. Mobile Geometrie und Schrittnamen sind durch
die automatisierten Viewport-Prüfungen belegt.

Reproduzierbare Schlussprüfung mit Node 22.23.3:

```bash
npm run verify
npm run build:recovery
npm run verify:recovery
npm run preview -- --host 127.0.0.1 --port 5196
# In einer zweiten Sitzung:
CI=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:5196 npx playwright test --workers=3 --retries=0
node scripts/check-playwright-report.mjs
```

`build:recovery` und `verify:recovery` bestanden mit Node 22.23.3. Audio- und
Bildprojekte behalten Metadaten, Kommentare und Bildprüfsummen im Austausch
zwischen Haupt- und Recovery-Build. Das ist kein Deployment-/Produktionsrollback.

Der Paket-Audit meldete bei dieser UI-Abnahme noch **sieben moderate Entwicklungsabhängigkeits-
meldungen**, keine hohen oder kritischen. Der geprüfte automatische Fix würde
unter anderem `vite-plugin-pwa` auf 1.1.0 zurückstufen und den Lizenzprüfer auf
5.0.1 wechseln, der Node >=24 statt der gepinnten Node-22-Laufzeit benötigt.
Diese inkompatiblen Toolchain-Wechsel wurden nicht als Teil der UI-/Datenkorrektur
übernommen; Paketdateien und Lockfile bleiben unverändert. Die anschließende, gesondert beauftragte [Toolchain-Aktualisierung](dependency-upgrade-2026-12-08.md) schließt diese Lücken; der neue Auditstand ist dort dokumentiert.

Nicht durch lokale Browserautomation ersetzt: echte Smartphones/verwaltete
iPads, nativer Safari-Offlinebetrieb, aktuelle Screenreader-Abnahme,
Betreiberfreigaben der Rechtstexte und Stage-/Produktionsdeployment.
