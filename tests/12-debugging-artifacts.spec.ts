import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  12 - DEBUGGING: TRACE VIEWER, SCREENSHOTS, VIDEO, ATTACHMENTS
 * ============================================================================
 * Config options (playwright.config.ts -> use):
 *   trace:      'off' | 'on' | 'retain-on-failure' | 'on-first-retry' | 'on-all-retries'
 *   screenshot: 'off' | 'on' | 'only-on-failure'
 *   video:      'off' | 'on' | 'retain-on-failure' | 'on-first-retry'
 *
 * TRACE VIEWER = the #1 debugging tool. A trace.zip contains, for every action:
 * before/after DOM snapshots, screenshots, console logs, network requests,
 * the source line and the error. Open it with:
 *     npx playwright show-trace test-results/<test-folder>/trace.zip
 * or click it in the HTML report, or drop it on https://trace.playwright.dev
 *
 * Other debugging tools (run from the terminal):
 *   npx playwright test --ui            UI mode: watch mode + time-travel debugging
 *   npx playwright test --debug         Playwright Inspector, step through actions
 *   npx playwright test --headed        see the browser
 *   npx playwright codegen <url>        record actions and generate code
 *   await page.pause()                  pause inside a test and open the Inspector
 *   PWDEBUG=1 / DEBUG=pw:api            environment variables for verbose logs
 * ============================================================================
 */

// Force artifacts ON for this file so you can look at them after a run, even
// though everything passes. Look in test-results/12-debugging-artifacts-*/
test.use({ trace: 'on', video: 'on', screenshot: 'on' });

test('trace, video and screenshot are recorded for this test', async ({ page }) => {
  await page.goto('/todos.html');
  await page.getByPlaceholder('What needs to be done?').fill('Inspect me in the trace viewer');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('todo-item')).toHaveCount(1);
});

test('take screenshots manually', async ({ page }, testInfo) => {
  await page.goto('/shop.html');
  await expect(page.getByTestId('product-card')).toHaveCount(4);

  // Full page screenshot saved to this test's output folder
  await page.screenshot({ path: testInfo.outputPath('shop-full.png'), fullPage: true });

  // Screenshot of one element, with something masked (e.g. dynamic data)
  await page.getByTestId('product-card').first().screenshot({ path: testInfo.outputPath('first-card.png') });

  // Attach a screenshot to the HTML report
  await testInfo.attach('shop page', { body: await page.screenshot(), contentType: 'image/png' });
});

test('attach any data to the report', async ({ page }, testInfo) => {
  await page.goto('/shop.html');
  const products = await (await page.request.get('/api/products')).json();
  await testInfo.attach('products.json', {
    body: JSON.stringify(products, null, 2),
    contentType: 'application/json',
  });
});

test('capture console logs and page errors', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (msg) => logs.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}`));

  await page.goto('/');
  await page.evaluate(() => console.log('hello from the browser'));
  expect(logs).toContain('[log] hello from the browser');
});

/**
 * Manual tracing (e.g. in a plain Node script, outside the test runner):
 *
 *   const context = await browser.newContext();
 *   await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
 *   const page = await context.newPage();
 *   await page.goto('http://localhost:3000');
 *   await context.tracing.stop({ path: 'trace.zip' });
 *
 * Inside the test runner you normally just use the `trace` option, because the
 * runner already traces every context for you (and a context can only have one
 * trace running, so calling tracing.start() here would throw).
 */
