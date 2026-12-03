# Hooks, describe and test.step: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/03-hooks-and-grouping.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Hooks, describe and test.step** | Hooks look simple, but there is one question that catches almost everyone: how many times does beforeAll run? |
| 0:10 | Show the four hooks | beforeEach and afterEach run around every test and can use the page. beforeAll and afterAll run once, but once per worker process, not once per suite. |
| 0:27 | Show afterEach with testInfo | testInfo tells you the status of the test, so in afterEach you can attach extra debugging information only when it failed. |
| 0:44 | Run the test.step test and open the report | test.step gives long tests named steps. In the HTML report and the trace you see 'add two todos' and 'complete the first one' instead of a long list of clicks. |
| 1:01 | Show the nested describe | A nested describe inherits the outer beforeEach and then runs its own. |
| 1:15 | Text overlay: **Interview tip** | beforeAll runs once per worker. For truly global setup use a setup project or globalSetup. For reusable setup prefer fixtures. |
| 1:25 | Closing card | Hooks for local setup, steps for readability, fixtures for reuse. Try it yourself: `npx playwright test tests/03-hooks-and-grouping.spec.ts --project=chromium`. |

## Interview soundbite

> beforeAll runs once per worker. For truly global setup use a setup project or globalSetup. For reusable setup prefer fixtures.
