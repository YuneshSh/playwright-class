import { test as setup, expect } from '@playwright/test';
import { USER_STATE, ADMIN_STATE } from '../fixtures/auth-paths';

/**
 * ============================================================================
 *  AUTHENTICATION SETUP PROJECT  (runs before the browser projects)
 * ============================================================================
 * Logging in through the UI in every test is slow. Instead we:
 *   1. Log in ONCE per role here.
 *   2. Save cookies + localStorage to a JSON file with `storageState()`.
 *   3. Load that file in tests with `test.use({ storageState: '...' })`
 *      (or `use.storageState` in the config) so they start already logged in.
 *
 * This file is matched by the `setup` project in playwright.config.ts and the
 * browser projects declare `dependencies: ['setup']`, so it always runs first.
 *
 * The .auth folder is git-ignored: it contains real session tokens.
 */
setup('authenticate as standard user (via the UI)', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Username').fill('standard_user');
  await page.getByLabel('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Log in' }).click();

  // Wait until login has really finished before saving the state.
  await expect(page.getByRole('heading', { name: 'Welcome, Standard User!' })).toBeVisible();

  await page.context().storageState({ path: USER_STATE });
});

setup('authenticate as admin (via the API - even faster)', async ({ request }) => {
  // The `request` fixture shares nothing with a browser, but its cookie jar can
  // be exported in exactly the same storageState format.
  const res = await request.post('/api/login', {
    data: { username: 'admin_user', password: 'admin_pass' },
  });
  expect(res.ok()).toBeTruthy();
  await request.storageState({ path: ADMIN_STATE });
});
