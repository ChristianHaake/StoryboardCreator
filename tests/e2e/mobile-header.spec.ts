import { expect, test } from '@playwright/test';

for (const width of [320, 390]) {
  test(`compact mobile header keeps file menu accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const header = page.locator('header').first();
    const language = page.getByRole('combobox', { name: 'Sprache' });
    const file = page.getByRole('button', { name: 'Datei', exact: true });
    await expect(language).toBeVisible();
    await expect(file).toBeVisible();
    const headerBox = (await header.boundingBox())!;
    const languageBox = (await language.boundingBox())!;
    const fileBox = (await file.boundingBox())!;
    expect(headerBox.height).toBeLessThanOrEqual(120);
    expect(languageBox.height).toBeGreaterThanOrEqual(44);
    expect(fileBox.width).toBeGreaterThanOrEqual(44);
    expect(fileBox.height).toBeGreaterThanOrEqual(44);
    expect(languageBox.x + languageBox.width).toBeLessThanOrEqual(fileBox.x);
    await file.focus();
    await page.keyboard.press('Enter');
    await expect(file).toHaveAttribute('aria-expanded', 'true');
    const menuBox = (await page.locator('.file-menu-panel').boundingBox())!;
    expect(menuBox.x).toBeGreaterThanOrEqual(0);
    expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(file).toBeFocused();
    await page.emulateMedia({ media: 'print' });
    await expect(header).toBeHidden();
  });
}
