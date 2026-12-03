# Trace Viewer & Debugging: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/12-debugging-artifacts.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Trace Viewer & Debugging** | When a test fails on CI at 3 AM, you need to see exactly what happened. That is the Trace Viewer. |
| 0:10 | Run the first test and open trace.zip | With trace on, every action is recorded: DOM snapshots before and after, network calls, console logs and the source line. You can hover over the timeline and inspect the page as it was. |
| 0:33 | Show the screenshot test | Take full-page or element screenshots, and attach anything to the HTML report with testInfo.attach. |
| 0:56 | Open UI mode | Locally, UI mode with dash dash ui gives you watch mode and time travel. dash dash debug opens the Inspector, and page.pause stops right where you need it. Codegen records your clicks into code. |
| 1:15 | Text overlay: **Interview tip** | Use trace on-first-retry on CI. Debug locally with UI mode, the Inspector and page.pause. |
| 1:25 | Closing card | Do not guess why a test failed. Open the trace. Try it yourself: `npx playwright test tests/12-debugging-artifacts.spec.ts --project=chromium`. |

## Interview soundbite

> Use trace on-first-retry on CI. Debug locally with UI mode, the Inspector and page.pause.
