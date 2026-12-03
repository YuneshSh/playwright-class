# Config & Projects: explainer video script

**Length:** about 90 seconds  
**Code:** `playwright.config.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Config & Projects** | Every Playwright project starts with one file: playwright.config.ts. If you can explain this file, you can explain how your whole framework works. |
| 0:10 | Show the top of the config | testDir tells Playwright where the specs are. fullyParallel runs even the tests inside one file in parallel. forbidOnly fails the build on CI if someone forgot a test.only. retries is two on CI and zero locally, so you see failures straight away while developing. |
| 0:27 | Highlight the use block | The use block holds options shared by every test: baseURL so we can write page.goto with a short path, and the debugging artifacts: trace on first retry, screenshot and video only on failure. |
| 0:44 | Scroll to projects | Projects run the same tests under different settings. We have a setup project that logs in first, an api project with no browser, Chromium, Firefox and WebKit, and a mobile project that only runs tests tagged at-mobile. |
| 1:01 | Show webServer | Finally webServer starts our demo app before the tests and stops it afterwards. reuseExistingServer means locally it will reuse the app if it is already running. |
| 1:15 | Text overlay: **Interview tip** | Options are applied in this order, highest first: command line flags, then test.use in a file, then the project, then the top-level use block. |
| 1:25 | Closing card | Config sets the defaults, projects multiply them, and webServer starts your app. Try it yourself: `npx playwright test --project=chromium`. |

## Interview soundbite

> Options are applied in this order, highest first: command line flags, then test.use in a file, then the project, then the top-level use block.
