import { defineConfig, devices } from '@playwright/test';

/**
 * ============================================================================
 *  playwright.config.ts  -  THE most common interview starting point
 * ============================================================================
 * Everything here can also be overridden:
 *   - per project   (projects[].use / projects[].retries ...)
 *   - per file      (test.use({...}) at the top of a spec)
 *   - per describe  (test.use inside a describe block)
 *   - from the CLI  (--workers=4 --retries=2 --project=chromium --headed ...)
 *
 * Precedence (highest wins): CLI flags > test.use() > project.use > top-level use
 */

const PORT = Number(process.env.PORT || 3000);
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  // Where the spec files live, and which files count as tests.
  testDir: './tests',

  // Run *tests inside a file* in parallel too (by default only files run in parallel).
  fullyParallel: true,

  // Fail the CI build if someone accidentally commits `test.only`.
  forbidOnly: !!process.env.CI,

  // Retry flaky tests on CI only. Locally you want to see failures immediately.
  retries: process.env.CI ? 2 : 0,

  // Number of parallel worker processes. undefined = half of the CPU cores.
  workers: process.env.CI ? 2 : undefined,

  // Max time for ONE test (including hooks and fixtures). Default is 30s.
  timeout: 30_000,

  // Settings for expect(): web-first assertions retry until this timeout.
  expect: {
    timeout: 5_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },

  // Where visual-comparison baselines live. Without {platform}, the same
  // baseline would be shared by Windows/macOS/Linux, which render fonts differently.
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}-{platform}{ext}',

  // 'missing' = create a baseline when none exists instead of failing.
  // Handy for a learning repo, because baselines are OS specific.
  updateSnapshots: 'missing',

  // Pixel baselines must be generated on the same OS/fonts as the machine that
  // compares them. The committed baselines were made on a dev Linux box, so on
  // CI we skip screenshot comparisons. In a real team you would generate them
  // inside the official Playwright Docker image and run CI in that same image.
  ignoreSnapshots: !!process.env.CI,

  // Reporters: what you see after a run. You can use several at once.
  //  list   - one line per test in the terminal
  //  html   - interactive report (npx playwright show-report)
  //  junit  - XML for Jenkins/Azure DevOps
  //  json   - machine readable results
  //  blob   - raw data that `merge-reports` can combine from several CI shards
  //  github - annotations on the PR "Files changed" tab
  reporter: process.env.CI
    ? [['blob'], ['github'], ['list']]
    : [
        ['list'],
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/junit.xml' }],
      ],

  // Shared settings for ALL projects.
  use: {
    baseURL: BASE_URL, // lets you write page.goto('/login.html')

    // Debugging artifacts (see tests/12-debugging-artifacts.spec.ts)
    trace: 'on-first-retry', // full timeline: DOM snapshots, network, console, source
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    // Timeouts for single actions (click, fill...) and navigations. 0 = no limit.
    actionTimeout: 10_000,
    navigationTimeout: 15_000,

    // The attribute used by page.getByTestId(). 'data-testid' is the default.
    testIdAttribute: 'data-testid',
  },

  // Projects = the same tests under different configurations (browser, device,
  // environment, user role...). Run one with: npx playwright test --project=chromium
  projects: [
    // 1) A "setup" project that logs in once and saves the storage state.
    //    Other projects depend on it, so it always runs first.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    // 2) Pure API tests: no browser is launched for the `request` fixture.
    { name: 'api', testMatch: '**/*.api.spec.ts' },

    // 3) Browser projects.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testIgnore: '**/*.api.spec.ts',
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
      testIgnore: ['**/*.api.spec.ts', '**/*.visual.spec.ts'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
      testIgnore: ['**/*.api.spec.ts', '**/*.visual.spec.ts'],
    },

    // 4) Mobile emulation: only run the specs tagged @mobile.
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      dependencies: ['setup'],
      grep: /@mobile/,
    },
  ],

  // Start the app under test before the tests, and stop it afterwards.
  webServer: {
    command: 'node demo-app/server.js',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: !process.env.CI, // locally, reuse `npm run app` if it is already running
    timeout: 30_000,
    env: { PORT: String(PORT) },
  },
});
