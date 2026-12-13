# Tic-Tac-Now

Tic-Tac-Toe for the Bankai developer challenge with a very creative name.
The look of the app follows the live weather in Eindhoven.

**Live**: https://bcsutar.github.io/tic-tac-weather/
**Components**: https://bcsutar.github.io/tic-tac-weather/components

# Interlude

## How I made the project

I'll be honest from the start: I used Claude Code, and it wrote the most of the code .
It has been part of my workflow for quite a long time now, I saw no reason to deliver something less entertaining but handwritten, rather than something I found fun that could be proud of.
In the followings I will tell how I used Claude to build this project.

First I picked the tools. React was given, I added Typescript and Vite. I skipped Next.js ( something I have been working with during my previous projects ). I could justify it since the game doesn't need server redenring
or SEO. For the component I looked at a few libraries, but non of them was quite as entertaining what I whised them to be. Eventually I went with Base UI because it is headless. It already handles accessibility and keyboard behaviour properly, so I could focus on the look
and let me build the component over it.

Then I designed it. On Claude's designer webapp I have made a clickable prototype. With a dedicated screen for the components I changes them and iterated on them until I was satistified with it.
I wanted the weather to have a whole theme, and I found the pixelated design was matching taht the best, everything else felt uncanny and flash game like.
Also I wanted to include a few corny jokes into the UX, and this theme felt like the most welcoming for them.

Before the agent wrote anything, I gave it the rules and the logic I wanted. It built the code, but these decisions were mine:

- strict TypeScript
- Atomic Design, with the layers checked by ESLint
- all game rules in plain TypeScript, with tests in the core folder
- no secrets in the browser
- the win check only looks from the last move, in four directions, instead of scanning the whole board
- three difficulty levels and what each one does, and later making hard properly strong on bigger boards, capped at 20×20 so it stays fast
- the score formula, and taking the weather out of it because it made the ranking unfair
- scores are never trusted from the browser: the server replays every game with the same rules
- couch games pay ×1 and don't build a streak, so you can't farm points against yourself
- five weather types, heat above 30°C, and one cached result for everyone so the free quota lasts
- the starting player switches every round, and the computer "thinks" for some time so its move doesn't feel instant
- it had to stop and explain every change, and ask me before deciding anything itself

Whenever the agent suggested something different, it had to ask me first.

Then I went step by step, I tried every part in the browser, read the code, and asked for changes when soemthing was off.
After that session we reached the initial commit.

For the backend I choose Supabase instead of Firebase for example, or running my own Node server. Building my own in such a timeframe felt reckless and I prefered Postgres compared to the Firebase's no sql solution.

## Things I tried and dropped.

The brief also asked me to be creative and come up with an extra feature. My plan was the CPU opponent, since it shows algorithms and you can demo it on your own. Of course I wanted to make an impact, so I also built online play. While reading and understanding the code I realised it was out of scope, and it added so many extra layers of complexity that I wasn't comfortable standing behind it after only working on the project for so long. So I removed it again and focused on making the CPU opponent properly strong

## Am I proud of the outcome?

Yes, mostly.

I'm proud of how it looks and feels. The weather really changes the whole scene, from rain on the skyline to a sun throbbing over rising embers in a heatwave, and the jokes made me laugh while testing, so hopefully they work for you too.

I'm proud of the CPU opponent. On 3×3 hard can't be beaten, and on bigger boards it looks two moves ahead. I didn't just trust that it works: I ran the numbers myself, and that's how I found a speed test that passed without testing anything.

And I'm proud that I cut things. Online play worked, but it wasn't worth the complexity, and taking out something that works was a harder call than keeping it.

What I'm less proud of: the commit history. The first version came in a few huge commits, so you can't follow the steps in git the way I'd like. I also didn't test it on real phones, and the Edge Functions have no automated tests. Those would be the first things I'd do with more time.

---

# How it works

## The structure

The first thing I decided was that the game rules should not know anything about React. The board, the turns, the win check, the score and the computer all live in `src/core` as plain TypeScript. My reasoning was simple. If the rules don't depend on the UI I can test them on their own. And later the server could run the exact same code to check the scores, which turned out to be very useful.

Around that the app is split into layers following Atomic Design. Components only draw things and report clicks. Hooks connect them to the rules and the services. Pages put everything together and the services talk to Supabase and the weather API. A layer can only import from the layers below it. I didn't want this to be just a convention that slowly breaks, so ESLint fails the build if somebody crosses a layer.

## What happens when you click

The cell doesn't know anything about the game. It just tells the board it was clicked. The board adds the row and the column, the game page passes it on to the `useGame` hook and the hook asks the rules with `playMove`.

I think of `playMove` as the referee. It checks if the game is still running and if the cell is empty. Then it places the mark, checks for a win and gives back a completely new game state. It never changes the old one. If the move is not allowed it just says why and nothing happens. Because every move makes a new state React can see that something changed and draws the board again.

## Checking for a win

My first thought was that scanning the whole board after every move is a waste. A new line can only go through the cell that was just played. So I only look from there. In each of the four directions I count the same marks forward and backward, and if 1 + forward + backward reaches the win length it's a win. This works for any board size and any win length. To be sure it's right there is a test that compares it with a slow brute-force check on hundreds of random games.

The brief says the board can grow to any size imaginable. I allow anything up to 30×30, because past that the cells get too small to tap and the page gets slow to draw. The limit is one number in `src/core/settings.ts`, so it's easy to change.

## The computer

I wanted three levels that actually feel different.

- **Easy** just picks a random empty cell.
- **Medium** takes a win if it can and blocks you if you are about to win. Otherwise it plays near the action and close to the centre.
- **Hard** on 3×3 uses minimax with alpha-beta. It plays out every possible game and picks the move where your best answer hurts it the least. It can't be beaten, and I have a test that proves it by playing every game a human could try against it.
- **Hard** on bigger boards can't search everything, there are way too many games. So it looks two moves ahead (its move and every reply of yours) and only at cells within two of the existing marks. To judge a board it looks at every possible winning line. A line with only its marks counts as plus, only mine as minus, and both means nobody can win there so it's zero. Fuller lines count a lot more (1, 10, 100) because a line that is almost done is much more dangerous than three lines that just started. Above 20×20 it plays like medium so it stays fast.

Of course I wanted to know if looking further would be worth it, so I measured it myself. Three moves ahead won 106 games instead of 105 out of 200 against medium. But one move on a busy 20×20 went from 17 ms to about 1.6 seconds and the page freezes in the meantime. One extra win was not worth that, so I kept two.

## The score

The brief doesn't say what a score is so I had to come up with something. I wanted it to reward playing well and not just playing a lot:

    score = 100 × grid × line × speed × streak × opponent

A bigger board, a longer line, a faster win, a streak and a harder opponent all pay more. The best possible score is 1,800. The weather is not in the formula. In an earlier version bad weather gave extra points, but then I realised you can't control the weather. That made the ranking unfair so I took it out.

## Why you can't cheat the Leaderboard

The browser never sends a score, it sends the moves. The `submit-score` Edge Function replays the whole game with the same rules from `src/core`. It refuses anything illegal and works out the winner and the score by itself. On top of that the games table has row-level security with no access from the browser at all. The browser can only read the Leaderboard. The key that can write lives only on the server.

## The weather

The free weatherstack plan only gives 100 calls a month, so letting every browser call it was never an option. One Edge Function gets the weather and keeps one shared result for 8 hours. That's about 3 calls a day, no matter how many people are playing. If the API is down it shows the last result, or cloudy ( I think thats the safest fallback for the netherlands, you wont even notice ) if there is none. The key stays on the server.

In the app the weather is just one attribute on the page, like `data-weather="rain"`. Every weather type changes a few CSS variables (the sky, the colours, the tiles) and the whole app restyles itself.

## Tests and CI

There are 97 tests in 16 files, and I spread them on purpose. Most of them are on the rules in `src/core`, because that is where a bug would hurt the most and where tests are cheapest to write. I didn't just test the cases I could think of. The win check is compared with a slow brute-force version on hundreds of random games, and the hard computer has a test that plays every game a human could try against it on 3×3, so "it never loses" is proven and not just a feeling. For bigger boards there's a 200-game benchmark against medium and a speed test on a busy 20×20 board.

Then there are component tests for the main pieces like the cell, the stepper, the difficulty switch and the result popup. They find things the way a user would, by their label, for example the button called "row 1, column 1, empty". So if an accessibility label breaks, a test breaks too.

On top of that two full flows play a game from the start screen to the result, one on the couch and one against the computer. The scores service is mocked there, so the tests don't need the network and give the same result every time.

CI runs on every push and pull request: ESLint (including the layer rules) with a TypeScript check, the Prettier format check, all the tests and the build. If any of them fails the commit gets a red cross. A second workflow builds the app and deploys it to GitHub Pages on every push to master.

What's not covered yet, honestly: the Edge Functions have no automated tests, there's no end-to-end test in a real browser, and I deploy the functions by hand with the Supabase CLI. The deploy also doesn't wait for the tests to pass, it runs next to them. With more time I'd add Playwright for the main flow, Deno tests for the functions, and make the deploy depend on CI being green.

# Scaling to 100,000 players at once

I started by asking what actually happens on the server when people play. The answer is surprisingly little. The whole game runs in the browser, so placing marks and checking for a win costs the server nothing. The site itself is just static files on GitHub Pages, served from a CDN, so that part scales on its own. The weather is also fine already: one cached result is shared by everyone, so it's about 3 API calls a day whether ten people play or a hundred thousand.

So the server only works at three moments: when a new player signs in, when a game ends and the score is saved, and when someone opens the Leaderboard.

To get a feeling for the numbers: if 100,000 people play and their games are spread out, with each game taking about a minute, that's around 1,700 saved games every second. But that's the average. If they all start at the same moment, for example after a big announcement, a lot of games finish at almost the same time too. That could be tens of thousands of saves within a few seconds, and every save means the server replays the game and writes a row. On top of that everyone keeps checking the Leaderboard. So I'd plan for the peak, not the average. That is where it would break first, not in the game itself.

This is what I would do, in this order:

- **Load-test first.** Simulate the traffic both a steady load and a sudden spike, and see where it really breaks. I'd rather measure than guess, same as with the computer.
- **A queue for the writes.** This is what handles the peak. The server accepts a finished game right away and puts it in line, and the database saves them at a pace it can handle. Your score might show up in the Leaderboard a few seconds later, but nothing gets lost.
- **Cache the Leaderboard.** Everybody sees the same Top 10, so there's no reason to ask the database for every single visitor. Caching it for a few seconds removes most of the reads and nobody would notice the delay.
- **A bigger Supabase plan with connection pooling.** Thousands of functions each opening their own database connection would run out fast. A pooler lets them share.
- **Rate limits on saving scores**, so one script can't flood the database with fake games. Even fake games have to pass the replay, but they still cost work.
- **A captcha on the anonymous sign-in.** Right now every new visitor gets an account, which is easy to abuse at this scale.
- **Monitoring and alerts**, so we know it's breaking before the players tell us.

One more thing: this is also why I'm glad I removed online play. With it, every match would need a live connection between two players. At 100,000 players that's 50,000 open connections, and that would be the real bottleneck instead of the score writes.

---

# Run it yourself

Requirements: Node 22 and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
pnpm dev
```

Without the Supabase values the app still runs, but the Leaderboard shows "not connected".

- `pnpm dev`: run the app
- `pnpm test`: run the tests
- `pnpm lint`: ESLint, including the layer rules, and a type-check
- `pnpm format:check`: Prettier check
- `pnpm build`: type-check and production build

**Backend (Supabase):**

1. Create a project, and enable anonymous sign-ins in the Auth settings.
2. Apply the migrations: `supabase db push`.
3. Store the weather key: `supabase secrets set WEATHERSTACK_KEY=...`.
4. Deploy the functions: `supabase functions deploy submit-score weather`.

The front end deploys to GitHub Pages on every push to `master`. It needs two repository variables, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Both are public values, the browser needs them anyway.
