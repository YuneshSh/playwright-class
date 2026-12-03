import { test, expect, devices } from '@playwright/test';

/**
 * ============================================================================
 *  15 - EMULATION (devices, viewport, geolocation, locale...) & CLOCK
 * ============================================================================
 * Everything below is a BrowserContext option, so you can set it:
 *   - for a project in the config   ({ ...devices['iPhone 15'] })
 *   - for a file/describe           (test.use({...}))
 *   - for a single context          (browser.newContext({...}))
 *
 * Note: emulating a device changes viewport, userAgent, deviceScaleFactor,
 * isMobile and hasTouch. It is NOT a real phone; use a cloud device farm for that.
 * ============================================================================
 */

test.describe('mobile device', { tag: '@mobile' }, () => {
  // Also runs in the `mobile-chrome` project (grep: /@mobile/ in the config).
  // `defaultBrowserType` cannot be changed inside a file, so we leave it out.
  const { defaultBrowserType: _ignored, ...pixel7 } = devices['Pixel 7'];
  test.use(pixel7);

  test('has a phone sized viewport and touch', async ({ page, isMobile, browserName }) => {
    // Pixel 7 is an Android (Chromium) device. Firefox does not support isMobile,
    // and WebKit's touch emulation on Linux is unreliable, so we only run it on Chromium.
    // For Safari on iPhone use devices['iPhone 15'] in a WebKit project instead.
    test.skip(browserName !== 'chromium', 'Android device emulation is Chromium only here');
    await page.goto('/shop.html');
    const size = page.viewportSize()!;
    expect(size.width).toBeLessThan(500);
    expect(isMobile).toBe(true);
    // tap() needs hasTouch: true
    await page.getByTestId('product-card').first().getByRole('button').tap();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });
});

test.describe('locale, timezone, color scheme', () => {
  test.use({ locale: 'si-LK', timezoneId: 'Asia/Colombo', colorScheme: 'dark' });

  test('browser reports the emulated settings', async ({ page }) => {
    await page.goto('/');
    const info = await page.evaluate(() => ({
      lang: navigator.language,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      dark: matchMedia('(prefers-color-scheme: dark)').matches,
    }));
    expect(info).toEqual({ lang: 'si-LK', tz: 'Asia/Colombo', dark: true });
  });
});

test.describe('geolocation & permissions', () => {
  test.use({ geolocation: { latitude: 6.9271, longitude: 79.8612 }, permissions: ['geolocation'] });

  test('page reads the fake location', async ({ page }) => {
    await page.goto('/');
    const coords = await page.evaluate(
      () =>
        new Promise<{ lat: number; lon: number }>((resolve) =>
          navigator.geolocation.getCurrentPosition((p) =>
            resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
          ),
        ),
    );
    expect(coords).toEqual({ lat: 6.9271, lon: 79.8612 });
  });
});

test('offline mode', async ({ page, context }) => {
  await page.goto('/');
  await context.setOffline(true);
  expect(await page.evaluate(() => navigator.onLine)).toBe(false);
  await context.setOffline(false);
});

test('viewport size for a single test', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  expect(page.viewportSize()).toEqual({ width: 1920, height: 1080 });
});

test.describe('Clock API: control time', () => {
  test('set a fixed time', async ({ page }) => {
    // page.clock lets you freeze/fast-forward Date, setTimeout, setInterval.
    await page.clock.setFixedTime(new Date('2030-01-01T09:00:00Z'));
    await page.goto('/widgets.html');
    await expect(page.getByTestId('clock')).toHaveText('2030-01-01T09:00:00.000Z');
  });

  test('fast-forward timers instead of waiting', async ({ page }) => {
    await page.clock.install({ time: new Date('2030-01-01T09:00:00Z') });
    await page.goto('/widgets.html');
    await page.getByRole('button', { name: 'Load message' }).click();

    // The message appears after a 1.5s setTimeout. Jump ahead instantly:
    await page.clock.runFor(2000);
    await expect(page.getByTestId('slow-message')).toBeVisible();
    await expect(page.getByTestId('clock')).toHaveText(/^2030-01-01T09:00:0[2-3]/);
  });
});
