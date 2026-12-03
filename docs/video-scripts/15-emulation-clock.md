# Emulation & Clock: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/15-emulation-clock.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Emulation & Clock** | Test a phone, a different country, a different time zone, and even a different year, all from your laptop. |
| 0:10 | Show devices Pixel 7 | Device descriptors set viewport, user agent, touch and pixel ratio. Remember: it is emulation, not a real phone. |
| 0:33 | Show locale, timezone, dark mode and geolocation | Context options emulate locale, time zone, colour scheme, geolocation with permissions, and offline mode. |
| 0:56 | Show page.clock | page.clock freezes or fast-forwards time. Instead of waiting for a timer, runFor jumps ahead instantly. |
| 1:15 | Text overlay: **Interview tip** | All emulation is configured on the browser context, so it can be set per project, per file or per context. |
| 1:25 | Closing card | Control the environment, control the test. Try it yourself: `npx playwright test tests/15-emulation-clock.spec.ts --project=chromium`. |

## Interview soundbite

> All emulation is configured on the browser context, so it can be set per project, per file or per context.
