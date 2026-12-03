import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  09 - PARALLELISM, WORKERS, SHARDING, RETRIES, TIMEOUTS
 * ============================================================================
 * WORKERS: Playwright runs test FILES in parallel in separate worker processes
 *   (OS processes, each with its own browser). Configure with `workers` in the
 *   config or `--workers=4` on the CLI. `--workers=1` = run serially.
 *
 * fullyParallel: true  -> tests INSIDE a file are also spread across workers.
 * test.describe.configure({ mode }) -> per file/describe override:
 *   'parallel' - run these tests in parallel even if fullyParallel is false
 *   'serial'   - run in order in one worker; if one fails, the rest are skipped
 *   'default'  - in order, but a failure does not skip the rest
 *
 * SHARDING (split the suite across MACHINES, e.g. CI jobs):
 *   npx playwright test --shard=1/4   (machine 1)
 *   npx playwright test --shard=2/4   (machine 2) ...
 *   then: npx playwright merge-reports --reporter html ./all-blob-reports
 *   See .github/workflows/playwright.yml for a working example.
 *
 * RETRIES: `retries: 2` in the config or `--retries=2`.
 *   A test that fails then passes on retry is reported as "flaky".
 *   After a failure the worker is thrown away and a new one is started, so a
 *   retry always starts from a clean state.
 *
 * Each worker has:
 *   testInfo.workerIndex   - unique id of the worker process (0, 1, 2...)
 *   testInfo.parallelIndex - 0..workers-1, reused when a worker restarts.
 *                           Perfect for picking a per-worker test account.
 * ============================================================================
 */

test.describe('parallel mode', () => {
  test.describe.configure({ mode: 'parallel' });

  for (let i = 1; i <= 4; i++) {
    test(`independent test #${i}`, async ({ page }, testInfo) => {
      await page.goto('/');
      // See which worker picked up which test in the report annotations.
      testInfo.annotations.push({ type: 'worker', description: `parallelIndex=${testInfo.parallelIndex}` });
      await expect(page).toHaveTitle('Demo Store');
    });
  }
});

test.describe('serial mode (tests depend on each other - use sparingly)', () => {
  test.describe.configure({ mode: 'serial' });

  let sharedValue = 0;
  test('step 1 sets state', async () => {
    sharedValue = 42;
  });
  test('step 2 relies on step 1', async () => {
    expect(sharedValue).toBe(42);
  });
});

test.describe('retries', () => {
  // Retries can be configured per describe block too.
  test.describe.configure({ retries: 2 });

  test('a flaky test: fails on the first attempt, passes on retry', async ({}, testInfo) => {
    // testInfo.retry is 0 on the first run, 1 on the first retry, ...
    // We fail deliberately on attempt 0 to show how a flaky test is reported.
    // Run `npx playwright test 09 --project=chromium` and look for "flaky" in the summary.
    expect(testInfo.retry, 'fails on purpose on the first attempt').toBeGreaterThan(0);
  });

  test('clean up differently on a retry', async ({ page }, testInfo) => {
    if (testInfo.retry > 0) {
      // e.g. clear caches, reset test data, log extra info...
      console.log(`Retry #${testInfo.retry} for "${testInfo.title}"`);
    }
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('timeouts', () => {
  test('give one slow test more time', async ({ page }) => {
    test.slow(); // triples the timeout for this test
    // or: test.setTimeout(60_000);
    await page.goto('/shop.html?delay=1500');
    await expect(page.getByTestId('product-card')).toHaveCount(4);
  });
});
