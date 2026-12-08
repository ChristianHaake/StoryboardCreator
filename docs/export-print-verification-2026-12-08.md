# Export- und Druckprüfung auf Produktion

Stand: 8. Dezember 2026. Ziel: Version 2.0.0 unter
`https://sbc.haak3.de`. Die Tests wurden nach der Produktionsbereitstellung
erneut direkt gegen die öffentliche Adresse ausgeführt.

| Prüfung                                                         | Ergebnis                                                   | Grenze                                              |
| --------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------- |
| `.storyboard` speichern, importieren und Inhalt vergleichen     | bestanden in Chromium, WebKit und Firefox                  | Browserautomation, kein physischer Dateidialog      |
| PDF herunterladen, Dateiname, `%PDF-`-Signatur und Größe prüfen | bestanden in Chromium, WebKit und Firefox                  | gerastertes PDF; keine Tagging-Zusage               |
| Druckaktion in Editor und Export-Schritt                        | bestanden in Chromium, WebKit und Firefox                  | `window.print` im Test ersetzt; kein nativer Dialog |
| Mobiles Drucklayout bei 390 CSS-Pixeln                          | bestanden in Chromium, WebKit und Firefox                  | emulierte Breite                                    |
| Chromium-Druck-PDF                                              | 4 Seiten A4 quer, 80.375 Byte; alle Seiten visuell geprüft | Headless Chromium, kein physischer Drucker          |

Gezielter Lauf: `release_qa_regression.spec.ts`, `iphone-print.spec.ts` und
`pdf_appearance.spec.ts`: **24 bestanden, 0 fehlgeschlagen**. Das erzeugte
Chromium-Druck-PDF enthält die langen Planungsfelder ohne sichtbaren Beschnitt
oder App-Navigation. Der große Produktionslauf zuvor hatte **331 bestandene
Fälle, 29 bekannte Auslassungen, 0 Fehler**. Die Bedienung des nativen
Safari-Druckdialogs, iOS-Dateien-App, PWA und MDM bleibt in der
[manuellen Geräteabnahme](manual-device-acceptance-2.0.md) offen.

Dies ist eine technische Funktionsprüfung. Ein vollständiger Usability-Test
mit repräsentativen Lernenden und Lehrkräften, beobachteten Aufgaben und
protokollierten Erfolgsraten wurde nicht durchgeführt.
