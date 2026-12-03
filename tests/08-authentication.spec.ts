import { test, expect } from '../fixtures';
import { USER_STATE, ADMIN_STATE } from '../fixtures/auth-paths';

/**
 * ============================================================================
 *  08 - AUTHENTICATION & storageState
 * ============================================================================
 * How the "login once, reuse everywhere" pattern works in this repo:
 *
 *   tests/auth.setup.ts  ->  logs in, saves playwright/.auth/user.json
 *        (setup project)      (cookies + localStorage of the origin)
 *               |
 *               v  dependencies: ['setup'] in playwright.config.ts
 *   any spec: test.use({ storageState: USER_STATE })  ->  starts logged in
 *
 * You can also set `storageState` for a whole project in the config, e.g.
 *   { name: 'chromium-logged-in', use: { storageState: USER_STATE }, dependencies: ['setup'] }
 * and then reset it in the few tests that must start logged OUT:
 *   test.use({ storageState: { cookies: [], origins: [] } })
 * ============================================================================
 */

test.describe('Logged in as standard user', () => {
  test.use({ storageState: USER_STATE });

  test('goes straight to the dashboard, no login form', async ({ page }) => {
    await page.goto('/dashboard.html');
    await expect(page.getByRole('heading', { name: 'Welcome, Standard User!' })).toBeVisible();
  });

  test('localStorage was restored too', async ({ page }) => {
    await page.goto('/');
    const user = await page.evaluate(() => JSON.parse(localStorage.getItem('user') || 'null'));
    expect(user).toMatchObject({ username: 'standard_user' });
  });

  test('page.request shares the browser cookies (UI + API in one test)', async ({ page }) => {
    // page.request uses the same cookie jar as the page, so it is logged in too.
    const me = await page.request.get('/api/me');
    await expect(me).toBeOK();
    expect((await me.json()).username).toBe('standard_user');
  });
});

test.describe('Logged in as admin', () => {
  test.use({ storageState: ADMIN_STATE });

  test('sees the admin panel', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.roleBadge).toHaveText('admin');
    await expect(dashboardPage.adminPanel).toBeVisible();
  });
});

test.describe('Logged out', () => {
  test('dashboard redirects anonymous users to login', async ({ page }) => {
    test.info().annotations.push({ type: 'allow-console-errors' }); // the 401 from /api/me
    await page.goto('/dashboard.html');
    await expect(page).toHaveURL(/login\.html/);
  });

  test('two roles in ONE test with two contexts', async ({ browser }) => {
    const userContext = await browser.newContext({ storageState: USER_STATE });
    const adminContext = await browser.newContext({ storageState: ADMIN_STATE });
    const userPage = await userContext.newPage();
    const adminPage = await adminContext.newPage();

    await userPage.goto('/dashboard.html');
    await adminPage.goto('/dashboard.html');
    await expect(userPage.getByRole('heading', { name: 'Admin panel' })).toBeHidden();
    await expect(adminPage.getByRole('heading', { name: 'Admin panel' })).toBeVisible();

    await userContext.close();
    await adminContext.close();
  });

  test('log in programmatically by adding a cookie', async ({ page, context, request, baseURL }) => {
    // Get a session token via the API, then hand it to the browser.
    const { token } = await (
      await request.post('/api/login', { data: { username: 'standard_user', password: 'secret_sauce' } })
    ).json();
    await context.addCookies([{ name: 'session', value: token, url: baseURL! }]);

    await page.goto('/dashboard.html');
    await expect(page.getByRole('heading', { name: /Welcome/ })).toBeVisible();
  });
});
