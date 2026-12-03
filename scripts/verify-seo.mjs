import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const origin = 'https://sbc.haak3.de';
const indexed = [
  '/',
  '/de/hilfe',
  '/de/lehrkraefte',
  '/de/ueber',
  '/de/beispiele',
  '/formate/kurzfilm',
  '/formate/erklaervideo',
  '/formate/fotostory',
  '/formate/hoerspiel',
];
const privateRoutes = [
  '/hilfe',
  '/lehrkraefte',
  '/ueber',
  '/beispiele',
  '/setup',
  '/editor',
  '/review',
  '/export',
  '/play',
  '/kontakt',
  '/unterstuetzung',
  '/unterstuetzen',
  '/agb',
  '/datenschutz',
  '/impressum',
];
const unreviewedLocales = ['en', 'es', 'fr', 'nl'];
const contentPages = ['hilfe', 'lehrkraefte', 'ueber'];

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function fileFor(path) {
  const file =
    path === '/'
      ? 'index.html'
      : /\.(?:txt|xml)$/.test(path)
        ? path.slice(1)
        : `${path.slice(1)}.html`;
  return resolve(import.meta.dirname, '..', 'dist', file);
}

function getLocal(path) {
  return readFile(fileFor(path), 'utf8').then((body) => ({
    body,
    headers: new Headers(),
    status: 200,
  }));
}

async function getRemote(base, path) {
  const response = await fetch(new URL(path, base), { cache: 'no-store' });
  return { body: await response.text(), headers: response.headers, status: response.status };
}

export async function verifySeo(base = null, { stage = false } = {}) {
  const get = base ? (path) => getRemote(base, path) : getLocal;
  const titles = new Set();
  for (const path of indexed) {
    const { body, headers, status } = await get(path);
    check(status === 200, `${path}: expected HTTP 200, received ${status}`);
    check(/<main\b/.test(body) && /<h1\b/.test(body), `${path}: missing readable main content`);
    check(body.length > 800, `${path}: public content is unexpectedly short`);
    const title = body.match(/<title>([^<]+)<\/title>/)?.[1];
    check(title && !titles.has(title), `${path}: missing or duplicate title`);
    titles.add(title);
    check(
      /<meta name="description" content="[^"]{35,}"/.test(body),
      `${path}: missing description`,
    );
    check(
      body.includes(`<link rel="canonical" href="${origin}${path}"`),
      `${path}: incorrect canonical`,
    );
    check(!/<meta name="robots" content="noindex/.test(body), `${path}: public page is noindex`);
    check(!/rel="alternate"[^>]*hreflang=/.test(body), `${path}: unapproved hreflang`);
    if (stage)
      check(
        /\bnoindex\b/i.test(headers.get('x-robots-tag') ?? ''),
        `${path}: Stage header must be noindex`,
      );
  }
  for (const path of [
    ...privateRoutes,
    ...unreviewedLocales.flatMap((locale) => contentPages.map((slug) => `/${locale}/${slug}`)),
  ]) {
    const { body, headers, status } = await get(path);
    check(status === 200, `${path}: expected HTTP 200, received ${status}`);
    check(
      /<meta name="robots" content="noindex,follow"/.test(body),
      `${path}: missing noindex meta`,
    );
    if (stage)
      check(
        /\bnoindex\b/i.test(headers.get('x-robots-tag') ?? ''),
        `${path}: Stage header must be noindex`,
      );
  }
  const robots = await get('/robots.txt');
  check(
    robots.status === 200 && robots.body.startsWith('User-agent:'),
    'robots.txt is missing or resolves to HTML',
  );
  check(robots.body.includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt lacks sitemap URL');
  const sitemap = await get('/sitemap.xml');
  check(
    sitemap.status === 200 && sitemap.body.startsWith('<?xml'),
    'sitemap.xml is missing or resolves to HTML',
  );
  const locations = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  check(
    locations.length === indexed.length &&
      locations.every((url, index) => url === `${origin}${indexed[index]}`),
    'sitemap must list only the approved canonical URLs',
  );
  return {
    indexed: indexed.length,
    noindex: privateRoutes.length + unreviewedLocales.length * contentPages.length,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const base = process.argv[2] ?? null;
  const stage = process.argv.includes('--stage');
  try {
    const result = await verifySeo(base, { stage });
    console.log(
      `SEO verification passed: ${result.indexed} indexable pages, ${result.noindex} noindex pages, robots.txt and sitemap.xml${stage ? ', Stage headers' : ''}.`,
    );
  } catch (error) {
    console.error(`SEO verification failed: ${error.message}`);
    process.exitCode = 1;
  }
}
