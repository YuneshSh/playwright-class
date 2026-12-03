# CI with GitHub Actions: explainer video script

**Length:** about 90 seconds  
**Code:** `.github/workflows/playwright.yml`  
**Format:** screen recording of VS Code + terminal, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **CI with GitHub Actions** | Tests only protect you if they run on every change. Here is a production-style GitHub Actions pipeline. |
| 0:10 | Show the matrix | The test job runs twice in parallel, shard one of two and shard two of two. |
| 0:27 | Show install steps | npm ci, a type check, then playwright install with deps installs browsers and the Linux libraries they need. |
| 0:44 | Show blob upload and merge job | Each shard uploads a blob report. The merge job downloads them and builds one HTML report, uploaded as an artifact. |
| 1:01 | Show the Actions tab | Open the run, download the report, open a trace. CI equals true also turns on retries and forbidOnly from our config. |
| 1:15 | Text overlay: **Interview tip** | Sharding plus merge-reports, artifacts for reports and traces, and the official Docker image for a consistent environment. |
| 1:25 | Closing card | Every push, every browser, one report. Try it yourself: push a commit and open the Actions tab. |

## Interview soundbite

> Sharding plus merge-reports, artifacts for reports and traces, and the official Docker image for a consistent environment.
