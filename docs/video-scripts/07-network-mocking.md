# Network Mocking: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/07-network-mocking.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Network Mocking** | How do you test the error screen when the backend never fails? You make it fail. That is network mocking. |
| 0:10 | Show route.fulfill | page.route intercepts any request matching a pattern. route.fulfill answers with our own JSON and the real server is never called. |
| 0:27 | Run the empty and 500 tests | With one line we can show the empty state, a server error, or with route.abort a network failure. These states are almost impossible to reproduce with a real backend. |
| 0:44 | Show route.fetch | route.fetch gets the real response so we can tweak just one field, and route.continue changes the request before it goes out. |
| 1:01 | Show waitForResponse | To assert on real traffic, start waitForResponse before the click, then await it, and check the status and the request body. |
| 1:15 | Text overlay: **Interview tip** | fulfill, continue, fetch and abort. And always start waiting for a response before triggering it. |
| 1:25 | Closing card | Mock what you do not control, observe what you do. Try it yourself: `npx playwright test tests/07-network-mocking.spec.ts --project=chromium`. |

## Interview soundbite

> fulfill, continue, fetch and abort. And always start waiting for a response before triggering it.
