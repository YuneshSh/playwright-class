# API Testing: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/06-api-testing.api.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **API Testing** | Playwright is not only for browsers. It is a perfectly good API testing tool, and combining API and UI is a huge speed win. |
| 0:10 | Show the GET test | The request fixture sends HTTP requests with the baseURL from the config. toBeOK checks for a 2xx status. Then we assert headers and the JSON body, including its shape with expect.any. |
| 0:27 | Show the login negative tests loop | Negative tests are just as important: wrong password gives 401, a locked user gives 403. |
| 0:44 | Show the serial CRUD block | This block creates, reads, updates and deletes a todo with an authenticated client created by request.newContext with an Authorization header. It is serial because each step needs the previous one. |
| 1:01 | Mention page.request | Finally, page.request shares cookies with the browser, so after a UI login your API calls are logged in too. |
| 1:15 | Text overlay: **Interview tip** | Use the API to set up data and log in quickly, then test the UI behaviour you actually care about. |
| 1:25 | Closing card | Same tool, no browser, much faster. Try it yourself: `npx playwright test tests/06-api-testing.api.spec.ts --project=api`. |

## Interview soundbite

> Use the API to set up data and log in quickly, then test the UI behaviour you actually care about.
