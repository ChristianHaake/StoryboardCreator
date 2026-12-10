# Storyboard-Creator

**Version 2.0.0 · Live-App:** [sbc.haak3.de](https://sbc.haak3.de)

Eine rein clientseitige Web-App für Lernende zum Planen von Storyboards für Film, Foto, Audio und Bühne (Kurzfilm, Erklärvideo, Fotostory, Hörspiel, Podcast, Stop-Motion, Comic, Social-Media-Clip, Rollenspiel und eigene Idee). Projekte werden lokal als `.storyboard`-Datei (ZIP mit `data.json` und Bildern) gespeichert. Es gibt keine Accounts und kein Backend für Projektinhalte. Cloudflare erhält technische Verbindungs- und Web-Analytics-Daten. Die Produktionsprüfung fand keine Projektinhalte in den beobachteten externen Anfragen. Die rechtliche Betreiberfreigabe wurde am 10. Dezember 2026 erteilt.

## Was Version 2.0 bietet

- **Schneller Einstieg:** Zehn Formate in Video, Bild, Audio und Bühne; zehn lokale Beispielprojekte mit je drei Szenen. Neue Projekte starten mit „Einfach“. Standard und Profi ergänzen Details bei Bedarf.
- **Passende Szenenfelder:** Felder, Pflichtangaben und Materialbezeichnungen richten sich nach Format und Medium. Auch „Eigene Idee“ unterstützt Video, Bild, Audio und Bühne. Beim Formatwechsel bleiben ausgeblendete Angaben und Bilder erhalten.
- **Editor mit Vorschau:** Live-Dokumentvorschau, zuschaltbare geteilte Ansicht auf Desktop und klarer Ansichtswechsel auf kleinen Bildschirmen. Die Vorschau nutzt denselben Projektzustand wie der PDF-Export.
- **Lehrkräfte-Ansicht:** Spezielle Informationsseite mit didaktischen Hinweisen und Einsatzszenarien für den Unterricht.
- **Lokale Arbeit und Wiederherstellung:** Autosave in IndexedDB, Offline-Nutzung nach dem ersten Laden und portable Projektdateien für den Gerätewechsel. Ältere Projektdateien der Formate 1.0–1.6 werden migriert.
- **Mehrsprachigkeit:** Unterstützt Deutsch, Englisch, Spanisch, Französisch und Niederländisch (automatische Browser-Erkennung mit Fallback auf Deutsch). Die Sprach- und Rechtsfassungen wurden vom Betreiber am 10. Dezember 2026 freigegeben.
- **Gemeinsame App-Shell:** Orange Aktionsfarben, eigenes Logo, kompakte Sprachwahl mit Flaggen und zugänglichen Sprachnamen. Hilfe, Rechtliches, Tastaturkürzel und Kommentaransicht liegen im Kopfmenü. Der Footer zeigt haak3, lokale Verarbeitung, „Unterstützen“, „Weitere Apps“ und GitHub. Projektinhalte bleiben beim Seiten- und Sprachwechsel erhalten.
- **Ausgabe und Austausch:** `.storyboard`-Export und -Import mit Bildern, lokaler PDF-Download sowie gesonderte Feedback-PDF-Ausgabe. PDF-Dateien sind gerastert und nicht als barrierefreie getaggte PDFs ausgewiesen.
- **Bearbeitung und Feedback:** Undo/Redo, Szenenreihenfolge und dateibasierte Kommentare pro Szene.

## Release-Stand und Geräteabnahme

Version 2.0.0 ist auf Produktion bereitgestellt. Die
[Versionshinweise](https://github.com/ChristianHaake/StoryboardDesigner/releases/tag/v2.0.0)
beschreiben die Neuerungen. Der Main-CI-Lauf und die
Produktions-Browsersuite waren grün (331 bestanden, 29 bekannte Auslassungen).
Automatisierte Browser- und Layoutprüfungen sind **kein vollständiger
Usability-Test mit echten Nutzenden**. Physische Smartphones, iPad Safari,
installierte PWAs, VoiceOver und Schul-iPads mit MDM wurden vom Betreiber
am 10. Dezember 2026 als funktionierend bestätigt. Diese Nutzerabnahme ist
kein vom Agenten ausgeführter Gerätetest. Die native Druckaktion entfällt;
die App bietet direkte PDF-Downloads.

## Tech-Stack

- **Build & Framework:** Vite, React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4
- **State Management:** Zustand 5
- **Drag & Drop:** @dnd-kit
- **Dateiformat & Export:** fflate, file-saver, html-to-image, jsPDF
- **Speicherung:** idb-keyval (IndexedDB)
- **I18n:** i18next, react-i18next

## Lokales Setup

Voraussetzungen: Node.js ≥ 24 und npm ≥ 11. Die geprüfte Node-Version 24.23.0 ist in `.node-version` gepinnt.

```bash
npm ci --ignore-scripts
npm run dev      # Dev-Server (Vite)
npm run build    # Produktions-Build nach dist/
npm run preview  # Produktions-Build lokal testen
npm test         # Automatisierte Tests (vitest)
npm run test:e2e # Browser-Regression in Chromium, WebKit und Firefox
PLAYWRIGHT_BASE_URL=https://stage-storyboardcreator.notionsworker.workers.dev npm run test:e2e # Gegen Stage statt lokalen Previewserver
npm run test:coverage # Domain-/Store-Abdeckung
npm run verify  # Vollständige statische CI-Prüfung
npm run verify:live -- https://example.test --stage # Explizite Stage-Adresse einsetzen
npm run typecheck
npm run lint     # ESLint
npm run format   # Prettier
```

Aktuelle Toolchain und Sicherheitsprüfungen: [Sicherheitsupdate](docs/dependency-upgrade-2026-12-08.md).

## Creator-Referenz und Version 2.0

Header, Footer, Sprachwahl, Bestätigungsdialog und Status nutzen die geprüfte
Creator-Quellcodeverteilung aus Agent-Memory. `creator-source.lock.json`
nennt Quellcommit und Prüfsummen. `npm run creator:check` prüft die Integrität;
der App-Build benötigt keinen Zugriff auf Agent-Memory. Die übernommenen Dateien
werden bytegetreu erhalten; Anpassungen gehören in die App-Adapter.

App-Version 2.0.0 und Projektformat 1.7 sind unabhängig. Ältere Projekte
(1.0–1.6) werden migriert. Bei „Eigene Idee“ legt das Medium die passenden
Felder fest. Alte Custom-Projekte bleiben Video-Projekte. Formatwechsel erhalten
ausgeblendete Angaben und Bilder. Die Bildschirmvorschau teilt den Zustand mit
dem PDF-Export. PDF-Downloads sind weiterhin gerastert, nicht als barrierefreie
getaggte PDFs ausgewiesen.

`npm run build:recovery` baut einen kompatiblen Rückkehr-Kandidaten mit
Einzelansicht und Projektformat 1.7. `npm run verify:recovery` prüft den
Dateiaustausch zwischen beiden lokalen Builds; eine Produktionsfreigabe ist
damit nicht verbunden.

Release-Nachweise und offene Freigaben: [2.0-Abnahme](docs/release-2.0.md).
Aktueller Vorgaben-/Issue-Abgleich: [Stage-Audit](docs/stage-redesign-audit.md).
Redesign testen: [Stage](https://stage-storyboardcreator.notionsworker.workers.dev).

## CI & Deployment

Das Deployment erfolgt auf **Cloudflare** (Workers-Flow, statische Assets):

1. **Infrastruktur:** Serviert `dist/` mit SPA-Fallback (`not_found_handling: single-page-application`) via `wrangler.jsonc`.
2. **CI-Workflow:** GitHub Actions (`ci.yml`) prüft bei jedem Push und Pull Request Typen, Linting und Tests.
3. **Deployment:** Ein Push/Merge in den `main`-Branch löst das Cloudflare-Deployment automatisch aus.

Stage verwendet die native Cloudflare-Preview `stage`. Nach einem Build und
Push des Quellcommits aktualisiert `npx wrangler preview --name stage` diese
Preview. `wrangler versions upload --preview-alias stage` ersetzt eine bereits
bestehende native Preview gleichen Namens nicht. Vor der Abnahme müssen die
Stage-Adresse und die feste Deployment-URL denselben Build ausliefern.

Aktueller Bereitstellungsnachweis: [Stage-Abnahme vom 8. Dezember 2026](docs/stage-deployment-2026-12-08.md).

_Hinweis: Die Produktion ist live. Nutzerabnahme und Exportentscheidung vom 10. Dezember 2026 stehen in `docs/standard-conformance.md`._

## Dokumentation

- [docs/architecture.md](docs/architecture.md) — technischer Überblick (Datenfluss, Architektur-Entscheidungen)
- [docs/ui-overhaul.md](docs/ui-overhaul.md) — UI-Migration, Prüfumfang und offene Freigaben
- [docs/standard-conformance.md](docs/standard-conformance.md) — haak3-Standard-Konformität und Ausnahmen
- [docs/review-checklist.md](docs/review-checklist.md) — Release-Review-Checkliste
- [docs/manual-device-acceptance-2.0.md](docs/manual-device-acceptance-2.0.md) — konkrete Smartphone-/iPad-/Safari-/PWA-Abnahme
- [docs/export-print-verification-2026-12-08.md](docs/export-print-verification-2026-12-08.md) — Produktionsprüfung für Datei, PDF und Druck
- [docs/seo-implementation.md](docs/seo-implementation.md) — statische Suchseiten, Indexierung und Messung
- [CHANGELOG.md](CHANGELOG.md) — Änderungshistorie und Release-Notes

Historische Planungsdokumente (Sprints, UI-Konzepte) befinden sich zur Nachvollziehbarkeit im Ordner [`docs/planning/`](docs/planning/).

## Lizenz

GPL-3.0-only — siehe [LICENSE](LICENSE).
Diese App folgt dem [haak3 Web App Standard](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps). Das private Repository erfordert Zugriffsberechtigung. Agenten-Vorgaben stehen in [AGENTS.md](AGENTS.md).

Aktualisierung der technischen Restarbeiten und konkreten manuellen Freigaben: [Technischer Abschluss 29.11.2026](docs/technical-completion-2026-11-29.md).
