import { expect, test } from '../fixtures/test';
import type { Locator } from '@playwright/test';
import { strToU8, zipSync } from 'fflate';

async function expectContrast(locator: Locator, minimum = 4.5) {
  const ratio = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const luminance = (color: string) => {
      const [r, g, b] = color
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number)
        .map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const values = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(minimum);
}

async function example(page: import('@playwright/test').Page) {
  await page.goto('/beispiele');
  await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Szene 1', exact: true })).toBeVisible();
}

for (const theme of ['light', 'dark', 'contrast']) {
  test(`menu, dialog and real notifications keep contrast in ${theme}`, async ({ page }) => {
    await example(page);
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-theme', value),
      theme,
    );
    await expectContrast(page.locator('.info-menu__trigger'), 3);
    await page.getByRole('button', { name: 'Felder konfigurieren', exact: true }).click();
    const done = page.getByRole('button', { name: 'Fertig', exact: true });
    await expectContrast(done);
    await done.click();
    await page.getByRole('button', { name: 'Szene 1 löschen', exact: true }).click();
    const notice = page.getByRole('status').filter({ hasText: 'Szene 1 gelöscht' });
    await expect(notice).toBeVisible();
    await expectContrast(notice);
    await notice.getByRole('button', { name: 'Rückgängig', exact: true }).click();
    await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
      name: 'corrupt.storyboard',
      mimeType: 'application/zip',
      buffer: Buffer.from(zipSync({ 'data.json': strToU8('{invalid') })),
    });
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Ersetzen', exact: true })
      .click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expectContrast(page.getByRole('alert'));
    await page.getByRole('alert').getByRole('button').click();
    await page.getByRole('button', { name: 'Datei', exact: true }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Speichern', exact: true }).click();
    await download;
    const saved = page.getByRole('status').filter({ hasText: 'Projekt gespeichert' });
    await expect(saved).toBeVisible();
    await expectContrast(saved);
    await saved.getByRole('button').click();
    await page.evaluate(() => {
      const notice = document.createElement('div');
      notice.className = 'app-status pwa-update-prompt';
      notice.textContent = 'Update';
      document.querySelector('#root')!.append(notice);
    });
    await expectContrast(page.locator('.pwa-update-prompt'));
  });
}

test('mobile steps, scene actions, long titles and preview keep their navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await example(page);
  const progress = page.getByRole('navigation', { name: 'Fortschritt', exact: true });
  await expect(progress.locator('[aria-current="step"]')).toContainText('Storyboard');
  await expect(progress.getByRole('listitem').first()).toHaveText(/Format.*abgeschlossen/);
  await page.getByRole('button', { name: 'Szene 1 nach unten verschieben', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Szene an Position 2 abgelegt.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Szene 1 einklappen', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Szene 1 ausklappen', exact: true })).toBeVisible();
  const longTitle = 'A'.repeat(250);
  await page.getByRole('textbox', { name: 'Szene 2', exact: true }).fill(longTitle);
  await page.getByRole('button', { name: 'Vorschau', exact: true }).click();
  await expect(progress.locator('[aria-current="step"]')).toContainText('Storyboard');
  const title = page
    .getByRole('region', { name: 'Vorschau', exact: true })
    .getByRole('heading', { name: `2. ${longTitle}`, exact: true });
  await expect(title).toBeVisible();
  expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  // The common renderer keeps the same wrapping rule for PDF and print.
  await expect(page.locator('.live-document-preview h3').filter({ hasText: longTitle })).toHaveCSS(
    'overflow-wrap',
    'anywhere',
  );
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Prüfen & Abschließen', exact: true }).click();
  await expect(page).toHaveURL(/\/review$/);
  await page.getByRole('button', { name: 'Zurück zum Editor', exact: true }).click();
  await page.getByRole('button', { name: 'Weiter zur Prüfung', exact: true }).click();
  await expect(page).toHaveURL(/\/review$/);
});

test('a missing ZIP image reports the problem and preserves current work', async ({ page }) => {
  await example(page);
  await page.getByRole('textbox', { name: 'Szene 1', exact: true }).fill('Meine erhaltene Szene');
  const project = {
    version: '1.7',
    metaData: { id: 'broken', projectName: 'Unvollständig', productType: 'shortFilm' },
    scenes: [{ id: 'missing', imageFileName: 'images/missing.png' }],
  };
  await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
    name: 'missing.storyboard',
    mimeType: 'application/zip',
    buffer: Buffer.from(zipSync({ 'data.json': strToU8(JSON.stringify(project)) })),
  });
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Ersetzen', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'Bilddatei fehlt im Projekt: images/missing.png',
  );
  await expect(page.getByRole('textbox', { name: 'Szene 1', exact: true })).toHaveValue(
    'Meine erhaltene Szene',
  );
});
