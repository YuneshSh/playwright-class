// NOTE: we import `test` from our own fixtures file, not from @playwright/test.
// That `test` knows about every custom fixture defined in fixtures/index.ts.
import { test, expect } from '../fixtures';

/**
 * ============================================================================
 *  04 - FIXTURES
 * ============================================================================
 * BUILT-IN fixtures you get for free:
 *   page        - a fresh tab in a fresh, isolated browser context   (test scope)
 *   context     - the BrowserContext that owns `page` (cookies, storage...)  (test scope)
 *   browser     - the shared browser instance                           (worker scope)
 *   browserName - 'chromium' | 'firefox' | 'webkit'                     (worker scope)
 *   request     - APIRequestContext for API calls                       (test scope)
 *   playwright  - the Playwright library object                         (worker scope)
 *
 * TEST ISOLATION: every test gets a brand-new BrowserContext (like a new
 * incognito profile). No cookies or localStorage leak between tests. Contexts
 * are cheap (milliseconds), so this costs almost nothing.
 *
 * CUSTOM fixtures (see fixtures/index.ts):
 *   loginPage / todoPage / ...  - page objects, ready to use
 *   authedRequest               - API client already logged in (depends on other fixtures)
 *   createdTodo                 - creates data before the test and deletes it after
 *   failOnConsoleErrors         - auto fixture, runs for every test
 *   runId                       - worker-scoped, created once per worker
 *   username / password         - option fixtures, overridable with test.use()
 * ============================================================================
 */

test.describe('Built-in fixtures', () => {
  test('page, context and browserName', async ({ page, context, browserName }) => {
    await page.goto('/');
    // context owns cookies, permissions, storage... page is one tab inside it.
    expect(context.pages()).toContain(page);
    expect(['chromium', 'firefox', 'webkit']).toContain(browserName);
  });

  test('each test starts with a clean context (isolation)', async ({ context }) => {
    // Even though auth.setup.ts logged in before, THIS test has no cookies,
    // because it did not opt in to a storageState.
    expect(await context.cookies()).toEqual([]);
  });

  test('browser fixture: create extra contexts yourself', async ({ browser }) => {
    // Two independent users in the same test (e.g. chat between two people).
    const aliceContext = await browser.newContext();
    const bobContext = await browser.newContext();
    const alice = await aliceContext.newPage();
    const bob = await bobContext.newPage();

    await alice.goto('/todos.html');
    await bob.goto('/todos.html');
    await alice.getByPlaceholder('What needs to be done?').fill('Alice only');
    await alice.getByPlaceholder('What needs to be done?').press('Enter');

    await expect(alice.getByTestId('todo-item')).toHaveCount(1);
    await expect(bob.getByTestId('todo-item')).toHaveCount(0); // isolated!

    // You created them, so you close them.
    await aliceContext.close();
    await bobContext.close();
  });
});

test.describe('Custom fixtures', () => {
  test('page object fixture: no `new TodoPage(page)` boilerplate', async ({ todoPage }) => {
    // todoPage fixture already navigated to /todos.html during its setup.
    await todoPage.addTodos('Write fixtures', 'Explain fixtures');
    await expect(todoPage.items).toHaveCount(2);
  });

  test('data fixture with setup AND teardown', async ({ createdTodo, authedRequest }) => {
    // createdTodo was created through the API before the test started...
    expect(createdTodo.id).toBeGreaterThan(0);
    const res = await authedRequest.get(`/api/todos/${createdTodo.id}`);
    await expect(res).toBeOK();
    // ...and will be deleted automatically after the test, even if it fails.
  });

  test('worker-scoped fixture is shared by tests in the same worker', async ({ runId }) => {
    expect(runId).toMatch(/^w\d+-\d+$/);
    test.info().annotations.push({ type: 'runId', description: runId });
  });

  test('auto fixture runs even though this test does not ask for it', async ({ page }) => {
    // failOnConsoleErrors is watching the console. If this page logged an
    // error, the test would fail in the fixture's teardown.
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('Option fixtures overridden with test.use()', () => {
  // Everything in this describe logs in as admin. Any fixture that depends on
  // `username`/`password` (like authedRequest) automatically follows.
  test.use({ username: 'admin_user', password: 'admin_pass' });

  test('authedRequest is now an admin', async ({ authedRequest }) => {
    const me = await (await authedRequest.get('/api/me')).json();
    expect(me.role).toBe('admin');
  });

  test('UI login with the overridden option', async ({ loginPage, dashboardPage, username, password }) => {
    await loginPage.goto();
    await loginPage.login(username, password);
    await expect(dashboardPage.adminPanel).toBeVisible();
  });
});
