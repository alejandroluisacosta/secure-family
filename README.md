# Secure Family

A simple, friendly cybersecurity check-up for people who are not technical: parents, aunts, uncles, grandparents.

People answer 10 yes/no questions, get a traffic-light result, and receive a personal checklist with step-by-step guides for iPhone, Android and common services. Everything is in plain English and Spanish.

"Spot the scam" lets people practise safely with games. A drawn phone shows a realistic message, they choose what they would really do and see what happens, and a short lesson explains the warning signs. There are two games so far: a fake bank charge and a fake "your account will be closed" email.

## Privacy by design

There is no backend, no account and no analytics. Answers, checklist progress and game results are saved only in the visitor's browser (`localStorage`). Fonts are self-hosted, so the site makes no third-party requests.

## Run it locally

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

Other scripts:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests (Node's built-in test runner, no extra installs) |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |

## Editing the content

All text lives in `src/content/`, separate from the code:

- `questions.js`: the check-up questions. Each one points to the checklist item it checks and says which answer means "already protected".
- `checklist.js`: the safety steps, their priority section, time estimate, tips and step-by-step guides.
- `games.js` and `games/`: the practice games, one file per game: the story and its choices, the warning signs, the practice messages and the lesson. The fields are explained in `games.js`.
- `ui.js`: buttons, labels and other interface text.

Every text has an `en` and an `es` version. `npm test` checks that both languages are complete, that guides have the same number of steps in each language, that every question points to a real checklist item, and that every game can be finished whatever people choose.

## How it works

- `src/main.js`: hash-based routing (`#/`, `#/checkup/1`, `#/result`, `#/checklist`, `#/games`, `#/games/fake-charge`), state and click handling.
- `src/views/`: one function per screen that returns HTML. All text is escaped before it reaches the page.
- `src/lib/scoring.js`: pure functions for the score, traffic light and progress.
- `src/lib/games.js`: pure functions for the games: moving between steps, the clock and the practice score.
- `src/lib/storage.js`: reads and writes `localStorage`, validating saved data and never failing when storage is blocked.

Traffic light: 8 or more safe answers is green, 5 to 7 is amber, fewer than 5 is red. "I don't know" counts as not protected yet.

## Deploy

The site is published with GitHub Pages at https://securefamily.alejandroluis.com. The old address, https://alejandroluisacosta.github.io/secure-family/, redirects there.

`.github/workflows/deploy.yml` runs the tests on every pull request. On every push to `main` it also builds the site and publishes it.

One-time setup:

- **Settings → Pages → Source:** GitHub Actions
- **Settings → Pages → Custom domain:** `securefamily.alejandroluis.com`, with **Enforce HTTPS** on
- **DNS:** a `CNAME` record from `securefamily` to `alejandroluisacosta.github.io`
- **Domain verification** (account Settings → Pages) for `alejandroluis.com`, so no one else can claim the subdomain

It is a plain static site (`npm run build` → `dist/`), so any static host works too.

## Roadmap

- More "Spot the scam" games: a parcel held for a small fee, "Hi Mum, this is my new number", and free Wi-Fi with a fake login page
- Screenshots in the guides
- Optional privacy-friendly visit counts (Plausible or Umami)
