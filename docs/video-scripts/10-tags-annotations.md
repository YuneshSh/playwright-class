# Tags & Annotations: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/10-tags-annotations.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Tags & Annotations** | Run only the smoke tests before a release, skip a test on Safari, document a known bug. Tags and annotations do all of this. |
| 0:10 | Show tag option | Add a tag with the details object, or a whole describe, then run with dash dash grep at-smoke. |
| 0:33 | Show skip, fixme, fail | skip does not run the test, optionally only on a condition. fixme says it is broken and must be fixed. fail runs it and expects it to fail, so the build breaks if the bug is silently fixed. |
| 0:56 | Show the custom annotation | Custom annotations like an issue link appear in the HTML report. |
| 1:15 | Text overlay: **Interview tip** | Know the difference between skip, fixme and fail, and how grep and grep-invert select tests. |
| 1:25 | Closing card | Tags select tests, annotations explain them. Try it yourself: `npx playwright test tests/10-tags-annotations.spec.ts --project=chromium`. |

## Interview soundbite

> Know the difference between skip, fixme and fail, and how grep and grep-invert select tests.
