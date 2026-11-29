import { expect, test } from '@playwright/test';

for (const step of ['editor', 'review', 'export']) {
  for (const action of ['pdf', 'print']) {
    test(`${action} preserves focus, window and pane scroll from ${step}`, async ({ page }) => {
      await page.goto('/beispiele');
      await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
      if (step !== 'editor') {
        await page.getByRole('button', { name: 'Prüfen & Abschließen', exact: true }).click();
      }
      if (step === 'export') {
        await page.getByRole('button', { name: 'Weiter zum Export', exact: true }).click();
      }
      await expect(page).toHaveURL(new RegExp(`/${step}$`));
      if (step === 'editor') await expect(page.locator('.editor-workspace')).toBeVisible();
      else await expect(page.locator('.editor-workspace')).toHaveCount(0);
      await expect(page.locator('main h1')).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled([...document.images].map((image) => image.decode()));
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
      });
      const button = page.getByRole('button', {
        name: action === 'print' ? 'Drucken' : step === 'export' ? 'Als PDF herunterladen' : 'PDF',
        exact: true,
      });
      await button.focus();
      const before = await page.evaluate(() => {
        window.print = () => {
          window.dispatchEvent(new Event('beforeprint'));
          window.dispatchEvent(new Event('afterprint'));
        };
        window.scrollTo(0, 140);
        const panes = [
          ...document.querySelectorAll<HTMLElement>(
            '.editor-workspace__editor, .editor-workspace__preview',
          ),
        ];
        panes.forEach((pane) => {
          pane.scrollTop = 80;
        });
        return {
          scroll: window.scrollY,
          panes: panes.map((pane) => pane.scrollTop),
          history: history.length,
        };
      });
      const download = action === 'pdf' ? page.waitForEvent('download') : undefined;
      // Activate the focused control without Playwright scrolling it into view.
      await button.evaluate((element: HTMLButtonElement) => element.click());
      if (download) await download;
      await expect(button).toBeEnabled();
      await expect(page.locator('#print-document-host')).toHaveCount(0);
      await expect(button).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(before.scroll);
      expect(
        await page.evaluate(() =>
          [
            ...document.querySelectorAll<HTMLElement>(
              '.editor-workspace__editor, .editor-workspace__preview',
            ),
          ].map((pane) => pane.scrollTop),
        ),
      ).toEqual(before.panes);
      expect(await page.evaluate(() => history.length)).toBe(before.history);
      await expect(page).toHaveURL(new RegExp(`/${step}$`));
    });
  }
}
