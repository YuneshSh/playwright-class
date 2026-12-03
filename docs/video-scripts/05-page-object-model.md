# Page Object Model: explainer video script

**Length:** about 90 seconds  
**Code:** `pages/ and tests/05-page-object-model.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Page Object Model** | The Page Object Model is the design pattern every automation interviewer will ask about. Let's build it the Playwright way. |
| 0:10 | Open LoginPage.ts | Locators are defined once in the constructor. Because locators are lazy, this does not touch the page yet. Methods describe what a user does: login, not click this then type that. |
| 0:27 | Show the test using new LoginPage(page) | The test reads like a story and if the login button changes, we update one line in one file. |
| 0:44 | Show the todoPage fixture test | Even better: create page objects in fixtures. The test just asks for todoPage, already on the right page. |
| 1:01 | Show BasePage | Shared behaviour, like goto, lives in a base class. |
| 1:15 | Text overlay: **Interview tip** | POM improves maintainability, readability and reuse. Keep most assertions in tests, and inject page objects through fixtures. |
| 1:25 | Closing card | One page, one class, user intent methods. Try it yourself: `npx playwright test tests/05-page-object-model.spec.ts --project=chromium`. |

## Interview soundbite

> POM improves maintainability, readability and reuse. Keep most assertions in tests, and inject page objects through fixtures.
