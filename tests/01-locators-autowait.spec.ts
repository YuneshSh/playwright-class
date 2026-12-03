import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  01 - LOCATORS & AUTO-WAITING
 * ============================================================================
 * A Locator is a *recipe* for finding element(s). It is LAZY: nothing is
 * searched until you perform an action or assertion. Every time you use it,
 * it is resolved again, so it never goes "stale" (unlike Selenium WebElements).
 *
 * Recommended priority (most user-facing and stable first):
 *   1. page.getByRole()        - how assistive tech and users see the page
 *   2. page.getByLabel()       - form fields
 *   3. page.getByPlaceholder()
 *   4. page.getByText()
 *   5. page.getByAltText() / getByTitle()
 *   6. page.getByTestId()      - stable contract with developers (data-testid)
 *   7. page.locator('css=...') / page.locator('xpath=...') - last resort
 *
 * AUTO-WAITING: before an action like click(), Playwright waits until the
 * element is attached, visible, stable (not animating), enabled, and receives
 * events. So you almost never need explicit waits or sleeps.
 * ============================================================================
 */

test.describe('Locators', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login.html');
  });

  test('built-in user-facing locators', async ({ page }) => {
    // By ARIA role + accessible name. The best default choice.
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Log in' })).toBeEnabled();

    // By the <label> text associated with an input.
    await page.getByLabel('Username').fill('standard_user');

    // By data-testid (configurable with `testIdAttribute` in the config).
    await expect(page.getByTestId('login-error')).toBeEmpty();

    // By text. Substring and case-insensitive by default; use exact for strict.
    await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  });

  test('CSS and XPath still work (but prefer the ones above)', async ({ page }) => {
    await expect(page.locator('#username')).toBeVisible(); // CSS
    await expect(page.locator('xpath=//button[@type="submit"]')).toHaveText('Log in'); // XPath
    await expect(page.locator('form >> text=Password')).toBeVisible(); // chained selector syntax
  });
});

test.describe('Filtering and chaining locators', () => {
  test('narrow down lists with filter(), nth(), first(), last()', async ({ page }) => {
    await page.goto('/shop.html');
    const cards = page.getByTestId('product-card');

    // Count is an assertion that retries until the products have loaded.
    await expect(cards).toHaveCount(4);

    // filter({ hasText }) - keep the cards containing this text
    const backpack = cards.filter({ hasText: 'Backpack' });
    await expect(backpack.getByText('$29.99')).toBeVisible();

    // filter({ has }) - keep cards containing a matching child locator
    const soldOut = cards.filter({ has: page.getByRole('button', { name: 'Sold out' }) });
    await expect(soldOut).toHaveCount(1);
    await expect(soldOut.getByRole('heading')).toHaveText('Bike Light');

    // filter({ hasNot }) / hasNotText - the opposite
    await expect(cards.filter({ hasNotText: 'Sold out' })).toHaveCount(3);

    // Position based (use sparingly: order can change)
    await expect(cards.first().getByRole('heading')).toHaveText('Backpack');
    await expect(cards.last().getByRole('heading')).toHaveText('Fleece Jacket');
    await expect(cards.nth(2).getByRole('heading')).toHaveText('Bolt T-Shirt');

    // Chaining: search INSIDE another locator
    await cards.filter({ hasText: 'Backpack' }).getByRole('button').click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('and() / or() combinators', async ({ page }) => {
    await page.goto('/widgets.html');

    // or(): matches either. Useful when the UI can show one of two things.
    const anyDialogButton = page
      .getByRole('button', { name: 'Show alert' })
      .or(page.getByRole('button', { name: 'Rename' }));
    await expect(anyDialogButton).toHaveCount(2);

    // and(): must match BOTH locators.
    const disabledSubmit = page.getByRole('button', { name: 'Submit' }).and(page.locator('[disabled]'));
    await expect(disabledSubmit).toBeVisible();
  });

  test('strictness: actions fail if a locator matches more than one element', async ({ page }) => {
    await page.goto('/shop.html');
    await expect(page.getByTestId('product-card')).toHaveCount(4);

    // This would throw "strict mode violation: resolved to 3 elements":
    //   await page.getByRole('button', { name: 'Add to cart' }).click();
    // Fix it by making the locator more specific (filter/first/nth).
    const error = await page
      .getByRole('button', { name: 'Add to cart' })
      .click({ timeout: 1000 })
      .catch((e: Error) => e);
    expect(String(error)).toContain('strict mode violation');
  });
});

test.describe('Auto-waiting', () => {
  test('waits for an element that appears later - no sleep needed', async ({ page }) => {
    await page.goto('/widgets.html');
    await page.getByRole('button', { name: 'Load message' }).click();

    // The message appears after ~1.5s. toBeVisible() retries until then.
    await expect(page.getByTestId('slow-message')).toBeVisible();
    // NEVER do this: await page.waitForTimeout(2000);  (slow AND flaky)
  });

  test('waits for a button to become enabled before clicking', async ({ page }) => {
    await page.goto('/widgets.html');
    const submit = page.getByRole('button', { name: 'Submit' });
    await expect(submit).toBeDisabled();

    await page.getByLabel('I accept the terms').check();
    await submit.click(); // actionability checks: visible, stable, enabled...
    await expect(submit).toBeEnabled();
  });

  test('waits for slow network data', async ({ page }) => {
    // The API is told to answer after 1 second.
    await page.goto('/shop.html?delay=1000');
    await expect(page.getByRole('status')).toHaveText('4 products');
  });

  test('common actions', async ({ page }) => {
    await page.goto('/widgets.html');
    await page.getByLabel('Country').selectOption('lk'); // by value or label
    await expect(page.getByLabel('Country')).toHaveValue('lk');

    await page.getByText('Hover me').hover();
    await expect(page.getByRole('tooltip')).toBeVisible();

    await page.getByLabel('I accept the terms').check();
    await expect(page.getByLabel('I accept the terms')).toBeChecked();

    // Keyboard
    await page.goto('/todos.html');
    await page.getByPlaceholder('What needs to be done?').pressSequentially('Typed slowly', { delay: 20 });
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('todo-item')).toHaveText(/Typed slowly/);
  });
});
