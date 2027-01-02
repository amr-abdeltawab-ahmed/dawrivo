# Dawrivo (دوريفو)

**كل دور له حكاية.** Arabic party games for family and friends around one screen.

**[Play it live: dawrivo.amrabdeltawab.com](https://dawrivo.amrabdeltawab.com)**

Dawrivo is for an evening at home: split into teams, pass one phone, laptop or TV around, and take turns at seven games in Egyptian Arabic. It runs entirely in the browser, with no accounts and no server.

![The home stage with the seven games](.github/images/home.png)

[Features](#features) · [The games](#the-games) · [Run it](#run-it) · [Where things live](#where-things-live) · [Add your own questions](#add-your-own-questions) · [Deploy](#deploy) · [License](#license)

## Features

- 2 to 4 teams, or 2 to 6 people playing for themselves.
- Seven games, played one at a time or mixed into a full party of 3, 5 or 7 rounds.
- A double card, a speed bonus, hints, and scoring rules you can adjust.
- Difficulty and category filters. Questions already played are kept for last.
- A quiet music loop on the menus, which stops during games and can be switched off.
- Pause at any time, and resume an unfinished game after a reload.
- A deciding round when the top score is tied.
- A history of finished games, kept on your device.
- Layouts for phone, desktop and TV, with keyboard and remote control, and reduced motion.

| Picture game | Winner | On a phone |
|---|---|---|
| ![A picture under tiles, with four answers](.github/images/picture.png) | ![The podium](.github/images/results.png) | <img src=".github/images/phone.png" alt="A question on a phone" width="200"> |

## The games

| Game | What you do | Content |
|---|---|---|
| سين وجيم | Answer a question from four choices, some by ear | 8,339 questions |
| خمّن الصورة | Name the picture while its tiles come off | 24 drawings |
| كمّل الجملة | Finish a proverb or saying | 899 sayings |
| صح ولا كدب؟ | Decide whether a strange fact is true | 4,053 facts |
| ممنوع تقول | Explain a word without the banned words | 3,352 words |
| دندنها | Hum a song until your team names it | 1,112 songs, names only |
| على السريع | Beat a 15-second challenge | 2,459 challenges |

## Run it

With Docker:

```bash
docker compose up -d --build --wait
```

Then open <http://localhost:4376>. To stop it, run `docker compose down`. To use another port, set it first: `HTTP_PORT=5000 docker compose up -d`.

### For development

You need Node 24 or later. pnpm comes through Corepack.

```bash
corepack enable
pnpm install
pnpm dev
```

| Command | Does |
|---|---|
| `pnpm dev` | Local development server |
| `pnpm build` | Type-checks, then builds into `dist/` |
| `pnpm preview` | Serves the production build |
| `pnpm typecheck` | Type check |
| `pnpm lint` | ESLint |
| `pnpm format` | Formats with Prettier |
| `pnpm format:check` | Checks formatting |
| `pnpm test` | Unit and component tests (Vitest) |
| `pnpm e2e` | Browser tests (Playwright) |

The browser tests need Chromium once: `pnpm exec playwright install chromium`.

**Built with** React, TypeScript, Vite and Tailwind CSS. Zustand holds the state, Motion animates and Howler plays the sounds.

## Where things live

```
src/
  pages/        One file per screen
  components/   Shared controls (ui) and stage pieces (stage)
  engine/       Game rules in plain TypeScript
  games/        One folder per game, with its content
  store/        Saved state
  hooks/ lib/   Helpers
  index.css     Design tokens
public/         Served as is
e2e/            Browser tests
```

## Add your own questions

Each game keeps its items in `src/games/<id>/content.json`. Add an object with the same fields as its neighbours, then run `pnpm test`: it checks ids, levels, categories, repeats, digits and hints. If you find a wrong answer, please open an issue.

## Deploy

Dawrivo is a static site: `pnpm build` writes it to `dist/`. Saved games stay in each player's browser.

**Your own server, with Docker and Caddy.** Point the domain at the server, open ports 80 and 443, then:

```bash
cp .env.example .env    # set SITE_ADDRESS=your.domain
docker compose up -d --build --wait
```

Caddy gets and renews the HTTPS certificate. Keep the `caddy_data` volume, which holds it.

**Vercel.** Import the repository, choose Node.js 24, and set the environment variable `ENABLE_EXPERIMENTAL_COREPACK` to `1`. `vercel.json` has the rest.

Builds made by Vercel, the live site included, use Vercel Web Analytics and Speed Insights to count visits and measure loading speed. Every other build, Docker included, leaves them out.

## License

MIT, see [LICENSE](LICENSE). The bundled fonts are under the SIL Open Font License: see [third-party.txt](public/third-party.txt).
