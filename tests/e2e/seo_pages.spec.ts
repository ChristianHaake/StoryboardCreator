import { expect, test } from '../fixtures/test';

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

test('skip link is the first Tab stop and moves focus to main without JavaScript', async ({
  page,
  browserName,
}) => {
  await page.goto('/formate/hoerspiel');
  const skipLink = page.getByRole('link', { name: 'Zum Inhalt springen' });
  const hiddenPosition = await skipLink.boundingBox();
  expect(hiddenPosition?.x).toBeLessThan(0);

  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  const focusedPosition = await skipLink.boundingBox();
  expect(focusedPosition?.x).toBeGreaterThanOrEqual(0);
  expect(focusedPosition?.x).toBeLessThan(320);

  await page.keyboard.press('Enter');
  const main = page.locator('main#main');
  await expect(main).toBeFocused();
  await expect(page).toHaveURL(/\/formate\/hoerspiel#main$/);
  // Ordinary links still follow Safari's native Option+Tab navigation preference.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(main.locator('a').first()).toBeFocused();
});
