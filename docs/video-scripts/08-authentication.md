# Authentication & storageState: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/auth.setup.ts and tests/08-authentication.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Authentication & storageState** | Logging in through the UI in every test is slow. Playwright lets you log in once and reuse the session everywhere. |
| 0:10 | Open auth.setup.ts | The setup project logs in once through the UI and saves cookies and localStorage to a JSON file with storageState. The admin is logged in through the API, which is even faster. |
| 0:27 | Show dependencies in the config | The browser projects depend on setup, so it always runs first. |
| 0:44 | Show test.use storageState | Any test that uses that file starts already logged in. No login form. |
| 1:01 | Show the two roles in one test | Need a normal user and an admin at the same time? Create two contexts with two different storage states. |
| 1:15 | Text overlay: **Interview tip** | storageState holds cookies and localStorage. Generate it in a setup project with dependencies, and keep the files out of git. |
| 1:25 | Closing card | Log in once, reuse everywhere. Try it yourself: `npx playwright test tests/08-authentication.spec.ts --project=chromium`. |

## Interview soundbite

> storageState holds cookies and localStorage. Generate it in a setup project with dependencies, and keep the files out of git.
