# Data-driven Tests: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/11-data-driven.spec.ts and data/`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Data-driven Tests** | There is no special data provider in Playwright. You use a plain loop, and that is a strength. |
| 0:10 | Show the inline array loop | Each iteration calls test with a unique title, so each case runs, retries and is reported on its own. |
| 0:27 | Show users.json | The login matrix comes from a JSON file: valid users, a locked user, wrong passwords and empty fields. |
| 0:44 | Show the CSV block | CSV works the same way: parse it into objects, loop, generate tests. |
| 1:01 | Mention projects with options | To run the same suite with different settings, like another user or environment, use projects that override option fixtures. |
| 1:15 | Text overlay: **Interview tip** | Loop over data with unique titles. Use projects and option fixtures to parameterise configuration. |
| 1:25 | Closing card | Data in files, tests from loops. Try it yourself: `npx playwright test tests/11-data-driven.spec.ts --project=chromium`. |

## Interview soundbite

> Loop over data with unique titles. Use projects and option fixtures to parameterise configuration.
