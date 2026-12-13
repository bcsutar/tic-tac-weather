# Tic·Tac·Now

Tic-Tac-Toe for the Bankai developer challenge. The look of the app follows the live weather in Eindhoven.

**Live:** https://bcsutar.github.io/tic-tac-weather/

## What it does

- **Boards:** 3×3 by default. Any rectangle from 3 to 30 rows and 3 to 30 columns. Quick picks for 3×3, 4×4, 5×5 and 4×8. Past 10 a board gets a joke message, but it's allowed.
- **Win length:** 3 in a row by default. Longer lines (up to 6, and never longer than the board) are an option. Wins count in all four directions.
- **Modes:**
  - **Couch co-op:** two players on one device.
  - **Versus CPU:** easy, medium or hard. Hard is unbeatable on 3×3, so the best you can get there is a draw. From 4×4 to 20×20 it looks two moves ahead, and above 20×20 it plays like medium.
- **Restart** after every game, and the board always shows whose turn it is.
- **Leaderboard:** the best winning scores of all saved games, in Supabase.
- **Weather:** Eindhoven's current condition (sunny, cloudy, rain, snow or heat) sets the scene. Above 30°C it's always heat. A switch turns live weather on or off; when it's off, a button cycles through the conditions by hand.

## Scoring

A win scores `100 × grid × line × speed × streak × opponent`, rounded:

| Factor   | Value                                                                                        |
| -------- | -------------------------------------------------------------------------------------------- |
| Grid     | `√(rows × cols ÷ 9)`, capped at ×2                                                           |
| Line     | win length ÷ 3                                                                               |
| Speed    | 1.5 for the quickest win, minus 0.1 per extra move, never below 0.7                          |
| Streak   | +0.25 per consecutive win, capped at ×2. Same-screen games always ×1                         |
| Opponent | couch co-op ×1; easy ×0.6; medium ×1; hard ×1.5 from 4×4 to 20×20, ×1 on 3×3 and above 20×20 |

Example: a 4-move win on a 4×4 board against the medium CPU is 100 × 1.33 (grid) × 1 (line) × 1.4 (speed) × 1 × 1 = **187**. A win by the CPU never scores. Weather is not part of the score.

Both players of a couch co-op game can win; each win is saved under the winner's name.

## Run it locally

Requirements: Node 22 and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
pnpm dev
```

Without the Supabase values the app still runs, but the Leaderboard shows "not connected".

## Commands

- `pnpm dev`: run the app
- `pnpm test`: run the tests (core rules, components, and two app flows)
- `pnpm lint`: ESLint, including the layer rules, and a type-check
- `pnpm format:check`: Prettier check
- `pnpm build`: type-check and production build

CI runs lint, the format check, the tests and the build on every push.

## Stack

- React and TypeScript (strict) on Vite
- Base UI (`@base-ui/react`) for dialogs, number fields, toggles and fields. The pixel look is our own CSS, with design tokens as CSS custom properties.
- Supabase: Postgres for the games and the Leaderboard, Edge Functions for score checks and weather, and anonymous sign-in so a player has an account without an email.
- Vitest and Testing Library for tests

## Project layout

```
src/
  core/        Game rules, win check, scoring and the CPU. Pure TypeScript.
  theme/       Design tokens and weather themes.
  components/  Atomic Design: atoms, molecules, organisms, templates.
  pages/       One per screen.
  hooks/       The only place that talks to services.
  services/    Supabase client, weather, scores and sign-in.
supabase/
  migrations/  Database tables, the Leaderboard view and row-level security.
  functions/   submit-score (checks and saves a finished game) and weather (cached).
```

The layer rules are in ESLint. A layer may only import from the layers below it, and only hooks call services.

## Weather and the free quota

The weather comes from weatherstack, whose free plan allows 100 calls a month. One shared result serves everyone:

- The `weather` Edge Function caches the result for **8 hours**, so the quota lasts (about 3 calls a day).
- The browser also keeps the result in a cookie for 8 hours.
- If the API fails or the quota runs out, the last result is shown, or cloudy if there is none.

The API key is a Supabase secret and never reaches the browser. The function's `LIVE_WEATHER` flag turns all calls off.

## Deploy

**Frontend (GitHub Pages):** `.github/workflows/pages.yml` builds the app and publishes it on every push to `master`. It needs two repository variables, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Both are public values; the browser needs them anyway.

**Backend (Supabase):**

1. Create a project, and enable anonymous sign-ins in the Auth settings.
2. Apply the migrations: `supabase db push`.
3. Store the weather key: `supabase secrets set WEATHERSTACK_KEY=...`.
4. Deploy the functions: `supabase functions deploy submit-score weather`.

## Known limits

- **The CPU's moves are not checked on the server.** The server replays a finished game to check that every move is legal, and works out the winner and the score. It does not check that the computer played the best move it could.
- **Same-screen games can be farmed.** Anyone can save a couch co-op win. They pay ×1, and their wins don't build a streak, to limit this.
- **No bot protection** on anonymous sign-in.
- **Board cells are 36px** on big boards, below the 44px touch target in the accessibility checklist, so that large boards still fit on screen.
- **Not tested on real devices:** sound, and the phone layouts for the Leaderboard and the result popup.
- **Limit of 30:** boards above 30 in any direction are refused. This is a practical limit for drawing and playing; it is set in `src/core/settings.ts`.
