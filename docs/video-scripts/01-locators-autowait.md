# Locators & Auto-waiting: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/01-locators-autowait.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Locators & Auto-waiting** | Most flaky UI tests come from two things: bad selectors and bad waits. Playwright fixes both with locators and auto-waiting. |
| 0:10 | Show getByRole and getByLabel | A locator is a recipe for finding an element. It is lazy, so nothing happens until you act on it, and it is re-evaluated every time, so it never goes stale. Prefer user-facing locators: getByRole, getByLabel, getByPlaceholder, getByText, and getByTestId as a stable contract with developers. |
| 0:27 | Show the filter examples on the shop page | To pick one item from a list, chain and filter. filter hasText keeps cards with that text. filter has keeps cards that contain another locator, like the Sold out button. first, last and nth exist, but order can change, so use them sparingly. |
| 0:44 | Run the strict mode test | If a locator matches three buttons and you click it, Playwright refuses with a strict mode violation. That is a feature: it stops you clicking the wrong thing. |
| 1:01 | Run the slow message test | Here the message appears after one and a half seconds. We do not sleep. The assertion simply retries until the element is visible. Before every click Playwright also checks that the element is visible, stable, enabled and not covered. |
| 1:15 | Text overlay: **Interview tip** | Prefer role-based locators, never use waitForTimeout, and explain that auto-waiting checks actionability before each action. |
| 1:25 | Closing card | Lazy locators plus auto-waiting equals stable tests. Try it yourself: `npx playwright test tests/01-locators-autowait.spec.ts --project=chromium`. |

## Interview soundbite

> Prefer role-based locators, never use waitForTimeout, and explain that auto-waiting checks actionability before each action.
