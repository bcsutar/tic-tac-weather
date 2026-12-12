-- Tic·Tac·Weather: finished games and the Top 10.
-- Local games (same screen) are never sent here, so they cannot be farmed for the Top 10.

-- Every finished game that counts: online or against the computer.
-- Losses are stored too, so the server can count consecutive wins (the streak factor).
create table public.games (
  id uuid primary key default gen_random_uuid(),
  -- Anonymous user id. On delete set null: removing an anonymous user keeps their scores.
  user_id uuid references auth.users (id) on delete set null,
  -- Copied name, so a score keeps its name even if the user is removed.
  player_name text not null check (char_length(player_name) between 1 and 16),
  size integer not null check (size between 3 and 10),
  win_length integer not null check (win_length between 3 and least(6, size)),
  opponent text not null check (opponent in ('human', 'easy', 'medium', 'hard')),
  result text not null check (result in ('win', 'loss', 'draw')),
  moves integer not null check (moves >= 0),
  -- Only wins that count have a score.
  score integer check (score is null or score >= 0),
  created_at timestamptz not null default now(),
  check ((result = 'win') = (score is not null))
);

create index games_user_created_idx on public.games (user_id, created_at desc);
create index games_top_idx on public.games (score desc, created_at) where result = 'win';

-- Row-level security on, with no policies: browsers cannot read or write this table.
-- Only Edge Functions (service role) write to it, and the Top 10 is read through the view below.
alter table public.games enable row level security;

-- The Top 10: only the public columns, only wins, best first.
create view public.top_scores as
  select player_name, size, win_length, opponent, score, created_at
  from public.games
  where result = 'win'
  order by score desc, created_at asc
  limit 10;

grant select on public.top_scores to anon, authenticated;

-- One row: the last weather result, shared by everyone. Only the weather Edge Function reads
-- and writes it (service role), so the API key and the cache stay on the server.
create table public.weather_cache (
  id smallint primary key default 1 check (id = 1),
  condition text not null,
  temperature_c numeric not null,
  fetched_at timestamptz not null default now()
);

alter table public.weather_cache enable row level security;
