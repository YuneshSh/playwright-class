import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  02 - ASSERTIONS
 * ============================================================================
 * Two families of assertions:
 *
 * 1) WEB-FIRST (async, auto-retrying) - take a Locator/Page, always `await` them:
 *      await expect(locator).toBeVisible()
 *    They re-check the page until the condition passes or `expect.timeout`
 *    (5s by default, see playwright.config.ts) runs out.
 *
 * 2) GENERIC (sync, no retry) - take a plain value:
 *      expect(2 + 2).toBe(4)
 *    They check ONCE. Using them on page data is a classic source of flakiness:
 *
 *      BAD : expect(await locator.textContent()).toBe('4 products')   // checked once
 *      GOOD: await expect(locator).toHaveText('4 products')          // retried
 * ============================================================================
 */

test.describe('Web-first assertions', () => {
  test('the most used ones', async ({ page }) => {
    await page.goto('/shop.html');

    await expect(page).toHaveTitle('Shop | Demo Store');
    await expect(page).toHaveURL(/\/shop\.html$/);

    const status = page.getByRole('status');
    await expect(status).toBeVisible();
    await expect(status).toHaveText('4 products'); // full text (string = exact after trim)
    await expect(status).toContainText('products'); // substring
    await expect(status).toHaveText(/\d+ products/); // regex

    const cards = page.getByTestId('product-card');
    await expect(cards).toHaveCount(4);
    // Array form checks every element's text in order
    await expect(cards.getByRole('heading')).toHaveText(['Backpack', 'Bike Light', 'Bolt T-Shirt', 'Fleece Jacket']);

    const soldOut = page.getByRole('button', { name: 'Sold out' });
    await expect(soldOut).toBeDisabled();
    await expect(soldOut).toHaveAttribute('disabled', '');
    await expect(cards.first()).toHaveClass('card');
    await expect(cards.first()).toHaveCSS('border-radius', '8px');
  });

  test('form state assertions', async ({ page }) => {
    await page.goto('/login.html');
    const username = page.getByLabel('Username');

    await expect(username).toBeEmpty();
    await expect(username).toBeEditable();
    await username.fill('standard_user');
    await expect(username).toHaveValue('standard_user');

    await username.focus();
    await expect(username).toBeFocused();

    // Accessibility-related assertions
    await expect(page.getByRole('button', { name: 'Log in' })).toHaveAccessibleName('Log in');
    await expect(page.getByLabel('Password')).toHaveAttribute('type', 'password');
  });

  test('negation with .not', async ({ page }) => {
    await page.goto('/widgets.html');
    // .not also retries: it waits until the element is NOT visible.
    await expect(page.getByTestId('slow-message')).not.toBeVisible();
    await expect(page.getByTestId('slow-message')).toBeHidden(); // same thing, reads nicer
  });

  test('custom timeout and custom message', async ({ page }) => {
    await page.goto('/widgets.html');
    await page.getByRole('button', { name: 'Load message' }).click();

    // Override the timeout for one slow assertion, and add a readable message
    // that shows up in the report when it fails.
    await expect(page.getByTestId('slow-message'), 'message should appear after loading').toBeVisible({
      timeout: 10_000,
    });
  });
});

test.describe('Soft assertions', () => {
  test('collect several failures instead of stopping at the first one', async ({ page }) => {
    await page.goto('/shop.html');

    // expect.soft() records a failure but lets the test CONTINUE.
    // The test is still marked failed at the end if any soft assertion failed.
    // Great for checking many independent fields on one page.
    await expect.soft(page.getByRole('status')).toHaveText('4 products');
    await expect.soft(page.getByTestId('cart-count')).toHaveText('0');
    await expect.soft(page.getByTestId('product-card').first()).toContainText('$29.99');

    // You can stop early if soft failures already happened:
    expect(test.info().errors, 'no soft assertion should have failed so far').toHaveLength(0);
  });
});

test.describe('Retrying arbitrary code: expect.poll and expect().toPass()', () => {
  test('expect.poll - retry a function until its RESULT matches', async ({ request }) => {
    // Useful for things that are not on the page: an API, a DB, an email inbox...
    await expect
      .poll(
        async () => {
          const res = await request.get('/api/health');
          return res.status();
        },
        { message: 'health endpoint should return 200', intervals: [500, 1000], timeout: 10_000 },
      )
      .toBe(200);
  });

  test('toPass - retry a whole BLOCK until it stops throwing', async ({ page }) => {
    await page.goto('/widgets.html');
    await expect(async () => {
      await page.getByRole('button', { name: 'Load message' }).click();
      await expect(page.getByTestId('slow-message')).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 10_000 });
  });
});

test.describe('Generic (non-retrying) assertions on plain values', () => {
  test('values, objects, arrays', async ({ request }) => {
    const res = await request.get('/api/products');
    const products = await res.json();

    expect(res.status()).toBe(200);
    expect(products).toHaveLength(4);
    expect(products[0]).toEqual({ id: 1, name: 'Backpack', price: 29.99, stock: 5 }); // deep equality
    expect(products[0]).toMatchObject({ name: 'Backpack' }); // partial match
    expect(products.map((p: { name: string }) => p.name)).toContain('Bike Light');
    expect(products[0].price).toBeGreaterThan(20);
    expect(products[0].price).toBeCloseTo(30, 0);
    expect(products[0]).toHaveProperty('stock');
    expect(products[0]).toEqual(
      expect.objectContaining({ id: expect.any(Number), name: expect.stringMatching(/pack/) }),
    );
  });
});

/**
 * Custom matchers with expect.extend()
 * Lets the team write domain-specific assertions: await expect(cart).toHaveItems(3)
 */
const customExpect = expect.extend({
  async toHavePrice(locator: import('@playwright/test').Locator, expected: number) {
    const assertionName = 'toHavePrice';
    let pass = false;
    let actual = '';
    try {
      await expect(locator.locator('.price')).toHaveText(`$${expected.toFixed(2)}`, { timeout: 2000 });
      pass = true;
    } catch {
      actual = (await locator.locator('.price').textContent()) ?? '';
    }
    return {
      pass,
      name: assertionName,
      message: () => `expected price $${expected.toFixed(2)} but got ${actual}`,
    };
  },
});

test('custom matcher via expect.extend', async ({ page }) => {
  await page.goto('/shop.html');
  await customExpect(page.getByTestId('product-card').filter({ hasText: 'Backpack' })).toHavePrice(29.99);
});
