import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  03 - HOOKS, GROUPING (describe) & test.step
 * ============================================================================
 * Hooks:
 *   test.beforeAll  - once per WORKER before the tests in this scope.
 *                     Can only use worker-scoped fixtures (browser, playwright),
 *                     NOT test-scoped ones like page/context/request.
 *   test.beforeEach - before every test. Can use test fixtures (page, context...).
 *   test.afterEach  - after every test, even when it failed. Good for cleanup/logging.
 *   test.afterAll   - once per worker after all tests in this scope.
 *
 * GOTCHA (common interview question): with fullyParallel or several workers,
 * beforeAll runs once PER WORKER, not once for the whole suite. For truly
 * global one-time setup use a setup project (see auth.setup.ts) or `globalSetup`.
 *
 * Hooks vs fixtures: hooks are fine for setup used by one file. For setup reused
 * across files, a fixture is better: it is reusable, lazy and composable.
 * ============================================================================
 */

const log: string[] = [];

test.beforeAll(async () => {
  log.push('beforeAll');
});

test.afterAll(async () => {
  log.push('afterAll');
  // Printed to the terminal once per worker.
  console.log('Hook order seen by this worker:', log.join(' -> '));
});

test.describe('Todo list', () => {
  // beforeEach inside a describe applies only to the tests in that describe.
  test.beforeEach(async ({ page }) => {
    log.push('beforeEach');
    await page.goto('/todos.html');
  });

  test.afterEach(async ({ page }, testInfo) => {
    log.push('afterEach');
    // testInfo tells you how the test went: status, duration, retry, title...
    if (testInfo.status !== testInfo.expectedStatus) {
      // e.g. attach extra debugging info only for failures
      await testInfo.attach('url-at-failure', { body: page.url(), contentType: 'text/plain' });
    }
  });

  test('starts empty', async ({ page }) => {
    await expect(page.getByTestId('todo-item')).toHaveCount(0);
    await expect(page.getByTestId('todo-count')).toHaveText('0 items left');
  });

  test('adds and completes a todo, reported as steps', async ({ page }) => {
    // test.step groups actions into named steps in the HTML report and trace.
    // Interviewers like this for readability of long end-to-end tests.
    await test.step('add two todos', async () => {
      const input = page.getByPlaceholder('What needs to be done?');
      await input.fill('Learn fixtures');
      await input.press('Enter');
      await input.fill('Learn hooks');
      await input.press('Enter');
      await expect(page.getByTestId('todo-item')).toHaveCount(2);
    });

    await test.step('complete the first one', async () => {
      await page.getByLabel('Toggle Learn fixtures').check();
      await expect(page.getByTestId('todo-count')).toHaveText('1 item left');
    });

    // Steps can return values, and can be nested.
    const remaining = await test.step('read remaining items', async () => {
      return page.getByTestId('todo-item').filter({ hasNot: page.locator('.completed') }).count();
    });
    expect(remaining).toBeGreaterThan(0);
  });

  // Nested describe: inherits the outer beforeEach, then runs its own.
  test.describe('with completed items', () => {
    test.beforeEach(async ({ page }) => {
      const input = page.getByPlaceholder('What needs to be done?');
      for (const t of ['A', 'B', 'C']) {
        await input.fill(t);
        await input.press('Enter');
      }
      await page.getByLabel('Toggle B').check();
    });

    test('"Completed" filter shows only completed items', async ({ page }) => {
      await page.getByRole('link', { name: 'Completed' }).click();
      await expect(page.getByTestId('todo-item')).toHaveText([/B/]);
    });

    test('"Clear completed" removes them', async ({ page }) => {
      await page.getByRole('button', { name: 'Clear completed' }).click();
      await expect(page.getByTestId('todo-item')).toHaveCount(2);
    });
  });
});
