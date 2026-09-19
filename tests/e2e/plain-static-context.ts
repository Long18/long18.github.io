import type { Browser, BrowserContext } from '@playwright/test';

/** Pre-rendered HTML only: block app bundles; keep JS on so axe can analyze. */
export async function newPlainStaticContext(
  browser: Browser,
): Promise<BrowserContext> {
  const context = await browser.newContext({ javaScriptEnabled: true });
  await context.route('**/*', (route) => {
    if (route.request().resourceType() === 'script') {
      return route.abort();
    }
    return route.continue();
  });
  return context;
}

export async function newPlainNoJsContext(
  browser: Browser,
): Promise<BrowserContext> {
  return browser.newContext({ javaScriptEnabled: false });
}