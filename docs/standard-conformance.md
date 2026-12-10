# haak3 Standard Conformance

Standard:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps

Standard version: `1.2.0-draft`

Last reviewed: `2026-12-10` (Header, Footer, Informationsmenü und Kontakt-/Supportseiten)

Aktueller Stage-Abgleich: [Audit gegen Agent-Memory und offene Issues](stage-redesign-audit.md),
Agent-Memory-Revision `731fccc3d771fb15258bdd604e40e308d22df03f`.
Der lokale Checkout liegt auf `78557c38ca5150acdfec92a34dd62cfb2faa5fef`;
das Standardverzeichnis ist gegenüber der auditierten Revision unverändert.
Die Aktualität des Remotes ist wegen HTTP 530 nicht verifizierbar.
Die Bildschirmvorschau bietet eine lesbare Umbruchansicht und eine gesonderte
A4-Seitenübersicht. Beide verwenden denselben Projektzustand und Dokumentrenderer;
PDF und Druck behalten ihr eigenes A4-Layout.

## Exceptions

Use this format for every exception:

```text
Rule:
Reason:
Scope:
Temporary or permanent:
Review date:
```

```text
Rule: Legal/info content lives in top-level content/.
Reason: App loads markdown via Vite `?raw` imports from src/content/ (see
  src/app/App.tsx). Moving to top-level content/ would break the build wiring.
Scope: src/content/*.md
Temporary or permanent: Permanent.
Review date: n/a
```

```text
Rule: CSP style-src 'self' only.
Reason: dnd-kit writes drag transforms to inline style attributes and
  html-to-image injects inline styles into cloned nodes; both require
  'unsafe-inline'. Relaxed in public/_headers.
Scope: public/_headers Content-Security-Policy style-src.
Temporary or permanent: Permanent while using @dnd-kit + html-to-image.
Review date: n/a
```

The former Feature → App exception is resolved: the common Zustand store lives
in `src/shared/store`. ESLint enforces that features/shared cannot import app
and shared cannot import features. The app layer remains the composition root.

## App-specific decisions

- **SEO content delivery:** Öffentliche Informationsseiten und vier deutsche
  Formatleitfäden werden beim Build als statisches HTML ausgeliefert. Sie nutzen
  denselben sichtbaren Creator-Header mit Original-Logo, Sprachwahl und geordnetem
  Informationsmenü sowie den App-Footer. Der Leseseiten-Adapter rendert diese
  Bausteine beim Build; im Browser wird kein Editor oder Projektstore gestartet.
  Ein natives Details-Menü bleibt ohne JavaScript bedienbar; ein kleines lokales
  Skript ergänzt Escape, Fokusrückkehr und Sprachwechsel. Ohne JavaScript bleiben
  die Sprachlinks im Dokument erhalten. Die Sprachwahl ist auf deutschen
  Beispielen und Formatleitfäden deaktiviert, da dort keine übersetzten
  Leseseiten vorhanden sind. Die alten App-Inhaltsrouten bleiben für Projektwechsel
  erhalten und sind wegen der variablen Sprache `noindex`. EN/ES/FR/NL-Leseseiten
  bleiben bis zur fachlichen Freigabe `noindex` und erhalten kein `hreflang`.

- **Navigation for the 2.0 shell:** Help, examples, about, educator guidance,
  contact, terms, privacy, imprint, display settings, keyboard shortcuts and
  comment mode live in the header information menu; the footer stays compact
  (`haak3`, local-processing note, internal `Unterstützen`, `Weitere Apps`,
  public GitHub icon); and the language selector uses compact flags with full
  accessible language names. Both match `1.2.0-draft` of the shared standard.
  The project action bar follows the document flow below the workspace with the
  `Datei` menu, icon-only `Undo`/`Redo`, `Präsentieren`, and a unified primary
  orange `Exportieren` menu (PDF & Drucken) across all viewports.

- **Family UI migration:** semantic orange action/brand roles and warm light
  neutrals replace the blue chrome. Original logo pixels and IndexedDB key
  remain intact; the codec explicitly migrates old scene fields. Existing
  Tailwind utilities map to the semantic ramp; this is not a new framework or
  a new shared package.
- **Layout:** Die bestehende Editor/Review/Export-Sequenz bleibt. Zusätzlich
  nutzt der Editor eine zuschaltbare Dokumentvorschau; ab 1200 CSS-Pixeln ist
  eine geteilte Ansicht möglich. Druck und PDF verwenden denselben Renderer.
- **Shell:** own-logo/name identity returns to the current project step;
  language selection uses flags with accessible names for
  Deutsch/English/Español/Français/Nederlands. Internal support
  and content navigation preserve the project store, with focus handling.
  Footer support is labeled at 320 px and links internally; the plain outbound
  donation link is confined to the support page. haak3 attribution and an
  accessible GitHub icon are included. Public repository visibility was
  confirmed in the family review on 2026-11-13.
- **Creator adoption:** Die aktive ADR vom 27. November 2026 ergänzt die
  älteren Empfehlungen zur getrennten Implementierung. Manifestfreigegebene
  Quelldateien aus Commit `d6d65ec5191edf233e68509419dbc42289eadfc2` werden
  samt Lockdatei übernommen; das lokale `@haak3/ui`-Paket ist entfernt.
  Synchronisation erneut ausgeführt: null Änderungen. App-Adapter bleiben lokal.
- **Support content:** the new page composes typed translation resources
  rather than four copied Markdown files. This keeps key-parity validation
  and the safe outbound-link structure in one place; the existing Markdown
  content pages have five locale files. AGB, privacy and imprint now also have
  five locale files. The four translations identify themselves as AI drafts,
  link to the authoritative German version and require operator review.

- **Undo/Redo** covers project content (metaData, prePlanning, fieldDefinitions,
  scenes, images) via a snapshot stack (`src/domain/history.ts`). The per-scene
  delete additionally keeps its own undo snackbar. Keyboard shortcuts defer to
  native text undo while a form field is focused.
- Planning and design docs are kept under `docs/planning/`.
- PDF export creates a local `.pdf` in the browser via `html-to-image` and
  `jsPDF` from the temporary read-only document; the separate print action
  uses native `window.print()` with print CSS. Neither path uses a server.
- State persists via `idb-keyval` / IndexedDB (autosave) plus `.storyboard`
  ZIP files (`fflate` + `file-saver`) for durable backups.
- **Theming** (light / dark / high-contrast) is implemented by overriding
  Tailwind v4 theme variables (`--color-*`) under `html[data-theme]` in
  `index.css`, rather than migrating every component className to semantic
  token classes. Components keep referencing Tailwind utilities, which compile
  to `var(--color-*)`; the data-theme scope remaps the neutral/accent ramp.
  Semantic baseline tokens (`--surface`, `--text`, `--primary` …) are defined
  in `:root`. Theme + font scale persist in `localStorage` and apply pre-paint
  via a boot script (no flash).

- **Dependency override.** `package.json` pins `postcss-selector-parser` to
  `^7.1.6` via `overrides`. `@tailwindcss/typography@0.5.20` requires the exact
  6.0.10, which carries GHSA-rj75-hqrm-r3gf (build-time only). The built CSS is
  byte-identical with the override. Remove it once typography ships a fixed
  dependency (`npm audit` is clean without it).
- **Repository name.** The GitHub repository is `ChristianHaake/StoryboardDesigner`;
  the product name stays "Storyboard-Creator" (sbc.haak3.de). Repository links in
  the footer, About page, `package.json` and `AGENTS.md` use the repository name.
- **Security headers.** HSTS is scoped to `sbc.haak3.de`; `includeSubDomains`
  and `preload` are omitted because other `haak3.de` apps have separate release
  paths. `Permissions-Policy: camera=()` does not govern the operating system's
  native file picker, but iPad photo capture still needs a device check. The
  CSP script hash is checked against the inline theme bootstrap in a unit test.
- **Web Analytics.** The explicit Cloudflare beacon uses only the configured
  script URL and `cloudflareinsights.com` connection in CSP. This is a third-party
  request for technical usage data, so absolute "no data transfer" claims are
  invalid. Stage network inspection, duplicate-injection check and operator
  approval of the privacy text remain release gates.
- **PWA updates.** The service worker prompts before installing an update and
  waits for pending IndexedDB writes before reload. A second-build update and
  real Safari offline check remain release tests.
- **Legal and language review.** The German AGB, privacy notice and imprint
  remain operator-review drafts. EN/ES/FR/NL legal translations are AI drafts,
  with German as the authoritative source. ES/FR/NL help and educator prose also
  await review by fluent speakers or educators. Analytics-related statements
  must be checked against the observed Stage network requests before approval.

## Known gaps & documented limitations

- **Alt text in PDF export.** Scenes carry a per-image `altText` (editor field,
  drives `<img alt>`, persisted in `.storyboard`). The PDF export rasterizes the
  DOM (`html-to-image` → PNG → jsPDF), so alt text cannot be embedded as text in
  the PDF. The accessible alternatives are the live app (screen readers read
  `<img alt>`) and the `.storyboard` file. A tagged-PDF or HTML export path would
  be required to carry alt text into the export itself.

## Abweichungen für die 2.0-Abnahme

- Physische Smartphone-/MDM-iPad-Prüfung erfolgt auf ausdrückliche Nutzerentscheidung
  erst nach Produktion. Umfang: Touch, Download, Druck und Wiederherstellung.
  Temporär; Ergebnis nach Veröffentlichung in der Release-Akte nachtragen.
- Format 1.7 ist eine bewusste fachliche Erweiterung, keine reine UI-Migration.
  Der bisherige Produktionsbuild ist daher ohne Kompatibilitätsnachweis kein
  zulässiger Rückweg. Der lokale Recovery-Build wurde mit 1.7-Dateien geprüft; seine Bereitstellung
  und der Service-Worker-Wechsel bleiben Release-Voraussetzungen.
- Die übernommenen Creator-Dateien sind von automatischer Formatierung
  ausgeschlossen, damit ihre überprüften Quellbytes erhalten bleiben.

Siehe `release-2.0.md` für aktuelle Nachweise. Historische Tests in diesem
Dokument ersetzen keine Prüfung des integrierten Release-Kandidaten.

Aktualisierung der technischen Restarbeiten und konkreten manuellen Freigaben: [Technischer Abschluss 29.11.2026](technical-completion-2026-11-29.md).

## Shell-Abgleich vom 10. Dezember 2026

Die App-Adapter halten Logo sowie Sprachwahl und Informationsmenü auch mobil
in einer kompakten Zeile. Der lokale Verarbeitungshinweis entfällt unter
900 CSS-Pixeln; Speichermeldungen bleiben unabhängig davon erhalten. Das Menü
ordnet Hilfe, Beispiele, Über, Lehrkräfte, Kontakt und Unterstützen vor der
abgetrennten Rechtsgruppe an; Werkzeuge und Anzeige folgen zuletzt.

Der Footer gruppiert Unterstützen und Weitere Apps in derselben Navigation,
gefolgt vom Repository-Icon. Kontakt und Unterstützung verwenden die
Leseseiten-Geometrie der SocialMediaCreator-Referenz, mit Rücklink außerhalb
des Inhaltsartikels. Die Support-Hierarchie, Abstände und Kaffee-Aktion sowie
die Kontakt-Profillinks folgen derselben Referenz; vorhandene Übersetzungen,
Feedbackziele und lokale Projektdaten bleiben erhalten. Direkte Aufrufe von
`/kontakt` und `/unterstuetzung` laden dieselben App-Komponenten wie interne
Navigation. Die bytegetreuen Dateien unter `src/creator/` sind unverändert.

Auch die statischen Leseseiten unter `/de/`, `/en/`, `/es/`, `/fr/`, `/nl/`
und `/formate/` verwenden nun den gemeinsamen sichtbaren Header und Footer.
Die frühere Ausnahme für reduzierte Lese-Navigation ist damit aufgehoben.
Canonical-Ziele, Indexierungsstatus und die bestehende Analytics-Einbindung
bleiben erhalten; das lokale Leseseiten-Skript speichert nur die Sprachpräferenz.

## Nutzerabnahme und Exportentscheidung vom 10. Dezember 2026

Christian Haake hat im Codex-Chat die realen Smartphone-/MDM-iPad-Pfade,
VoiceOver, echten 200-/400-%-Zoom und Safari-PWA/Offline mit „funktioniert“
bestätigt und Sprach- sowie Rechtsfreigaben erteilt. Die bestehende
PDF-Vergleichsbasis ist als akzeptiert bestätigt. Dies ist eine Nutzerabnahme;
Geräte-/Browserversionen wurden nicht genannt und der Agent hat diese manuellen
Prüfungen nicht selbst ausgeführt. Die bisherigen offenen Abnahmevermerke sind
insoweit historisch.

Die native Druckfunktion wird auf ausdrücklichen Nutzerwunsch entfernt. PDF-
und Feedback-PDF-Dateien werden weiterhin direkt heruntergeladen, ohne
Druckdialog. Der separate CI-Laufzeitnachweis in #63 bleibt davon unabhängig.
