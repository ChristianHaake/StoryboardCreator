import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { createServer } from 'vite';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const origin = 'https://sbc.haak3.de';
const locales = ['de', 'en', 'es', 'fr', 'nl'];
const contentPages = ['hilfe', 'lehrkraefte', 'ueber'];
const guidePages = ['kurzfilm', 'erklaervideo', 'fotostory', 'hoerspiel'];
const descriptions = {
  start:
    'Storyboards für Kurzfilm, Erklärvideo, Fotostory und Hörspiel online planen. Kostenlos, ohne Anmeldung und mit lokal gespeicherten Projekten.',
  hilfe:
    'Schritt für Schritt zum eigenen Storyboard: Format wählen, Szenen planen, Projekt lokal speichern und als PDF ausgeben.',
  lehrkraefte:
    'Storyboard-Creator im Unterricht einsetzen: passende Medienformate, anpassbare Szenenfelder und ein Ablauf für Projektgruppen.',
  ueber:
    'Der Storyboard-Creator ist ein offenes Werkzeug für die Planung von Film, Bild, Audio und Bühne im Unterricht.',
  beispiele:
    'Konkrete Storyboard-Beispiele für Kurzfilm, Erklärvideo, Fotostory und Hörspiel mit einem gemeinsamen Unterrichtsthema.',
  kurzfilm:
    'Kurzfilm-Storyboard planen: Handlung, Bild und Dialog pro Szene festhalten. Mit konkretem Beispiel und Einstieg in den Creator.',
  erklaervideo:
    'Erklärvideo-Storyboard planen: Bildfolge und Sprechtext sinnvoll aufeinander abstimmen. Mit Beispielszene und Arbeitsschritten.',
  fotostory:
    'Fotostory als Storyboard planen: Fotos, Bildtexte und Sprechblasen zu einer verständlichen Geschichte verbinden.',
  hoerspiel:
    'Hörspiel-Storyboard planen: Stimmen, Geräusche und Handlung Szene für Szene strukturieren – ohne Bildpflicht.',
};
const titles = {
  start: 'Storyboard online erstellen – Storyboard-Creator',
  hilfe: 'Hilfe zum Storyboard-Creator',
  lehrkraefte: 'Storyboard-Creator für Lehrkräfte',
  ueber: 'Über den Storyboard-Creator',
  beispiele: 'Storyboard-Beispiele für Film, Bild und Audio',
  kurzfilm: 'Kurzfilm-Storyboard planen',
  erklaervideo: 'Erklärvideo-Storyboard planen',
  fotostory: 'Fotostory-Storyboard planen',
  hoerspiel: 'Hörspiel-Storyboard planen',
};
const navigation = {
  de: [
    'Creator öffnen',
    'Hilfe',
    'Für Lehrkräfte',
    'Beispiele',
    'Zum Inhalt springen',
    'Über',
    'Datenschutz',
    'Impressum',
  ],
  en: [
    'Open Creator',
    'Help',
    'For teachers',
    'Examples',
    'Skip to content',
    'About',
    'Privacy',
    'Legal notice',
  ],
  es: [
    'Abrir Creator',
    'Ayuda',
    'Para docentes',
    'Ejemplos',
    'Saltar al contenido',
    'Acerca de',
    'Privacidad',
    'Aviso legal',
  ],
  fr: [
    'Ouvrir Creator',
    'Aide',
    'Pour les enseignants',
    'Exemples',
    'Aller au contenu',
    'À propos',
    'Confidentialité',
    'Mentions légales',
  ],
  nl: [
    'Creator openen',
    'Hulp',
    'Voor docenten',
    'Voorbeelden',
    'Naar inhoud',
    'Over',
    'Privacy',
    'Colofon',
  ],
};

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function markdownTitle(source) {
  return source.match(/^# (.+)$/m)?.[1] ?? 'Storyboard-Creator';
}

function markdownSummary(source) {
  const paragraph = source.split(/\n\s*\n/).find((part) => !part.startsWith('#')) ?? '';
  return paragraph
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 155);
}

function renderMarkdown(markdown, locale = 'de') {
  let section = 0;
  return renderToStaticMarkup(
    createElement(ReactMarkdown, {
      components: {
        h2: ({ children }) => createElement('h2', { id: `section-${++section}` }, children),
        a: ({ href, children }) => {
          const target =
            href && contentPages.some((slug) => href === `/${slug}`) ? `/${locale}${href}` : href;
          return createElement('a', { href: target }, children);
        },
      },
      children: markdown,
    }),
  );
}

async function writeAsset(path, content) {
  const file = join(dist, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

function appHtml(base, { title, description, canonical, body, noindex = false }) {
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta name="description"[^>]*>/,
      `<meta name="description" content="${escapeHtml(description)}" />`,
    )
    .replace(
      /<meta property="og:title"[^>]*>/,
      `<meta property="og:title" content="${escapeHtml(title)}" />`,
    )
    .replace(
      /<meta property="og:description"[^>]*>/,
      `<meta property="og:description" content="${escapeHtml(description)}" />`,
    )
    .replace(
      '<div id="root"></div>',
      `<div id="root"><main id="main" class="seo-static">${body}</main></div>`,
    );
  if (!html.includes('class="seo-static"')) throw new Error('Vite HTML root was not found.');
  const metadata = [
    canonical ? `<link rel="canonical" href="${origin}${canonical}" />` : '',
    noindex ? '<meta name="robots" content="noindex,follow" />' : '',
    '<link rel="stylesheet" href="/seo.css" />',
  ]
    .filter(Boolean)
    .join('\n    ');
  html = html.replace('</head>', `    ${metadata}\n  </head>`);
  return html;
}

function staticHtml({ title, description, path, body, locale = 'de', noindex = false }, shell) {
  const url = `${origin}${path}`;
  const labels = navigation[locale];
  const contentSlug = contentPages.find((slug) => path.endsWith(`/${slug}`));
  const languageNav = contentSlug
    ? `<nav class="seo-languages" aria-label="Language / Sprache">${[
        ['de', 'Deutsch'],
        ['en', 'English'],
        ['es', 'Español'],
        ['fr', 'Français'],
        ['nl', 'Nederlands'],
      ]
        .map(
          ([code, name]) =>
            `<a href="/${code}/${contentSlug}" lang="${code}"${code === locale ? ' aria-current="page"' : ''}>${name}</a>`,
        )
        .join('')}</nav>`
    : '';
  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${escapeHtml(description)}" />
    ${noindex ? '<meta name="robots" content="noindex,follow" />' : `<link rel="canonical" href="${url}" />`}
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${origin}/og-preview.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/favicon.ico" />
    ${shell.stylesheets}
    <link rel="stylesheet" href="/seo.css" />
    <script src="/reading-shell.js" defer></script>
    <title>${escapeHtml(title)}</title>
  </head>
  <body class="family-app seo-reading">
    <a class="seo-skip" href="#main" tabindex="0">${labels[4]}</a>
    ${shell.header(locale, contentSlug)}
    <main id="main" tabindex="-1" class="reading-content"><a class="reading-back" href="/">${labels[0]}</a><noscript>${languageNav}</noscript><article class="contact-page__article reading-article">${body}<p><a class="seo-cta" href="/">${labels[0]}</a></p></article></main>
    ${shell.footer(locale)}
    <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "f0fc4764ce34406cbbb88fdf9dc97a57"}'></script>
  </body>
</html>`;
}

export async function generateSeo() {
  const base = await readFile(join(dist, 'index.html'), 'utf8');
  const server = await createServer({
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  });
  try {
    const { default: ReadingHeader } = await server.ssrLoadModule(
      '/src/app/layout/ReadingHeader.tsx',
    );
    const { default: Footer } = await server.ssrLoadModule('/src/app/layout/Footer.tsx');
    const assets = await readdir(join(dist, 'assets'));
    const logos = Object.fromEntries(
      ['default', 'inverted'].map((variant) => {
        const asset = assets.find(
          (name) => name.startsWith(`logo-square-${variant}-`) && name.endsWith('.png'),
        );
        if (!asset) throw new Error(`Missing built ${variant} logo`);
        return [variant, `/assets/${asset}`];
      }),
    );
    const instances = {};
    for (const locale of locales) {
      const { default: resource } = await server.ssrLoadModule(`/src/shared/i18n/${locale}.ts`);
      const i18n = createInstance();
      await i18n.init({
        lng: locale,
        resources: { [locale]: { translation: resource } },
        interpolation: { escapeValue: false },
      });
      instances[locale] = i18n;
    }
    function renderShell(element, locale) {
      return renderToStaticMarkup(
        createElement(
          I18nextProvider,
          { i18n: instances[locale] },
          createElement(MemoryRouter, null, element),
        ),
      ).replace(
        /\/src\/assets\/logo-square-(default|inverted)\.png/g,
        (_, variant) => logos[variant],
      );
    }
    const shell = {
      stylesheets: [...base.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)]
        .map((match) => match[0])
        .join('\n    '),
      header: (locale, contentSlug) =>
        renderShell(
          createElement(ReadingHeader, {
            locale,
            languagePaths: contentSlug
              ? Object.fromEntries(locales.map((code) => [code, `/${code}/${contentSlug}`]))
              : {},
          }),
          locale,
        ),
      footer: (locale) => renderShell(createElement(Footer), locale),
    };
    const markdown = async (path) => readFile(join(root, 'src/content', path), 'utf8');
    const start = renderMarkdown(await markdown('seo/start.md'));
    await writeAsset(
      'index.html',
      appHtml(base, {
        title: titles.start,
        description: descriptions.start,
        canonical: '/',
        body: start,
      }),
    );

    for (const slug of [...contentPages, 'beispiele']) {
      const source =
        slug === 'beispiele' ? await markdown('seo/beispiele.md') : await markdown(`${slug}.md`);
      const body = renderMarkdown(source);
      await writeAsset(
        `${slug}.html`,
        appHtml(base, {
          title: titles[slug],
          description: descriptions[slug],
          body,
          noindex: true,
        }),
      );
      await writeAsset(
        `de/${slug}.html`,
        staticHtml(
          {
            title: titles[slug],
            description: descriptions[slug],
            path: `/de/${slug}`,
            body,
          },
          shell,
        ),
      );
    }
    for (const locale of locales.filter((value) => value !== 'de')) {
      for (const slug of contentPages) {
        const source = await markdown(`${slug}.${locale}.md`);
        await writeAsset(
          `${locale}/${slug}.html`,
          staticHtml(
            {
              title: `${markdownTitle(source)} – Storyboard-Creator`,
              description: markdownSummary(source),
              path: `/${locale}/${slug}`,
              body: renderMarkdown(source, locale),
              locale,
              noindex: true, // Translation review is still open; do not emit hreflang yet.
            },
            shell,
          ),
        );
      }
    }
    for (const slug of guidePages) {
      await writeAsset(
        `formate/${slug}.html`,
        staticHtml(
          {
            title: titles[slug],
            description: descriptions[slug],
            path: `/formate/${slug}`,
            body: renderMarkdown(await markdown(`seo/${slug}.md`)),
          },
          shell,
        ),
      );
    }
    for (const route of [
      'setup',
      'editor',
      'review',
      'export',
      'play',
      'kontakt',
      'unterstuetzung',
      'unterstuetzen',
      'agb',
      'datenschutz',
      'impressum',
    ]) {
      const legalSource = ['agb', 'datenschutz', 'impressum'].includes(route)
        ? await markdown(`${route}.md`)
        : null;
      await writeAsset(
        `${route}.html`,
        appHtml(base, {
          title: `${route === 'editor' ? 'Storyboard bearbeiten' : route === 'play' ? 'Storyboard präsentieren' : route[0].toUpperCase() + route.slice(1)} – Storyboard-Creator`,
          description: descriptions.start,
          body: legalSource
            ? renderMarkdown(legalSource)
            : '<h1>Storyboard-Creator</h1><p>Diese Ansicht benötigt JavaScript. Öffne den Creator im Browser.</p>',
          noindex: true,
        }),
      );
    }
    const indexed = [
      '/',
      ...['hilfe', 'lehrkraefte', 'ueber', 'beispiele'].map((slug) => `/de/${slug}`),
      ...guidePages.map((slug) => `/formate/${slug}`),
    ];
    await writeAsset(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`,
    );
  } finally {
    await server.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  await generateSeo();
}
