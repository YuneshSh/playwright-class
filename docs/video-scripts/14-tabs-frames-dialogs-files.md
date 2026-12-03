# Tabs, Frames, Dialogs & Files: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/14-tabs-frames-dialogs-files.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Tabs, Frames, Dialogs & Files** | New tabs, iframes, alerts, downloads. They all follow one simple pattern. |
| 0:10 | Show the new tab test | Start waiting for the event, do the click, then await the event. Here the new tab is a page object you use like any other. |
| 0:27 | Show frameLocator | Inside an iframe, use frameLocator and then normal locators. |
| 0:44 | Show the dialog tests | Dialogs are dismissed automatically. To accept one or read its message, register page.on dialog before clicking. |
| 1:01 | Show download and upload | waitForEvent download, then saveAs. For uploads, setInputFiles with a path or even an in-memory buffer. |
| 1:15 | Text overlay: **Interview tip** | Start waiting before the action to avoid race conditions. Dialogs are auto-dismissed by default. |
| 1:25 | Closing card | Wait, trigger, await. Try it yourself: `npx playwright test tests/14-tabs-frames-dialogs-files.spec.ts --project=chromium`. |

## Interview soundbite

> Start waiting before the action to avoid race conditions. Dialogs are auto-dismissed by default.
