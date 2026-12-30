<div align="center">

# ↶ COMMITREWIND

### Your year in code. Replayed like an arcade game.

[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=202039)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
![GitHub Public Data](https://img.shields.io/badge/DATA-PUBLIC_GITHUB-22243B?style=for-the-badge&logo=github)
![No Login](https://img.shields.io/badge/NO_LOGIN-REQUIRED-D9FA67?style=for-the-badge&labelColor=22243B)

**[Try CommitRewind](https://commitrewind-ten.vercel.app/)** · [Features](#features) · [Screenshots](#screenshots) · [Run locally](#run-locally)

*Live on Vercel. The project can also be run locally.*

<img src="docs/screenshots/01-landing.jpg" alt="CommitRewind retro blue landing page with a CRT computer and GitHub profile input" width="100%" />

</div>

## What is CommitRewind?

A year of development is more than a calendar full of green squares. It is the late-night fixes, failed experiments, first pull requests, and small wins that add up over time.

**CommitRewind** turns the activity visible on a public GitHub profile into a personalized, interactive year-in-review. The experience combines real developer statistics with retro arcade-inspired storytelling, challenges, playful achievements, and shareable visual cards. Enter a GitHub username or profile URL, choose a year, and replay your story.

## Features

| Feature | Experience |
|---|---|
| **13 story chapters** | A personalized recap of visible contributions, active days, longest streak, peak day, peak month, public projects, project languages, and collaboration. |
| **Interactive calendar & charts** | Inspect individual contribution days and explore monthly activity rather than just reading static numbers. |
| **Two guessing challenges** | Predict your own contribution total and busiest month before the real data is revealed. |
| **Bug Rush arcade** | A 25-second real-time, five-lane game: collect commits and golden PRs, avoid bugs, use shields, and chain combo multipliers. Includes a device-local high score, fullscreen, keyboard and touch controls. |
| **Developer title unlock** | Reveal a playful personalized achievement based on visible activity, with animated confetti. |
| **Retro sound design** | Original procedural UI and game sound effects, with an opt-in browser gesture and persistent SFX toggle. |
| **Share & replay** | Export a portrait PNG card, copy the recap link, navigate by buttons, keyboard or swipe, and optionally autoplay the story. |
| **No account required** | Public GitHub activity, no personal access token, no persistent server-side database. |

## Screenshots

*Captured from the working hosted application using the public `@deba12-tech` profile, through December 30, 2026. These are genuine application views, not mockups. Statistics can change as the public profile changes.*

<table>
  <tr>
    <td width="50%"><strong>01 · Boot sequence</strong><br><img src="docs/screenshots/02-story.jpg" alt="Personalized developer year introductory screen" width="100%" /></td>
    <td width="50%"><strong>02 · Contribution heatmap</strong><br><img src="docs/screenshots/03-contributions.jpg" alt="Actual GitHub contribution score and interactive daily calendar" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><strong>03 · Bug Rush</strong><br><img src="docs/screenshots/04-bug-rush.jpg" alt="Live Bug Rush pixel spacecraft arcade game with timer and controls" width="100%" /></td>
    <td width="50%"><strong>04 · Achievement reveal</strong><br><img src="docs/screenshots/06-unlocked.jpg" alt="Unlocked Burst Mode Builder developer title" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><strong>05 · Guessing challenge</strong><br><img src="docs/screenshots/08-challenge.jpg" alt="Interactive contribution guessing challenge" width="100%" /></td>
    <td width="50%"><strong>06 · Developer title mystery</strong><br><img src="docs/screenshots/05-achievement.jpg" alt="Locked developer title award waiting to be revealed" width="100%" /></td>
  </tr>
</table>

### Final year-in-review

<img src="docs/screenshots/07-summary.jpg" alt="Final year-in-review summary with real contribution count, active days, streak, repos, PRs and top project language" width="100%" />

## How it works

1. Enter a public GitHub username or profile URL and select a year.
2. The Worker validates the input, retrieves the public contribution calendar and requests available public repository, pull request and issue search data.
3. Daily values are checked for calendar coverage and visible totals. Summary statistics are derived from the actual results; missing optional data is shown as unavailable.
4. The client renders interactive chapters, animations, game logic and locally generated PNG share cards.

```text
GitHub public calendar + REST search
                 │
                 ▼
       Worker API / validation
                 │
                 ▼
       Annual recap + calculations
                 │
                 ▼
 Interactive story ─── Bug Rush ─── PNG export
```

## Technology stack

| Layer | Technology |
|---|---|
| Interface | Semantic HTML, responsive CSS, vanilla JavaScript (ES modules) |
| Server | Fetch-compatible Worker ESM, Cloudflare Workers hosting |
| Development | Node.js 22+; dependency-free development server |
| Data | GitHub public contribution calendar, GitHub REST API search |
| Arcade | HTML Canvas, deterministic game logic, Pointer & Keyboard events |
| Sound | Web Audio API, original procedural sound effects |
| Sharing | Canvas-generated PNG, copyable URL |
| Persistence | Device-local preferences and arcade high score using localStorage; short-lived API cache |

## Run locally

**Prerequisites:** [Node.js 22 or newer](https://nodejs.org/) and a network connection for real public GitHub data. No npm package dependencies, account credentials or database are required.

Open this project folder in your terminal:

```bash
npm run dev
```

Navigate to **http://localhost:3000**. Enter a public GitHub profile to generate a recap. Browser sound starts after a user gesture.

On Windows, if PowerShell blocks the npm script shim, use `npm.cmd run dev`.

### Tests

```bash
npm run test
```

The test suite covers calendar completeness, leap years, contribution totals, streak calculations, no-activity profiles, input validation, the landing route, arcade movement, catches, combos, shields, bug damage, timer, game over and reset.

### Production build

```bash
npm run build
npm run validate
```

The default build uses Node.js and works on Windows, macOS and Linux. It generates fingerprinted static frontend files in `dist/vercel` and retains the Vercel Function at `api/recap.js`, which uses the existing public GitHub recap implementation.

### Deploy to Vercel

Import this repository in [Vercel](https://vercel.com/new). Use the **Other** framework preset and repository root. The checked-in `vercel.json` configures the build command (`npm run build`), output directory (`dist/vercel`) and serverless function duration. No environment variables or database are required for the public-data workflow. Do not deploy it as a static-only site: the `/api/recap` function is essential.

The original Cloudflare Worker implementation remains available in `worker/index.js`. In a configured Cloudflare Sites checkout use `npm run build:worker` and `npm run validate:worker`. The Worker build expects the original hosting manifest.

Deployment documentation: [Vercel Functions](https://vercel.com/docs/functions) · [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build).

## Project structure

```text
CommitRewind/
├── src/
│   ├── index.html           # Landing, loading and recap markup
│   ├── style.css            # Visual identity and responsive card system
│   ├── app.js               # Recap rendering, challenges and sharing
│   ├── worker-core.mjs      # GitHub data retrieval and summary logic
│   ├── arcade-engine.mjs    # Pure Bug Rush simulation
│   ├── dash-ui.js           # Interactive canvas arcade controls
│   └── sfx.js               # Procedural sound effects
├── worker/index.js          # Generated Worker entry point
├── scripts/                 # Development, embedding, testing and builds
├── docs/screenshots/        # Genuine application captures
├── package.json
└── README.md
```

## Data, privacy & limitations

- The public contribution calendar is a GitHub presentation format, not a stable API; if it stops matching, the app fails clearly rather than inventing activity.
- Contributions are not necessarily commits. Language rankings are based on returned non-fork public repositories created during the selected year, not time spent programming or every commit's language.
- GitHub REST limits and incomplete search results can affect optional repository, PR and issue statistics. Unavailable values are identified. Current repository stars are not annual stars gained.
- Only public profile data is requested. There is no private repository authentication or database storing personal records. Public recap responses may be cached briefly. Local game high scores and audio preferences stay on the device.
- The current year is measured through the current UTC day. Arcade XP and title unlocks are entertainment, not official GitHub achievements, global ranks, or productivity assessments.

Sources: [GitHub contributions documentation](https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile) · [GitHub REST API rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)

## Search visibility and analytics

The public landing page includes a canonical URL, Open Graph and social-card metadata, WebApplication structured data, and a sitemap at [sitemap.xml](https://commitrewind-ten.vercel.app/sitemap.xml). The robots file excludes the recap API. Google Search Console verification uses the verified production homepage meta tag. Search indexing is determined by Google, not by the app.

Google Analytics 4 is optional and off by default. Only users who opt in on the public production site load the Google tag. Events use a canonical page location without profile parameters, and no usernames or selected years are sent as explicit analytics fields. Enhanced measurement is disabled; users can withdraw consent at any time. Advertising features and Google Signals are disabled in the tag settings.

## Creator

Designed and developed by **[Debangan Roy](https://github.com/deba12-tech)**.

<div align="center">

**Made for the people who build things.**

`SAVE YOUR YEAR. REPLAY YOUR STORY.`

</div>
