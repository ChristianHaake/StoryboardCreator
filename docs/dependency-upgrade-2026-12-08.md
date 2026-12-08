# Sicherheitsupdate der Toolchain — 8. Dezember 2026

Die sieben moderaten Meldungen des vorigen Audits sind durch aktualisierte
Entwicklungsabhängigkeiten geschlossen. Der anschließende npm-Audit meldet
null Schwachstellen in allen Schweregraden. Es erfolgt kein Deployment.

## Laufzeit und Paketänderungen

- Node 24.23.0 ist in `.node-version` gepinnt; Mindestanforderungen sind
  Node >=24 und npm >=11. CI verwendet bereits `.node-version` und behält die
  zusätzliche LTS-Matrix für Node 24/26. Lokal wird npm 11.21.3 verwendet.
- `@types/node` folgt der Node-24-Linie.
- `license-checker-rseidelsohn` wird von 4.4.2 auf 5.0.1 aktualisiert. Die alte
  `read-installed-packages`-/`read-package-json`-Kette entfällt. Alle bisher
  genutzten Lizenzprüfer-Flags bleiben erhalten.
- `vite-plugin-pwa` 2.0.0 und Workbox 7.4.1 bleiben erhalten. Ihre verwendeten
  Glob-APIs sind mit der gepatchten Version kompatibel.

Die lokal geprüfte Node-24-Distribution stammt von
[Node.js](https://nodejs.org/dist/v24.23.0/) und wurde vor ihrer Verwendung
gegen `SHASUMS256.txt` geprüft. Der Node-Releaseplan führt die 24er-Linie als
[LTS](https://nodejs.org/en/about/previous-releases). Die lokale Prüflaufzeit
liegt temporär außerhalb des Repositorys; globale Node-Installationen wurden
nicht geändert.

## Gezielte transitive Overrides

| Kette                                           | Versionsbereich des Overrides | Ziel       | Grund                                                                                        |
| ----------------------------------------------- | ----------------------------- | ---------- | -------------------------------------------------------------------------------------------- |
| Workbox und npm-Hilfspakete                     | `glob@>=9 <=14.0.5`           | `^15.0.2`  | Sicherheitslücken in Pfad-/Ignore-Verarbeitung; moderne benannte APIs bleiben erhalten.      |
| ESLint, TypeScript-ESLint und npm-Hilfspakete   | `minimatch@>=7 <=11.0.9`      | `^11.0.11` | Betroffene Matcher-/Escape-/Cache-Versionen ersetzen. Legacy-Minimatch 5 bleibt unverändert. |
| Lizenzprüfer über Arborist, Pacote und node-gyp | `tar@>=7 <=8.0.1`             | `^8.1.5`   | Mit dem neuen Lizenzprüfer sichtbar gewordene Archivlücken ebenfalls schließen.              |

Die Elternpakete verlangen teilweise noch ältere Major-Versionen. Daher ist
jeder Override auf den betroffenen Versionsbereich begrenzt. Er kann entfallen,
sobald die Eltern sichere Versionen selbst auflösen. Das vorhandene
`postcss-selector-parser`-Override bleibt bestehen.

`scripts/toolchain-contracts.test.mjs` prüft die tatsächliche Auflösung aus
Workbox, Package-JSON-Helfer, Arborist und Pacote: synchrones/asynchrones Globben,
absolute Ignore-Pfade bei einem Arbeitsverzeichnis mit Klammern,
Minimatch-Klassen und Literal-Escaping sowie komprimierten tar-Dateiaustausch
mit den verwendeten Erstellungs-/Extraktions-APIs. Diese Verträge laufen mit
`test:release-tools` auch in der Gesamtprüfung.

`npm run verify` scheitert jetzt schon ab Schweregrad `low` statt erst bei
`high`. Es werden keine Advisories ausgeblendet.

## Prüfungen

Alle folgenden Prüfungen wurden mit der aktualisierten Lockfile ausgeführt:

- Saubere Installation: `npm ci --ignore-scripts --no-fund` unter Node 24.23.0/npm 11.21.3 bestanden; npm-Audit: **0 Schwachstellen** in allen Schweregraden.
- `npm run verify`: Creator-Prüfung, zehn Release-Tooltests einschließlich der neuen API-Verträge, Typecheck, Format-/Formatmatrix-Prüfung, Lint ohne Warnungen, 232 Unit-/Komponententests, 33 isolierte Domain-Tests, Coverage, Audit, Lizenzprüfung, Produktionsbuild und SEO bestanden. Coverage: 90,74 % Statements, 85,19 % Branches.
- Zusätzlicher Lauf unter Node 26.8.1/npm 11.19.0: Typecheck, 232 Unit-/Komponententests und Produktionsbuild bestanden.
- `npm run build:recovery` und `npm run verify:recovery`: Audio- und Bildprojekte im Format 1.7 einschließlich Metadaten, Kommentaren und identischem Bildhash erhalten.
- Vollständige Browsersuite unter Node 24.23.0 gegen einen separat gestarteten Previewserver: **331 bestanden, 29 bereits dokumentierte Auslassungen**, 360 Fälle in Chromium, Firefox und WebKit, drei Worker, keine Wiederholungen, 5,1 Minuten. Die Report-Prüfung bestätigt `unexpected: 0`, `flaky: 0`, `runner errors: 0`. App- und statischer Skip-Link bleiben in WebKit aktiv geprüft.

Reproduzierbare Schlussprüfung:

```bash
npm ci --ignore-scripts --no-fund
npm run verify
npm run build:recovery
npm run verify:recovery
npm run preview -- --host 127.0.0.1 --port 5197
# In einer zweiten Sitzung mit derselben Node-Version:
CI=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:5197 npx playwright test --workers=3 --retries=0
node scripts/check-playwright-report.mjs
```

Vorherige UI-/Datenkorrekturen bleiben in
[Auditkorrekturen](audit-fixes-2026-12-08.md) dokumentiert. Die dort genannten
sieben verbleibenden Toolchain-Meldungen beschreiben den damaligen Zwischenstand.

Nicht durch diesen Lauf ersetzt: echte Smartphones/verwaltete iPads,
Betreiberfreigaben, Stage-/Produktionsdeployment und nativer Safari-Offlinebetrieb.
