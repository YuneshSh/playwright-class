# Parallelism, Sharding & Retries: explainer video script

**Length:** about 90 seconds  
**Code:** `tests/09-parallelism-retries.spec.ts`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Parallelism, Sharding & Retries** | A suite of a thousand tests has to run in minutes, not hours. Here is how Playwright scales. |
| 0:10 | Show workers and fullyParallel | Workers are separate processes, each with its own browser. Files run in parallel by default, and fullyParallel splits tests inside a file too. |
| 0:27 | Show describe.configure modes | parallel, serial or default. Serial runs in order and skips the rest after a failure, so use it only when tests truly depend on each other. |
| 0:44 | Run the flaky test | This test fails on its first attempt on purpose. With retries it passes on the second, and the report marks it flaky. A new worker is started after a failure, so the retry starts clean. |
| 1:01 | Show the sharding comment | Sharding splits the suite across machines with dash dash shard one of four, and merge-reports joins the results. |
| 1:15 | Text overlay: **Interview tip** | Workers parallelise on one machine, shards across machines. Retries reveal flaky tests, they do not fix them. |
| 1:25 | Closing card | Isolated tests are what make parallelism possible. Try it yourself: `npx playwright test tests/09-parallelism-retries.spec.ts --project=chromium`. |

## Interview soundbite

> Workers parallelise on one machine, shards across machines. Retries reveal flaky tests, they do not fix them.
