# Playwright Interview Prep

Runnable, heavily commented **Playwright Test + TypeScript** examples for every feature that comes up in test automation interviews. Each spec file teaches one topic: read the comment block at the top, run it, change it, break it.

All tests run against a tiny local demo app (`demo-app/`) that Playwright starts automatically, so everything works offline and never flakes because of a third-party site.

---

## Quick start

```bash
git clone https://github.com/YuneshSh/playwright-interview-prep.git
cd playwright-interview-prep
npm install
npx playwright install          # downloads Chromium, Firefox and WebKit

npm test                        # run everything, all browsers
npm run test:chromium           # only Chromium (fastest while learning)
npx playwright test tests/04-fixtures.spec.ts --project=chromium   # one file
npm run test:ui                 # UI mode: the best way to explore and debug
npm run report                  # open the last HTML report
npm run app                     # start the demo app yourself: http://localhost:3000
```

> **Note on visual tests:** screenshot baselines are OS specific. The first time you run `13-visual-comparison` on Windows or macOS, Playwright writes your own baselines and those tests fail once. Run them again and they pass.

> **Note on `09-parallelism-retries`:** one test fails on purpose on its first attempt so you can see how a **flaky** test is reported.

---

## Project structure

```
├── playwright.config.ts        # projects, retries, reporters, webServer, trace... (read this first!)
├── demo-app/                   # app under test (plain Node, no dependencies)
├── pages/                      # Page Object Model classes
├── fixtures/index.ts           # custom fixtures: test/worker scope, auto, options
├── data/                       # JSON + CSV for data-driven tests
├── tests/
│   ├── auth.setup.ts           # logs in once, saves storageState
│   ├── 01-locators-autowait.spec.ts
│   ├── 02-assertions.spec.ts
│   ├── 03-hooks-and-grouping.spec.ts
│   ├── 04-fixtures.spec.ts
│   ├── 05-page-object-model.spec.ts
│   ├── 06-api-testing.api.spec.ts
│   ├── 07-network-mocking.spec.ts
│   ├── 08-authentication.spec.ts
│   ├── 09-parallelism-retries.spec.ts
│   ├── 10-tags-annotations.spec.ts
│   ├── 11-data-driven.spec.ts
│   ├── 12-debugging-artifacts.spec.ts
│   ├── 13-visual-comparison.visual.spec.ts
│   ├── 14-tabs-frames-dialogs-files.spec.ts
│   └── 15-emulation-clock.spec.ts
├── .github/workflows/playwright.yml   # CI with sharding + merged report
└── docs/video-scripts/        # narration script for an explainer video per feature
```

## Feature map

| # | Feature | Where | Video script |
|---|---------|-------|--------------|
| 00 | Config, projects, webServer, reporters | [`playwright.config.ts`](playwright.config.ts) | [00](docs/video-scripts/00-config-and-projects.md) |
| 01 | Locators & auto-waiting | [`01-locators-autowait`](tests/01-locators-autowait.spec.ts) | [01](docs/video-scripts/01-locators-autowait.md) |
| 02 | Assertions (web-first, soft, poll, toPass, custom) | [`02-assertions`](tests/02-assertions.spec.ts) | [02](docs/video-scripts/02-assertions.md) |
| 03 | Hooks, describe, test.step | [`03-hooks-and-grouping`](tests/03-hooks-and-grouping.spec.ts) | [03](docs/video-scripts/03-hooks.md) |
| 04 | Fixtures (built-in, custom, worker, auto, option) | [`04-fixtures`](tests/04-fixtures.spec.ts), [`fixtures/index.ts`](fixtures/index.ts) | [04](docs/video-scripts/04-fixtures.md) |
| 05 | Page Object Model | [`05-page-object-model`](tests/05-page-object-model.spec.ts), [`pages/`](pages) | [05](docs/video-scripts/05-page-object-model.md) |
| 06 | API testing | [`06-api-testing`](tests/06-api-testing.api.spec.ts) | [06](docs/video-scripts/06-api-testing.md) |
| 07 | Network mocking & interception | [`07-network-mocking`](tests/07-network-mocking.spec.ts) | [07](docs/video-scripts/07-network-mocking.md) |
| 08 | Authentication & storageState | [`08-authentication`](tests/08-authentication.spec.ts), [`auth.setup.ts`](tests/auth.setup.ts) | [08](docs/video-scripts/08-authentication.md) |
| 09 | Parallelism, sharding, retries, timeouts | [`09-parallelism-retries`](tests/09-parallelism-retries.spec.ts) | [09](docs/video-scripts/09-parallelism-retries.md) |
| 10 | Tags & annotations | [`10-tags-annotations`](tests/10-tags-annotations.spec.ts) | [10](docs/video-scripts/10-tags-annotations.md) |
| 11 | Data-driven tests | [`11-data-driven`](tests/11-data-driven.spec.ts) | [11](docs/video-scripts/11-data-driven.md) |
| 12 | Trace viewer, screenshots, video, debugging | [`12-debugging-artifacts`](tests/12-debugging-artifacts.spec.ts) | [12](docs/video-scripts/12-debugging.md) |
| 13 | Visual & ARIA snapshot testing | [`13-visual-comparison`](tests/13-visual-comparison.visual.spec.ts) | [13](docs/video-scripts/13-visual-testing.md) |
| 14 | Tabs, iframes, dialogs, downloads, uploads | [`14-tabs-frames-dialogs-files`](tests/14-tabs-frames-dialogs-files.spec.ts) | [14](docs/video-scripts/14-tabs-frames-dialogs-files.md) |
| 15 | Emulation (devices, geo, locale) & Clock | [`15-emulation-clock`](tests/15-emulation-clock.spec.ts) | [15](docs/video-scripts/15-emulation-clock.md) |
| 16 | CI with GitHub Actions | [`playwright.yml`](.github/workflows/playwright.yml) | [16](docs/video-scripts/16-ci-github-actions.md) |

---

## Interview questions & answers

### General

**What is Playwright and why choose it over Selenium or Cypress?**
An open-source end-to-end testing framework from Microsoft. It drives Chromium, Firefox and WebKit through one API, talking to browsers over a direct protocol (CDP / custom protocols) instead of WebDriver HTTP calls, which makes it fast. Compared with Selenium: built-in auto-waiting, web-first assertions, test runner, parallelism, tracing, network mocking and API testing out of the box. Compared with Cypress: real multi-tab, multi-origin and iframe support, runs out of process (not inside the browser), supports Safari engine (WebKit), free parallelism and sharding, multiple languages (TS/JS, Python, Java, .NET).

**What is the difference between Browser, BrowserContext and Page?**
`Browser` is one launched browser process. A `BrowserContext` is an isolated, incognito-like session inside it with its own cookies, storage and permissions. A `Page` is one tab inside a context. Playwright creates a new context per test, which gives full isolation at almost no cost.

**Playwright library vs Playwright Test?**
`playwright` is the automation library (launch browsers, click things). `@playwright/test` is the test runner built on top: fixtures, assertions, parallel workers, retries, reporters, config, projects.

### Config & projects (`playwright.config.ts`)

**What is a project?** A named set of options (browser, device, baseURL, storageState, retries, grep...). The same tests run once per project. Used for cross-browser, mobile, environments, user roles, and setup projects.

**How do you run the app before tests?** The `webServer` option starts a command, waits for a URL to respond, and stops it after the run. `reuseExistingServer` reuses a running server locally.

**What is the order of precedence for options?** CLI flags > `test.use()` in a file/describe > project `use` > top-level `use`.

**Where do you set timeouts?** `timeout` (per test, default 30s), `expect.timeout` (assertions, 5s), `use.actionTimeout`, `use.navigationTimeout`, `globalTimeout` (whole run). Per test: `test.setTimeout()` or `test.slow()`.

### Locators & auto-waiting (01)

**Which locator strategy do you prefer and why?** User-facing ones: `getByRole` first, then `getByLabel`, `getByPlaceholder`, `getByText`, and `getByTestId` as a stable contract with developers. CSS/XPath are a last resort because they depend on DOM structure.

**What is auto-waiting?** Before an action, Playwright waits until the element is attached, visible, stable, enabled and able to receive events. This removes the need for explicit waits and sleeps.

**What is strict mode?** An action on a locator that matches several elements throws a "strict mode violation". You make the locator more specific with `filter()`, chaining, `first()` or `nth()`.

**Why are locators better than ElementHandles?** Locators are lazy and re-resolved every time, so they never go stale. ElementHandles point to one DOM node that can be detached after a re-render.

**How do you handle dynamic lists?** `locator.filter({ hasText })`, `filter({ has: otherLocator })`, `hasNot`, `hasNotText`, and combinators `and()` / `or()`.

### Assertions (02)

**Web-first vs generic assertions?** Web-first assertions (`await expect(locator).toHaveText()`) retry until they pass or time out. Generic ones (`expect(value).toBe()`) check once. Reading text with `textContent()` and then using `toBe()` is a classic cause of flaky tests.

**What is a soft assertion?** `expect.soft()` records the failure but lets the test continue, so you see all failures in one run. The test is still marked failed.

**How do you wait for something that is not on the page?** `expect.poll(() => apiCall()).toBe(...)` retries a function; `expect(async () => {...}).toPass()` retries a whole block.

**Can you create your own assertion?** Yes, with `expect.extend({ myMatcher() {...} })`.

### Hooks (03)

**Which hooks exist?** `beforeAll`, `beforeEach`, `afterEach`, `afterAll`, scoped to the file or a `describe`.

**Does `beforeAll` run once for the whole suite?** No. It runs once per **worker** process. For one-time global setup use a setup project (dependencies) or `globalSetup`.

**Hooks or fixtures?** Fixtures for anything reused across files: they are on-demand, composable, typed, and teardown is next to setup. Hooks are fine for setup local to one file.

**What is `test.step`?** It groups actions into named steps that show up in the report and trace, making long tests readable.

### Fixtures (04)

**What is a fixture?** A named, reusable setup/teardown unit that a test requests in its argument list (`async ({ page, todoPage }) => ...`). Playwright builds only the fixtures the test uses, in dependency order, and tears them down in reverse.

**Name the built-in fixtures.** `page`, `context`, `browser`, `browserName`, `request`, `playwright` (plus options like `baseURL`, `storageState`, `viewport`).

**Test scope vs worker scope?** Test-scoped fixtures are created for each test (like `page`). Worker-scoped ones are created once per worker and shared (like `browser`): use them for expensive setup like a DB connection or a test account per worker.

**What is an auto fixture?** `{ auto: true }` runs it for every test even if not requested. Example in this repo: fail any test that logs a browser console error.

**What is an option fixture?** `{ option: true }` makes a value configurable from the config (per project) or `test.use()`. Example: `username`, which `authedRequest` depends on.

**How do you write setup and teardown in a fixture?** Code before `await use(value)` is setup, code after it is teardown and runs even if the test failed.

### Page Object Model (05)

**What is POM and why use it?** A class per page/component that holds locators and intent-level methods. It centralises selectors (one place to update), makes tests readable and removes duplication.

**Should page objects contain assertions?** Mostly keep assertions in tests so each test states what it verifies. Small reusable checks (`expectError`) in the page object are acceptable.

**How do you combine POM and fixtures?** Create page objects in fixtures so tests just request `loginPage`. See `fixtures/index.ts`.

### API testing (06)

**How do you test APIs in Playwright?** With `APIRequestContext`: the `request` fixture, `request.newContext({ baseURL, extraHTTPHeaders })` or `page.request`. You can `get/post/put/patch/delete`, then assert status, headers and JSON. `await expect(response).toBeOK()` checks for 2xx.

**Why mix API and UI tests?** Use the API to create/clean up data quickly and log in, then test only the UI behaviour that matters. Tests are faster and more stable.

**`request` vs `page.request`?** `page.request` shares cookies with the browser context, so it is authenticated when the page is.

**What is serial mode and when is it OK?** `test.describe.serial` runs tests in order in one worker and skips the rest after a failure. Acceptable for a CRUD flow; avoid it in general because tests should be independent.

### Network mocking (07)

**How do you mock an API response?** `page.route('**/api/products', route => route.fulfill({ json: [...] }))`.

**What can a route handler do?** `fulfill` (fake response), `continue` (modify request and send it), `fetch` (get the real response then modify it), `abort` (simulate network failure).

**How do you wait for a network call?** Start `page.waitForResponse(predicate)` before the action, then await it. Also `page.on('request'|'response')` to observe traffic.

**What is HAR replay?** `page.routeFromHAR()` records traffic into a HAR file and later serves responses from it, so tests run without the backend.

**page.route vs context.route?** `context.route` applies to every page in the context, including popups.

### Authentication (08)

**How do you avoid logging in in every test?** Log in once in a setup project, save `context.storageState({ path })`, and load it with `use: { storageState }`. Browser projects declare `dependencies: ['setup']`.

**What does storageState contain?** Cookies and localStorage per origin (and optionally IndexedDB). Not sessionStorage.

**How do you test with two users at once?** Create two contexts with different `storageState` files in one test.

**How do you make one test logged out when the project is logged in?** `test.use({ storageState: { cookies: [], origins: [] } })`.

### Parallelism, sharding, retries (09)

**How does Playwright run tests in parallel?** Several worker processes (`workers`). By default files run in parallel; `fullyParallel: true` also splits tests inside a file. Each worker has its own browser.

**Workers vs shards?** Workers parallelise on one machine's CPU cores. Shards (`--shard=1/4`) split the suite across machines, then `merge-reports` combines the blob reports.

**What is a flaky test and how do you deal with it?** A test that passes and fails without code changes. Retries (`retries: 2`) surface it as "flaky" in the report. Fix the cause: use web-first assertions, avoid `waitForTimeout`, isolate data, mock unstable dependencies, and inspect the trace from the retry.

**How do you avoid data clashes in parallel tests?** Unique test data per test (`testInfo.workerIndex`/`parallelIndex`, timestamps), API setup/teardown per test, and never share state between tests.

### Tags & annotations (10)

**How do you run only smoke tests?** Tag with `{ tag: '@smoke' }` and run `--grep @smoke` (or `grep` in a project). `--grep-invert` excludes.

**`skip` vs `fixme` vs `fail`?** `skip`: do not run (optionally by condition, e.g. browser). `fixme`: known broken, do not run. `fail`: run it, it is expected to fail; the build fails if it unexpectedly passes.

**How do you stop `test.only` reaching CI?** `forbidOnly: !!process.env.CI`.

### Data-driven (11)

**How do you parameterise tests?** Loop over data (array, JSON, CSV) and call `test()` inside the loop with a unique title. For running the same suite with different configuration use projects with option fixtures.

**How do you handle environments?** Environment variables (`BASE_URL`, `.env` via `dotenv`) read in the config, or one project per environment.

### Debugging & reporting (12)

**What is the Trace Viewer?** A recording of a test with DOM snapshots before/after every action, network, console, source and errors. Enable with `trace: 'on-first-retry'` and open with `npx playwright show-trace trace.zip`.

**How do you debug a failing test locally?** `--ui` (UI mode with time travel), `--debug` (Inspector), `--headed`, `page.pause()`, and the trace.

**Which reporters exist?** `list`, `line`, `dot`, `html`, `json`, `junit`, `blob`, `github`, plus custom reporters (implement the `Reporter` interface) and third-party ones like Allure.

**How do you add evidence to the report?** `testInfo.attach()` with a file or buffer, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`.

**What is codegen?** `npx playwright codegen <url>` records your actions and writes test code with recommended locators.

### Visual testing (13)

**How does visual comparison work?** `await expect(page).toHaveScreenshot()` compares with a stored baseline; on mismatch the report shows expected, actual and diff. Update with `--update-snapshots`.

**How do you make it stable?** Mask dynamic areas, disable animations, set `maxDiffPixels`/`threshold`, and generate and compare baselines on the same OS and browser (usually Linux in Docker).

**What is an ARIA snapshot?** `toMatchAriaSnapshot` compares the accessibility tree as YAML: catches structural changes without pixel brittleness.

### Tabs, frames, dialogs, files (14)

**How do you handle a new tab?** `const p = context.waitForEvent('page')` (or `page.waitForEvent('popup')`), click, then `await p`.

**How do you work inside an iframe?** `page.frameLocator('iframe[title=...]')` or `locator.contentFrame()`, then use normal locators.

**How are alerts handled?** Dialogs are auto-dismissed by default. Register `page.on('dialog', d => d.accept())` before triggering to accept or read `d.message()`.

**Downloads and uploads?** `page.waitForEvent('download')` then `download.saveAs()`. `locator.setInputFiles(path | buffers)` or the `filechooser` event for uploads.

### Emulation & clock (15)

**How do you test mobile?** Use `devices['Pixel 7']` / `devices['iPhone 15']` in a project or `test.use()`: viewport, user agent, touch, device scale factor. It is emulation, not a real device.

**What else can you emulate?** Geolocation + permissions, locale, timezone, color scheme, offline mode, viewport.

**How do you test time-dependent features?** `page.clock`: `setFixedTime`, `install` + `runFor`/`fastForward` instead of waiting real time.

### CI (16)

**How do you run Playwright in CI?** `npm ci`, `npx playwright install --with-deps`, `npx playwright test`, upload the HTML report and traces as artifacts. Use sharding for speed and `merge-reports` for one report. With `CI=true` the config enables retries and `forbidOnly`. The official Docker image (`mcr.microsoft.com/playwright`) gives a consistent environment.

---

## Practice ideas

1. Add a `CartPage` page object and a fixture for it.
2. Mock `/api/products` to return 100 products and assert the count.
3. Add a `staging` project that overrides `baseURL` and `username`.
4. Write a custom reporter that prints the slowest 3 tests.
5. Break a locator on purpose and debug it with `--ui` and the trace viewer.

## Useful links

- Docs: https://playwright.dev/docs/intro
- Best practices: https://playwright.dev/docs/best-practices
- API reference: https://playwright.dev/docs/api/class-playwright
