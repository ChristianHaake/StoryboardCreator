# Stage-Bereitstellung — 8. Dezember 2026

## Quelle und Deployment

- App-Version: 2.0.0, Projektformat: 1.7.
- Quellcommit: `a6a940fc7df7f30537d9b2249fec9c928735cdad`, auf `origin/stage` gepusht.
- Stage: https://stage-storyboardcreator.notionsworker.workers.dev
- Native Cloudflare-Preview: `stage`.
- Deployment: `f1722108-d4e5-43b0-b14f-1792bc5add48`.
- Feste Deployment-URL: https://f1722108-storyboardcreator.notionsworker.workers.dev
- Build mit Node 24.23.0/npm 11.21.3 aus sauberem Quellcommit erstellt.

Die fünf geprüften Dateien je URL (HTML, Haupt-JavaScript, Haupt-CSS,
Service Worker und Manifest) sind auf Stage und der festen Deployment-URL
bytegleich mit dem lokalen Build. Die aktive Produktionsbereitstellung
`f4df5612-b71c-4325-8dbc-c0143c01472c` mit Version
`c6a0d1a1-334c-4c9e-bd10-8d49f2e9db46` wurde nicht geändert.

## Deploymentweg und korrigierte Zuordnung

Stage ist eine native Worker-Preview. Ein anfänglicher
`wrangler versions upload --preview-alias stage` erzeugte zwar Version
`d4c4fbd6-600e-473d-892d-cb5067ac6e29`, aktualisierte aber nicht die bereits
bestehende native Preview gleichen Namens. Ein Bytevergleich und fehlschlagende
Auditregressionen wiesen den älteren Stage-Inhalt nach. Der erste Browserlauf
wurde deshalb beendet und gilt nicht als Abnahme des neuen Builds.

Die bestehende Preview wurde anschließend korrekt aktualisiert:

```bash
npm run build
npx wrangler preview --name stage --tag a6a940f \
  --message "Stage a6a940f: redesign audit, usability and dependency fixes"
```

Das entspricht der aktuellen
[Cloudflare-Dokumentation zu Worker-Previews](https://developers.cloudflare.com/workers/previews/).
Versions-Aliase ersetzen die native Preview nicht. Nach dem korrekten Upload
wurden Build-Zuordnung, HTTP-, SEO- und Browserabnahme erneut ausgeführt.

## Nachweise

- Live-HTTP-Prüfung bestanden: 16 direkte Routen, zwei Einstieg-Assets, Security-
  und Cache-Header, PWA und Stage-noindex.
- Live-SEO-Prüfung bestanden: neun öffentliche und 27 nicht indexierbare
  Inhalts-/App-Seiten, robots.txt, sitemap.xml und Stage-noindex-Header.
  Die Live-Browserprüfung ist über drei aufgezeichnete Läufe vollständig abgedeckt:

| Lauf                                                            | Ziel                 | Ergebnis                                                              |
| --------------------------------------------------------------- | -------------------- | --------------------------------------------------------------------- |
| Vollständige Suite, drei Worker, keine Retries                  | Stage-Adresse        | 303 bestanden, 29 dokumentierte Auslassungen, 28 Fehler; 15,3 Minuten |
| Die 28 betroffenen Fälle, ein Worker, keine Retries             | Feste Deployment-URL | 27 bestanden, ein Gesamtzeitlimit; 3,9 Minuten                        |
| Verbleibender Sprachtest, ein Worker, 120 Sekunden Gesamtbudget | Feste Deployment-URL | Einer bestanden; 37,9 Sekunden                                        |

Die Wiederholungen ändern keine fachlichen Assertions. Die Traces zeigen unter
anderem ausbleibende Seiten-/Chunk-Antworten; die Review-Navigation selbst war
bereits erfolgreich und wartete auf ihren Lazy-Chunk. Der Sprachtest führt viele
HTTPS-Navigationen und Reloads durch und benötigt mehr als das lokale
30-Sekunden-Gesamtlimit. Alle 27 ausgelieferten Bundles wurden zusätzlich
bytegenau gegen den Build geprüft und waren vollständig.

Die Vereinigung nach Datei, Testtitel und Browser enthält **331 bestandene
Fälle und 29 dokumentierte Auslassungen**, keine verbleibenden Fehler und keine
automatischen Retries. Das ist ausdrücklich kein einzelner fehlerfreier Live-Lauf.
Die ursprünglichen Fehler bleiben in den Prüfnachweisen erhalten.

Die erste GitHub-CI von `a6a940f` meldete einen Firefox-Flake im Dateimenütest:
Der Test klickte den bereits sichtbaren Aktionsbalken während der Editor noch
im Suspense-Ladezustand war. Der Balken verschob sich beim Mounten des Editors.
Commit `20153b5bb1cc6b8b3ab6274b14491d27e34477ec` wartet deshalb vor der
Menüprüfung auf das tatsächliche Editorfeld `#logline`. Keine App-Datei und keine
Menüassertion wurde dafür geändert. Die neue
[CI-Prüfung](https://github.com/ChristianHaake/StoryboardDesigner/actions/runs/48118562606)
prüft statische Gesamtprüfung, Node 24/26 und alle drei Browser erneut.

Zusätzlich wurde Stage in Chromium ohne Netzwerkinterzeption geprüft:
Projekt anlegen, Szene bearbeiten, Autosave nach Reload wiederherstellen und
zur Prüfung wechseln bestanden. Es trat kein JavaScript-Seitenfehler auf;
genau ein manuelles Analytics-Skript war eingebunden. Die Prüfansicht wurde
zusätzlich visuell kontrolliert. Das ersetzt keine Analyse der Beacon-Payloads.

Die vorhandenen Grenzen bleiben bestehen: physische Smartphones/verwaltete
iPads, manuelle Screenreader- und native Safari-Offline-Abnahme sowie
Betreiberfreigaben sind durch diese automatisierten Prüfungen nicht ersetzt.
Produktion ist nicht freigegeben oder aktualisiert.
