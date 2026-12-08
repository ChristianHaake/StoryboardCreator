import assert from 'node:assert/strict';
import { createWriteStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pipeline } from 'node:stream/promises';
import test from 'node:test';

const require = createRequire(import.meta.url);
const workboxRequire = createRequire(require.resolve('workbox-build'));
const packageJsonRequire = createRequire(require.resolve('@npmcli/package-json'));
const arboristRequire = createRequire(require.resolve('@npmcli/arborist'));
const pacoteRequire = createRequire(require.resolve('pacote'));

test('overridden glob and minimatch preserve their consumers and literal matching', async () => {
  const root = await mkdtemp(join(tmpdir(), 'storyboard-glob-{fixture}-'));
  try {
    await writeFile(join(root, 'keep.js'), 'export {};');
    await writeFile(join(root, 'skip.js'), 'export {};');
    const options = { cwd: root, follow: false, ignore: [join(root, 'skip.js')] };
    assert.deepEqual(workboxRequire('glob').globSync('**/*.js', options), ['keep.js']);
    assert.deepEqual(await packageJsonRequire('glob').glob(['**/*.js'], options), ['keep.js']);
    const { minimatch, Minimatch } = arboristRequire('minimatch');
    assert.equal(new Minimatch('*.js', { matchBase: true }).match('folder/keep.js'), true);
    assert.deepEqual(minimatch.match(['keep.js', 'image.png'], '*.js'), ['keep.js']);
    const literal = 'clip[one]?.png';
    const escaped = minimatch.escape(literal);
    assert.equal(minimatch(literal, escaped), true);
    assert.equal(minimatch('clipo1.png', escaped), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('overridden tar preserves pacote creation and node-gyp extraction APIs', async () => {
  const tar = pacoteRequire('tar');
  const root = await mkdtemp(join(tmpdir(), 'storyboard-tar-'));
  try {
    await mkdir(join(root, 'project'));
    await mkdir(join(root, 'extracted'));
    await writeFile(join(root, 'project', 'clip.txt'), 'local fixture');
    const archive = join(root, 'fixture.tgz');
    await pipeline(
      tar.c({ cwd: root, gzip: true, portable: true }, ['project/clip.txt']),
      createWriteStream(archive),
    );
    await tar.extract({
      file: archive,
      cwd: join(root, 'extracted'),
      strip: 1,
      filter: (path) => path.endsWith('clip.txt'),
    });
    assert.equal(await readFile(join(root, 'extracted', 'clip.txt'), 'utf8'), 'local fixture');
    assert.equal(tar.x, tar.extract);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
