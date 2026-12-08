import { test as base, expect } from '@playwright/test';
import type { BrowserContext, Route } from '@playwright/test';

const scriptUrl = 'https://static.cloudflareinsights.com/**';
const reportUrl = 'https://cloudflareinsights.com/**';
const script = (route: Route) => route.fulfill({ contentType: 'text/javascript', body: '' });
const report = (route: Route) => route.abort('blockedbyclient');
async function isolateAnalytics(context: BrowserContext) {
  await context.route(scriptUrl, script);
  await context.route(reportUrl, report);
}

/** Firefox routes intercept navigation before its offline service worker.
 * Drop interception while offline; the browser itself prevents external traffic. */
export async function setOffline(context: BrowserContext, offline: boolean) {
  if (offline) {
    await context.unroute(scriptUrl, script);
    await context.unroute(reportUrl, report);
  }
  await context.setOffline(offline);
  if (!offline) await isolateAnalytics(context);
}

/** Functional checks must not wait for third-party telemetry. Page-level CSP
 * probes can override these context routes with their own synthetic beacon. */
export const test = base.extend<{ analyticsIsolation: void }>({
  analyticsIsolation: [
    async ({ context }, use) => {
      await isolateAnalytics(context);
      await use();
    },
    { auto: true },
  ],
});
export { expect };
export type { Page, BrowserContext } from '@playwright/test';
