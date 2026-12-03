import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { LoginPage, DashboardPage, TodoPage, ShopPage } from '../pages';

/**
 * ============================================================================
 *  CUSTOM FIXTURES
 * ============================================================================
 * A fixture is a piece of setup (and teardown) that a test asks for by NAME:
 *
 *    test('x', async ({ todoPage }) => { ... })
 *
 * Playwright only runs the fixtures a test actually uses, runs them in
 * dependency order, and tears them down in reverse order. This is why
 * fixtures are preferred over beforeEach/afterEach for reusable setup.
 *
 * Anatomy of a fixture:
 *
 *    myFixture: async ({ otherFixture }, use, testInfo) => {
 *      const value = await setUp();   // 1. SETUP   (before the test)
 *      await use(value);              // 2. the test runs here
 *      await tearDown(value);         // 3. TEARDOWN (after the test, even if it failed)
 *    }
 *
 * Scopes:
 *    'test'   (default) - created for every test that uses it. Like `page`.
 *    'worker'           - created once per worker process and shared by all the
 *                         tests it runs. Like `browser`. Use for expensive setup.
 * Options:
 *    { auto: true }   - runs for every test even if not requested by name.
 *    { option: true } - a configurable value that can be overridden in the
 *                       config (projects[].use) or with test.use().
 * ============================================================================
 */

type Todo = { id: number; title: string; completed: boolean };

// Types for test-scoped fixtures
type TestFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  todoPage: TodoPage;
  shopPage: ShopPage;
  authedRequest: APIRequestContext;
  createdTodo: Todo;
  failOnConsoleErrors: void;
};

// Types for worker-scoped fixtures and options
type WorkerFixtures = {
  runId: string;
};

type Options = {
  username: string;
  password: string;
};

export const test = base.extend<TestFixtures & Options, WorkerFixtures>({
  // ---- Option fixtures: values with defaults that can be overridden ---------
  // In the config:   projects: [{ name: 'admin', use: { username: 'admin_user' } }]
  // In a spec file:  test.use({ username: 'admin_user', password: 'admin_pass' })
  username: ['standard_user', { option: true }],
  password: ['secret_sauce', { option: true }],

  // ---- Page object fixtures (test scope) ------------------------------------
  // The test no longer needs `new LoginPage(page)` boilerplate.
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  // This fixture also performs setup: it navigates before handing over.
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await use(todoPage);
  },
  shopPage: async ({ page }, use) => {
    await use(new ShopPage(page));
  },

  // ---- A fixture that depends on other fixtures -----------------------------
  // Builds an API client that is already logged in as `username`.
  authedRequest: async ({ playwright, baseURL, username, password }, use) => {
    const anon = await playwright.request.newContext({ baseURL });
    const res = await anon.post('/api/login', { data: { username, password } });
    expect(res.ok(), `login as ${username} should succeed`).toBeTruthy();
    const { token } = await res.json();
    await anon.dispose();

    const ctx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    await use(ctx);
    await ctx.dispose(); // teardown
  },

  // ---- Setup + teardown fixture: test data created via the API -------------
  createdTodo: async ({ authedRequest, runId }, use) => {
    const res = await authedRequest.post('/api/todos', { data: { title: `Fixture todo ${runId}` } });
    const todo: Todo = await res.json();
    await use(todo);
    // Teardown: clean up even if the test failed. 404 is fine if the test already deleted it.
    await authedRequest.delete(`/api/todos/${todo.id}`);
  },

  // ---- Automatic fixture: runs for EVERY test without being requested -------
  // Collects browser console errors and fails the test if there are any.
  // Note: it only uses `page` lazily via the listener, but requesting `page`
  // here means every test using this `test` gets a page.
  failOnConsoleErrors: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });
      page.on('pageerror', (err) => errors.push(err.message));

      await use();

      // Tests can opt out with an annotation: test.info().annotations.push({ type: 'allow-console-errors' })
      const optedOut = testInfo.annotations.some((a) => a.type === 'allow-console-errors');
      if (!optedOut) expect(errors, 'browser console errors').toEqual([]);
    },
    { auto: true },
  ],

  // ---- Worker-scoped fixture: created ONCE per worker process --------------
  runId: [
    async ({}, use, workerInfo) => {
      // Expensive things go here: a DB connection, a seeded account, a server...
      const id = `w${workerInfo.workerIndex}-${Date.now()}`;
      await use(id);
    },
    { scope: 'worker' },
  ],
});

export { expect };
