import { test, expect } from '../fixtures';
import { LoginPage, DashboardPage } from '../pages';

/**
 * ============================================================================
 *  05 - PAGE OBJECT MODEL (POM)
 * ============================================================================
 * A page object wraps the locators and actions of one page (or component)
 * behind a readable API. Benefits:
 *   - One place to update when the UI changes (maintainability)
 *   - Tests read like user stories (readability)
 *   - Reuse across many tests (DRY)
 *
 * See /pages for the classes. Two ways to use them:
 *   A) create them in the test:      const login = new LoginPage(page)
 *   B) inject them with a fixture:   async ({ loginPage }) => { ... }   <- cleaner
 * ============================================================================
 */

test.describe('Login (POM created inside the test)', () => {
  test('valid user lands on the dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboard = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/dashboard/);
    await expect(dashboard.heading).toHaveText('Welcome, Standard User!');
    await expect(dashboard.adminPanel).toBeHidden();
  });

  test('wrong password shows an error', async ({ page }) => {
    // The failed login returns HTTP 401, which the browser logs as a console
    // error. We tell our auto fixture that this is expected.
    test.info().annotations.push({ type: 'allow-console-errors' });
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'nope');
    await loginPage.expectError('Username and password do not match any user');
  });
});

test.describe('Todos and Shop (POM injected via fixtures)', () => {
  test('add, complete and filter todos', async ({ todoPage }) => {
    await todoPage.addTodos('Buy milk', 'Walk dog', 'Read docs');
    await todoPage.toggle('Walk dog');

    await expect(todoPage.counter).toHaveText('2 items left');

    await todoPage.filterBy('Active');
    await expect(todoPage.items).toHaveCount(2);
    await expect(todoPage.item('Walk dog')).toBeHidden();

    await todoPage.filterBy('All');
    await todoPage.remove('Buy milk');
    await expect(todoPage.items).toHaveCount(2);
  });

  test('add products to the cart', async ({ shopPage }) => {
    await shopPage.goto();
    await shopPage.addToCart('Backpack');
    await shopPage.addToCart('Fleece Jacket');
    await expect(shopPage.cartCount).toHaveText('2');
    await expect(shopPage.product('Bike Light').getByRole('button')).toBeDisabled();
  });
});
