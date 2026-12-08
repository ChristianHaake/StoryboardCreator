# Manuelle Geräteabnahme: Smartphone, iPad, Safari und PWA

Stand: 8. Dezember 2026. Ziel: Version 2.0.0 auf
[sbc.haak3.de](https://sbc.haak3.de). Diese Checkliste ist eine Vorlage;
physische Geräteprüfungen sind noch nicht durchgeführt. Pro Gerät einen
eigenen Durchlauf dokumentieren.

## Testmatrix und Protokoll

| Gerät                                      | Browser/Modus                             | Status |
| ------------------------------------------ | ----------------------------------------- | ------ |
| iPhone, aktuelle unterstützte iOS-Version  | Safari                                    | offen  |
| iPhone                                     | Zum Home-Bildschirm hinzugefügte PWA      | offen  |
| Android-Smartphone                         | Chrome; installierte PWA, falls angeboten | offen  |
| iPad, aktuelle unterstützte iPadOS-Version | Safari, Hoch- und Querformat              | offen  |
| iPad                                       | Zum Home-Bildschirm hinzugefügte PWA      | offen  |
| Schul-iPad mit MDM                         | Safari und PWA gemäß Schulrichtlinie      | offen  |

Für **jeden** Durchlauf Gerät/Modell, OS-Version, Browser-Version, MDM-Profil,
Datum, prüfende Person und Netzwerk (WLAN/Mobilfunk) eintragen. Zu jedem
Fehler: Schritt, erwartetes/tatsächliches Ergebnis, Screenshot oder Video und
GitHub-Issue notieren. Keine echten Schülerdaten verwenden.

## Durchführung pro Gerät

Ausgangslage: Frisches Browserprofil oder vorhandene lokale Daten dokumentieren.
Ein kurzes Testprojekt mit zwei Szenen anlegen, Text, Bild und Alt-Text ergänzen.
Zusätzlich einen langen Szenentitel und langen Fließtext verwenden.

- [ ] **Start und Orientierung:** Alle Formatgruppen, Hilfe und Einstieg sind
      erreichbar. Pflichtangaben sind erkennbar. Kein horizontaler Seitenüberlauf.
- [ ] **Touch und Layout:** Szenen hinzufügen, einklappen, per Schaltflächen
      verschieben, löschen und rückgängig machen. Trefferflächen sind gut bedienbar.
      Hoch-/Querformat und Bildschirmtastatur verdecken keine aktive Eingabe oder
      Aktion. Auf iPad auch Editor/Vorschau und geteilte Ansicht prüfen.
- [ ] **Daten erhalten:** Nach jeder Eingabe Speichermeldung abwarten, Seite
      neu laden, Browser/PWA schließen und erneut öffnen. Texte, Reihenfolge, Bild,
      Alt-Text und Kommentare bleiben erhalten. Browser-Zurück/Vorwärts und
      Sprachwechsel verlieren keine Eingabe.
- [ ] **Bildimport:** Foto aufnehmen und vorhandene JPEG/PNG-Datei auswählen;
      HEIC auf Apple-Geräten zusätzlich versuchen. Vorschau, Ausrichtung, Alt-Text
      und erneutes Öffnen prüfen. Auf dem MDM-iPad beide Quellen getrennt testen.
- [ ] **Projektdatei:** Über „Datei“ eine `.storyboard` speichern. Speicherort
      und Dateiname prüfen. Datei in Dateien/Downloads finden, in einem zweiten
      Browserprofil oder Gerät importieren und Inhalt samt Bild/Kommentaren
      vergleichen. Ersetzungsdialog einmal abbrechen: bestehendes Projekt bleibt.
- [ ] **PDF:** PDF aus Editor und Export-Schritt laden. Datei öffnen und jede
      Seite auf Lesbarkeit, vollständige Texte/Bilder, richtige Reihenfolge und
      fehlende Bedienelemente prüfen. Langen Text und Seitenumbruch ansehen.
      Feedback-PDF bei vorhandenen Kommentaren separat prüfen.
- [ ] **Druck:** „Drucken“ im Editor und Export-Schritt öffnen. Nativen
      Druckdialog, Seitenzahl, Seitenvorschau und Papierformat A4 prüfen. Einmal
      als PDF sichern oder auf Testdrucker drucken. Keine abgeschnittenen Inhalte
      oder App-Navigation. Danach bleibt derselbe Projektschritt bedienbar.
- [ ] **Safari/PWA-Installation:** In Safari „Zum Home-Bildschirm“ verwenden.
      Icon, Name, Start-URL und eigenständige Darstellung prüfen. Projekt in
      Safari und PWA getrennt öffnen: lokale Browserdaten können getrennt sein;
      Austausch deshalb über `.storyboard` testen.
- [ ] **Offline:** App einmal online laden, dann Flugmodus aktivieren und
      Browser/PWA vollständig schließen. Offline neu öffnen, Projekt bearbeiten,
      neu laden und wiederhergestellte Änderungen prüfen. Online schalten und
      erneut laden. Fehlermeldungen und Speichermeldungen müssen stimmen.
- [ ] **PWA-Update:** Nach einem späteren echten Build prüfen, ob der
      Update-Hinweis erscheint. Mit ungespeicherter Änderung aktualisieren und
      Inhalt kontrollieren. Diese Prüfung braucht zwei unterschiedliche Builds;
      den zweiten Build und die Deployment-IDs protokollieren.
- [ ] **Bedienbarkeit:** Schriftgröße/Anzeige vergrößern, Dunkelmodus und
      hohen Kontrast prüfen. Auf Apple-Geräten VoiceOver für Einstieg, Dialog,
      Szeneneditor, Status und Export nutzen. Fokus/Ansagen protokollieren; siehe
      [Barrierefreiheitsprotokoll](a11y-test-protocol.md).
- [ ] **MDM-Sonderfall:** Schulrichtlinie und Berechtigungen dokumentieren.
      Downloads, Dateien-App, Fotoauswahl, PDF-Öffnen, Drucken, PWA-Installation,
      Speicher nach Neustart sowie Offline-Modus ausdrücklich prüfen. Gesperrte
      Funktionen als Richtlinienbefund statt als bestandenen App-Test erfassen.

## Freigabekriterium

Jede Zeile der Testmatrix und jeder relevante Schritt hat ein protokolliertes
Ergebnis. Blockierende Datenverluste, fehlende Exporte, unlesbare PDF-/Druckseiten
und nicht erreichbare Kernaktionen werden vor Gerätefreigabe behoben. Für
Safari/PWA-Offline und MDM gibt es keinen Ersatz durch Browser-Emulation.
