import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 *  13 - VISUAL COMPARISON (screenshot testing)
 * ============================================================================
 * await expect(page).toHaveScreenshot()    compares against a stored baseline PNG
 *
 * First run: no baseline exists -> Playwright writes one (our config uses
 *   updateSnapshots: 'missing'). Commit the baselines to git.
 * Later runs: compares pixel by pixel. On a difference the test fails and the
 *   HTML report shows Expected / Actual / Diff side by side.
 * Intended change? Update baselines:  npx playwright test --update-snapshots
 *
 * Making visual tests stable:
 *   - mask: [locator]            hide dynamic content (dates, ads, avatars)
 *   - maxDiffPixels / maxDiffPixelRatio / threshold   tolerate tiny differences
 *   - animations: 'disabled'     (set globally in the config)
 *   - run them in ONE OS/browser, usually Linux in Docker/CI, because fonts
 *     render differently per platform. That is why the baseline file name
 *     includes the project name and platform (see snapshotPathTemplate).
 *
 * This file is only run by the chromium project (see testIgnore in the config).
 * ============================================================================
 */

test('login page looks right', async ({ page }) => {
  await page.goto('/login.html');
  await expect(page).toHaveScreenshot('login-page.png');
});

test('one component: a product card', async ({ page }) => {
  await page.goto('/shop.html');
  const card = page.getByTestId('product-card').filter({ hasText: 'Backpack' });
  await expect(card).toHaveScreenshot('backpack-card.png', { maxDiffPixels: 50 });
});

test('mask dynamic content', async ({ page }) => {
  await page.goto('/widgets.html');
  // The clock changes every second, so we paint over it.
  await expect(page).toHaveScreenshot('widgets-page.png', {
    fullPage: true,
    mask: [page.getByTestId('clock')],
    maxDiffPixelRatio: 0.02,
  });
});

test('non-image snapshot: ARIA snapshot of the structure', async ({ page }) => {
  // toMatchAriaSnapshot compares the accessibility tree (roles + names) as YAML.
  // Much less brittle than pixels and great for catching structural regressions.
  await page.goto('/login.html');
  await expect(page.getByRole('form', { name: 'Login form' })).toMatchAriaSnapshot(`
    - form "Login form":
      - heading "Sign in" [level=1]
      - paragraph:
        - text: Username
        - textbox "Username"
      - paragraph:
        - text: Password
        - textbox "Password"
      - button "Log in"
      - alert
  `);
});
