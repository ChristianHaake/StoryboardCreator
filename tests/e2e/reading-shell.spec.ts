import { expect, test } from '../fixtures/test';

test('static reading routes use the family shell and dismiss the menu accessibly', async ({
  page,
}) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/de/hilfe', '/formate/kurzfilm']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      const logo = page.locator('header .brand-logo-default');
      expect(
        await logo.evaluate((image) => (image as HTMLImageElement).naturalWidth),
      ).toBeGreaterThan(0);
      const header = await page.locator('header').boundingBox();
      expect(header?.height).toBe(width === 320 ? 65 : 92);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await expect(page.locator('footer nav a')).toHaveText(['Unterstützen', 'Weitere Apps']);
      const menu = page.locator('[data-reading-menu]');
      const trigger = menu.locator('summary');
      await trigger.click();
      await expect(menu.locator('nav a')).toHaveText([
        'Hilfe',
        'Beispiele',
        'Über',
        'Für Lehrkräfte',
        'Kontakt',
        'Unterstützen',
        'AGB',
        'Datenschutz',
        'Impressum',
      ]);
      const panel = await menu.locator('nav').boundingBox();
      expect(panel?.x).toBeGreaterThanOrEqual(0);
      expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeLessThanOrEqual(width);
      await page.keyboard.press('Escape');
      await expect(menu).not.toHaveAttribute('open', '');
      await expect(trigger).toBeFocused();
    }
  }
});

test('static locale selection keeps the reading route and disables untranslated documents', async ({
  page,
}) => {
  await page.goto('/de/hilfe');
  await page.locator('.language-menu select').selectOption('fr');
  await expect(page).toHaveURL(/\/fr\/hilfe$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('footer nav a').last()).toHaveText('Autres applications');
  const menu = page.locator('[data-reading-menu]');
  await menu.locator('summary').click();
  await menu.locator('a[href="/fr/ueber"]').click();
  await expect(page).toHaveURL(/\/fr\/ueber$/);
  await page.goto('/de/beispiele');
  await expect(page.locator('.language-menu select')).toBeDisabled();
  await page.goto('/formate/hoerspiel');
  await expect(page.locator('.language-menu select')).toBeDisabled();
});

test('static reading content, menu and language links work without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, locale: 'de-DE' });
  try {
    const page = await context.newPage();
    await page.goto('/de/hilfe');
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('.language-menu select')).toBeDisabled();
    const menu = page.locator('[data-reading-menu]');
    await menu.locator('summary').click();
    await expect(menu.locator('a[href="/unterstuetzung"]')).toBeVisible();
    await page.locator('.seo-languages a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/nl\/hilfe$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('footer .creator-more-apps')).toHaveText('Meer apps');
  } finally {
    await context.close();
  }
});
