import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  10 - TAGS & ANNOTATIONS
 * ============================================================================
 * TAGS label tests so you can run a subset:
 *     npx playwright test --grep @smoke
 *     npx playwright test --grep-invert @slow
 *     npx playwright test --grep "@smoke|@regression"      (OR)
 *     npx playwright test --grep "(?=.*@smoke)(?=.*@cart)" (AND)
 *   Or per project in the config:  { name: 'smoke', grep: /@smoke/ }
 *
 * ANNOTATIONS change how a test is treated:
 *   test.skip()  - do not run (optionally only under a condition)
 *   test.fixme() - known broken, do not run, should be fixed
 *   test.fail()  - EXPECTED to fail; the run fails if it unexpectedly passes
 *   test.slow()  - triple the timeout
 *   test.only()  - run only this test (forbidden on CI by `forbidOnly`)
 *   custom       - { type: 'issue', description: 'JIRA-123' } shown in the report
 * ============================================================================
 */

// Tags via the details object (recommended syntax)
test('home page loads', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Demo Store');
});

test('cart counter increments', { tag: ['@smoke', '@cart'] }, async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByTestId('product-card').first().getByRole('button').click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});

// Tags on a whole describe block apply to every test inside
test.describe('checkout', { tag: '@regression' }, () => {
  test('sold out products cannot be added', async ({ page }) => {
    await page.goto('/shop.html');
    await expect(page.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });
});

// Older style: tag inside the title (still works with --grep)
test('todo counter text @regression', async ({ page }) => {
  await page.goto('/todos.html');
  await expect(page.getByTestId('todo-count')).toHaveText('0 items left');
});

test.describe('annotations', () => {
  test('custom annotation linking to a ticket', {
    annotation: [
      { type: 'issue', description: 'https://jira.example.com/browse/SHOP-123' },
      { type: 'owner', description: 'checkout-team' },
    ],
  }, async ({ page }) => {
    await page.goto('/shop.html');
    await expect(page.getByTestId('product-card')).toHaveCount(4);
  });

  test.skip('skipped unconditionally', async () => {
    // never runs
  });

  test('skipped only on webkit', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Feature not supported on Safari yet');
    await page.goto('/');
  });

  test('skipped on CI', async () => {
    test.skip(!!process.env.CI, 'Needs a local resource');
  });

  test.fixme('known bug: discount codes are not implemented', async ({ page }) => {
    await page.goto('/shop.html');
    await page.getByLabel('Discount code').fill('SAVE10');
  });

  test('expected to fail (documents a known bug)', async ({ page }) => {
    test.fail(true, 'BUG-42: cart count should start at 1 for VIP users');
    await page.goto('/shop.html');
    await expect(page.getByTestId('cart-count')).toHaveText('1', { timeout: 1000 });
  });

  test('runtime info about the current test', async ({}, testInfo) => {
    expect(testInfo.title).toBe('runtime info about the current test');
    expect(testInfo.tags).toEqual([]);
    expect(testInfo.project.name).toBeTruthy();
  });
});
