import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });

test('public SEO pages remain readable and linked without JavaScript', async ({ page }) => {
  for (const [path, heading] of [
    ['/', 'Storyboard online erstellen'],
    ['/de/hilfe', 'Hilfe'],
    ['/de/beispiele', 'Storyboard-Beispiele'],
    ['/formate/kurzfilm', 'Kurzfilm'],
    ['/formate/erklaervideo', 'Erklärvideo'],
    ['/formate/fotostory', 'Fotostory'],
    ['/formate/hoerspiel', 'Hörspiel'],
  ]) {
    await page.goto(path);
    await expect(page.locator('main h1')).toContainText(heading);
    await expect(page.locator('main a[href="/"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
  await page.goto('/de/hilfe');
  await expect(
    page
      .getByRole('navigation', { name: 'Language / Sprache' })
      .getByRole('link', { name: 'English' }),
  ).toHaveAttribute('href', '/en/hilfe');
});
