# Assertions: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/02-assertions.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Assertions** | The single most common interview trap: the difference between expect with await and expect without it. |
| 0:10 | Show toHaveText on a locator | Web-first assertions take a locator and you always await them. They keep retrying until the condition is true or five seconds pass. |
| 0:24 | Show the BAD vs GOOD comment | If you read textContent yourself and then call toBe, you check exactly once. If the page was still loading, the test fails randomly. That is a flaky test. |
| 0:38 | Run the soft assertion test | expect.soft records a failure but carries on, so one run shows you every broken field on the page. |
| 0:52 | Show expect.poll and toPass | When the thing you wait for is not on the page, like an API or an email, use expect.poll to retry a function, or toPass to retry a whole block. |
| 1:06 | Show expect.extend | And you can write your own matchers, like toHavePrice, so tests read like business rules. |
| 1:15 | Text overlay: **Interview tip** | Web-first assertions retry, generic ones do not. Soft assertions continue after a failure. |
| 1:25 | Closing card | Await your expects, on locators, and let them retry. Try it yourself: `npx playwright test tests/02-assertions.spec.ts --project=chromium`. |

## Interview soundbite

> Web-first assertions retry, generic ones do not. Soft assertions continue after a failure.
