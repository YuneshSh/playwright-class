# Fixtures: explainer video script

**Length:** about 90 seconds  
**Code:** `fixtures/index.ts and tests/04-fixtures.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Fixtures** | Fixtures are the feature that makes Playwright Test different from every other runner, and they are a favourite interview topic. |
| 0:10 | Show a test using page | When you write async with curly braces page, page is a fixture. Playwright creates a fresh browser context and page for this test and closes it afterwards. That is test isolation. |
| 0:24 | Open fixtures/index.ts, show createdTodo | A custom fixture has three parts. Code before 'use' is setup. 'use' hands the value to the test. Code after 'use' is teardown, and it runs even if the test failed. Here we create a todo through the API and delete it afterwards. |
| 0:38 | Show runId with scope worker | Scope worker means the fixture is created once per worker and shared, which is ideal for expensive things like a database connection. |
| 0:52 | Show failOnConsoleErrors with auto true | An auto fixture runs for every test without being requested. This one fails any test that logs a browser console error. |
| 1:06 | Show username option and test.use | An option fixture is a setting with a default. Override it with test.use or per project, and every fixture that depends on it follows. |
| 1:15 | Text overlay: **Interview tip** | Fixtures are on-demand, composable, typed, and keep setup and teardown together. Test scope is per test, worker scope is per worker process. |
| 1:25 | Closing card | If you reuse setup, make it a fixture. Try it yourself: `npx playwright test tests/04-fixtures.spec.ts --project=chromium`. |

## Interview soundbite

> Fixtures are on-demand, composable, typed, and keep setup and teardown together. Test scope is per test, worker scope is per worker process.
