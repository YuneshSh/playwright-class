import { test, expect } from '../fixtures';

/**
 * ============================================================================
 *  07 - NETWORK INTERCEPTION & MOCKING  (page.route / context.route)
 * ============================================================================
 * page.route(urlPattern, handler) intercepts matching requests. In the handler:
 *   route.fulfill({...})  - answer with a fake response (never hits the server)
 *   route.continue({...}) - send it on, optionally changing url/headers/body
 *   route.fetch()         - get the REAL response, then modify it and fulfill
 *   route.abort()         - simulate a network failure
 *
 * Why mock?
 *   - Test UI states that are hard to produce: empty lists, errors, slow APIs
 *   - Make tests independent from flaky/expensive third-party services
 *   - Speed
 *
 * Also here: waiting for / asserting on real network traffic with
 * page.waitForResponse() and page.on('request').
 * ============================================================================
 */

test.describe('Mocking responses', () => {
  test('fulfill with fake JSON', async ({ page, shopPage }) => {
    await page.route('**/api/products', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ id: 99, name: 'Mocked Mug', price: 5, stock: 1 }]),
        // or simply: json: [{ ... }]
      }),
    );

    await shopPage.goto();
    await expect(shopPage.productCards).toHaveCount(1);
    await expect(shopPage.product('Mocked Mug')).toContainText('$5.00');
  });

  test('empty state', async ({ page, shopPage }) => {
    await page.route('**/api/products', (route) => route.fulfill({ json: [] }));
    await shopPage.goto();
    await expect(shopPage.status).toHaveText('No products found');
  });

  test('server error state (500)', async ({ page, shopPage }) => {
    test.info().annotations.push({ type: 'allow-console-errors' }); // the browser logs the 500
    await page.route('**/api/products', (route) =>
      route.fulfill({ status: 500, json: { error: 'boom' } }),
    );
    await shopPage.goto();
    await expect(shopPage.status).toHaveText(/Could not load products/);
  });

  test('network failure with route.abort()', async ({ page, shopPage }) => {
    test.info().annotations.push({ type: 'allow-console-errors' });
    await page.route('**/api/products', (route) => route.abort('internetdisconnected'));
    await shopPage.goto();
    await expect(shopPage.status).toHaveText(/Could not load products/);
  });

  test('modify a REAL response with route.fetch()', async ({ page, shopPage }) => {
    await page.route('**/api/products', async (route) => {
      const response = await route.fetch(); // real call to the server
      const products = await response.json();
      products[0].name = 'Patched Backpack';
      await route.fulfill({ response, json: products }); // keep status/headers, replace body
    });
    await shopPage.goto();
    await expect(shopPage.productCards.first()).toContainText('Patched Backpack');
    await expect(shopPage.productCards).toHaveCount(4);
  });

  test('change the request with route.continue()', async ({ page, shopPage }) => {
    await page.route('**/api/products*', (route) => {
      const url = new URL(route.request().url());
      url.searchParams.set('delay', '300');
      return route.continue({ url: url.toString(), headers: { ...route.request().headers(), 'x-test': '1' } });
    });
    await shopPage.goto();
    await expect(shopPage.productCards).toHaveCount(4);
  });

  test('block images/fonts/analytics to speed tests up', async ({ page }) => {
    // Glob, regex or predicate patterns all work.
    await page.route(/\.(png|jpg|jpeg|woff2?)$/, (route) => route.abort());
    await page.route('**/analytics/**', (route) => route.fulfill({ status: 204 }));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('Observing real traffic', () => {
  test('wait for a specific response and assert on it', async ({ page }) => {
    // Start waiting BEFORE the action that triggers the request, to avoid a race.
    const responsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/login') && res.request().method() === 'POST',
    );

    await page.goto('/login.html');
    await page.getByLabel('Username').fill('standard_user');
    await page.getByLabel('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Log in' }).click();

    const response = await responsePromise;
    expect(response.status()).toBe(200);
    expect(response.request().postDataJSON()).toEqual({ username: 'standard_user', password: 'secret_sauce' });
  });

  test('listen to every request', async ({ page }) => {
    const apiCalls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/')) apiCalls.push(`${req.method()} ${new URL(req.url()).pathname}`);
    });
    await page.goto('/shop.html');
    await expect(page.getByTestId('product-card')).toHaveCount(4);
    expect(apiCalls).toContain('GET /api/products');
  });

  test('HAR replay: record once, replay offline', async ({ page }) => {
    // page.routeFromHAR() serves responses from a recorded HAR file.
    // Record with: { update: true }. Replay with: { update: false } (default).
    // Here we record into a temp file and then just check the page worked.
    await page.routeFromHAR(test.info().outputPath('products.har'), {
      url: '**/api/products',
      update: true,
    });
    await page.goto('/shop.html');
    await expect(page.getByTestId('product-card')).toHaveCount(4);
  });
});

test('context.route applies to every page (tab) in the context', async ({ context }) => {
  await context.route('**/api/products', (route) => route.fulfill({ json: [] }));
  const tab1 = await context.newPage();
  const tab2 = await context.newPage();
  await tab1.goto('/shop.html');
  await tab2.goto('/shop.html');
  await expect(tab1.getByRole('status')).toHaveText('No products found');
  await expect(tab2.getByRole('status')).toHaveText('No products found');
});
