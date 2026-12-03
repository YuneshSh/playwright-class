# Visual & ARIA Snapshot Testing: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/13-visual-comparison.visual.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Visual & ARIA Snapshot Testing** | Functional tests check that the button works. Visual tests check that it still looks right. |
| 0:10 | Show toHaveScreenshot | The first run writes a baseline image. Later runs compare pixel by pixel, and the report shows expected, actual and the diff. |
| 0:27 | Show mask | Dynamic content like a clock is masked so it does not break the comparison. |
| 0:44 | Explain the platform suffix | Fonts render differently on Windows, macOS and Linux, so baselines are per platform. Teams usually generate them in Docker. |
| 1:01 | Show toMatchAriaSnapshot | An ARIA snapshot compares the accessibility tree instead of pixels. Much less brittle and great for structure. |
| 1:15 | Text overlay: **Interview tip** | Masking, thresholds, disabled animations and a consistent OS make visual tests stable. Update baselines with dash dash update-snapshots. |
| 1:25 | Closing card | Pixels for looks, ARIA for structure. Try it yourself: `npx playwright test tests/13-visual-comparison.visual.spec.ts --project=chromium`. |

## Interview soundbite

> Masking, thresholds, disabled animations and a consistent OS make visual tests stable. Update baselines with dash dash update-snapshots.
