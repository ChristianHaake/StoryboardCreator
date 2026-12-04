# SEO-Umsetzung für Storyboard-Creator

Stand: 2026-12-03. Produktionsveröffentlichung und Search-Console-Daten bleiben bis zur Freigabe und zum Live-Deployment offen.

## Technischer Aufbau

- `scripts/generate-seo.mjs` erzeugt während des Vite-Builds vor der Service-Worker-Generierung HTML für `/`, `/hilfe`, `/lehrkraefte`, `/ueber`, `/beispiele`, die Sprachpfade und vier Formatleitfäden. Die drei Informationsseiten lesen dieselben Markdown-Dateien wie die App. Die Formatleitfäden und die statische Start-/Beispielerklärung stehen unter `src/content/seo/`.
- Die alten unpräfigierten Inhaltsrouten behalten ihre React-Funktion, liefern aber bereits ohne JavaScript ihren deutschen Text. Sie tragen `noindex`, weil die UI-Sprache dort von Browser/Local Storage abhängt. Der öffentliche deutsche Inhalt hat stabile URLs unter `/de/`.
- EN/ES/FR/NL haben feste URLs für Hilfe, Lehrkräfte und Über. Sie bleiben bis zur fachlichen Sprachprüfung `noindex`; deshalb wird noch kein `hreflang` ausgegeben. Die vier Formatleitfäden sind zunächst nur deutsch.
- Projekt-/Editor-/Rechts-/Kontakt-Routen liefern eigene `noindex`-HTML-Dateien mit dem App-Bundle. `wrangler.jsonc` nutzt `drop-trailing-slash` für eine einheitliche URL. Die bisherigen 200-Rewrites wurden entfernt, da sie laut Cloudflare vor passenden Assets greifen würden. Unbekannte Routen bleiben beim SPA-Fallback und erhalten nach Client-Render die 404-Ansicht.
- `robots.txt` verweist auf `sitemap.xml`. Die Sitemap listet nur `/`, vier deutsche Inhaltsseiten und vier Formatleitfäden. Jede indexierbare Seite liefert eigene Title, Description und eine selbstreferenzierende Canonical-URL. Stage-Preview-URLs müssen zusätzlich `X-Robots-Tag: noindex` senden.
- Die bestehenden Cloudflare-Web-Analytics-Beacons sind auch auf statischen Inhaltsseiten eingebunden. Projektinhalte werden nicht in Meta-Tags oder URLs übernommen.

## Abnahme vor Produktion

1. Auf Stage `npm run verify:live -- <STAGE-URL> --stage` und `npm run verify:seo:live -- <STAGE-URL> --stage` ausführen. Direkte URL-Antworten, Content-Type, Canonical, Sitemap, noindex und Service Worker prüfen.
2. Deutsche Seitentexte, konkrete Beispielszenen und Suchergebnis-Snippets fachlich abnehmen. Insbesondere schulische Eignung, Formatzuschnitt und Aussagen zu lokaler Verarbeitung prüfen. Rechtstexte haben eine separate Betreiberfreigabe.
3. Die vier Leitfäden in Desktop- und Mobilansicht lesen. Links zurück zum Editor, Sprachnavigation und Tastaturfokus prüfen. Die bestehende Browser-Suite sichert die React-Routen.
4. Erst nach dieser Freigabe `main`/Live veröffentlichen. Auf Live nochmals HTML-Antworten, `robots.txt`, Sitemap, Canonicals und Indexierbarkeit prüfen. Stage und feste Vorschau-URLs bleiben `noindex`.

## Wirkung messen

Die Live-Baseline muss in der Google Search Console nach Veröffentlichung aufgenommen werden: Property `sbc.haak3.de`, Sitemap `https://sbc.haak3.de/sitemap.xml`, URL-Prüfung für alle neun indexierbaren Seiten, dann monatlich Impressionen, Klicks, CTR, durchschnittliche Position und indexierte URLs je Seite dokumentieren. Suchanfragen zu „Storyboard erstellen“, „Storyboard Schule“, „Kurzfilm Storyboard“, „Erklärvideo Storyboard“, „Fotostory“ und „Hörspiel planen“ sind Hypothesen; Priorität erst anhand echter Daten festlegen.

Cloudflare Web Analytics erfasst mit dem bereits eingebundenen Beacon LCP, INP und CLS. Die 75. Perzentile der Live-Seiten `/`, `/de/lehrkraefte` und der vier Formatleitfäden monatlich erfassen; Zielwerte: LCP ≤ 2,5 s, INP < 200 ms, CLS < 0,1. Ein Stage-Labortest ist keine Felddaten-Baseline. Niedrige Besucherzahlen und Browserunterstützung können Messwerte begrenzen. Keine zusätzlichen Tracking-Skripte oder Projektinhalts-Telemetrie einführen.

| Zeitpunkt            | Indexierte URLs | Impressionen | Klicks |   CTR | LCP p75 | INP p75 | CLS p75 |
| -------------------- | --------------: | -----------: | -----: | ----: | ------: | ------: | ------: |
| Vor Live-Release     |           offen |        offen |  offen | offen |   offen |   offen |   offen |
| 30 Tage nach Release |           offen |        offen |  offen | offen |   offen |   offen |   offen |

Der lokale Agent-Memory-Checkout wurde am 04.12.2026 auf Revision `78557c38ca5150acdfec92a34dd62cfb2faa5fef` geprüft (`origin/main` identisch, Arbeitsbaum sauber). Im Standardverzeichnis `25_Development/standards/haak3-webapps` gibt es gegenüber der bereits auditierten Revision `731fccc3d771fb15258bdd604e40e308d22df03f` keinen Unterschied. Die SEO-Umsetzung berücksichtigt damit den lokal verfügbaren Standard samt dokumentierten Ausnahmen in `docs/standard-conformance.md`. Der Gitea-Server liefert derzeit HTTP 530; ob nach dem lokalen Stand neue Änderungen veröffentlicht wurden, lässt sich vor dem Produktions-Merge nicht bestätigen.
