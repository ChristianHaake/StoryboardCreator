import { expect, test } from '../fixtures/test';
import fs from 'node:fs';

test('PDF title remains readable on white paper in every editor appearance', async ({ page }) => {
  // Three rasterized PDFs can exceed a minute on shared WebKit CI runners.
  // This checks output pixels, not export speed; that has a separate test.
  test.setTimeout(180_000);
  await page.goto('/beispiele');
  await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
  for (const theme of ['light', 'dark', 'contrast']) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-theme', value),
      theme,
    );
    const downloadPromise = page.waitForEvent('download', { timeout: 45_000 });
    await page.getByRole('button', { name: 'Exportieren', exact: true }).click();
    await page.locator('.project-action-bar__export-menu').getByRole('button', { name: 'PDF', exact: true }).click();
    // Ein fehlgeschlagener Export meldet sich als Fehler-Toast. Ohne diese
    // Alternative wartet der Test den vollen Timeout, obwohl der Export
    // längst abgebrochen ist und keine Datei mehr liefern wird.
    const errorToast = page.locator('.app-status--error span').first();
    const outcome = await Promise.race([
      downloadPromise.then((download) => ({ download })),
      errorToast
        .waitFor({ state: 'visible', timeout: 45_000 })
        .then(async () => ({ error: await errorToast.innerText() })),
    ]);
    if ('error' in outcome) {
      throw new Error(`PDF-Export fehlgeschlagen: ${outcome.error}`);
    }
    const download = outcome.download;
    const bytes = fs.readFileSync((await download.path())!);
    const text = bytes.toString('latin1');
    const match = /\/Subtype \/Image[\s\S]*?\/Length (\d+)[^>]*>>\s*stream\r?\n/.exec(text)!;
    expect(match).not.toBeNull();
    const start = match.index + match[0].length;
    const jpeg = bytes.subarray(start, start + Number(match[1])).toString('base64');
    const titleInk = await page.evaluate(async (encoded) => {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${encoded}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      // Title area, above the separator and scene cards: check the actual PDF pixels.
      const pixels = context.getImageData(100, 110, 1000, 75).data;
      let ink = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        if (pixels[index] < 100 && pixels[index + 1] < 100 && pixels[index + 2] < 100) ink++;
      }
      return ink;
    }, jpeg);
    expect(titleInk, `${theme}: dark title pixels on white paper`).toBeGreaterThan(500);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  }
});
