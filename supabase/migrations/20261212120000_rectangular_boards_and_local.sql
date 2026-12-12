-- Boards can be rectangular (rows x cols). Same-screen games can be saved to the Top 10.

-- Finished games: size becomes rows, and cols is added.
alter table public.games rename column size to rows;
alter table public.games add column cols integer;
update public.games set cols = rows;
alter table public.games alter column cols set not null;
alter table public.games add constraint games_cols_check check (cols between 3 and 10);
alter table public.games add constraint games_win_fits_check check (win_length <= least(6, rows, cols));

-- Same-screen games are saved as opponent 'local'.
alter table public.games drop constraint games_opponent_check;
alter table public.games add constraint games_opponent_check
  check (opponent in ('human', 'local', 'easy', 'medium', 'hard'));

-- Online rooms: the same change.
alter table public.rooms rename column size to rows;
alter table public.rooms add column cols integer not null default 3 check (cols between 3 and 10);
alter table public.rooms add constraint rooms_win_fits_check check (win_length <= least(6, rows, cols));

-- The Top 10 shows rows and cols.
drop view public.top_scores;
create view public.top_scores as
  select player_name, rows, cols, win_length, opponent, score, created_at
  from public.games
  where result = 'win'
  order by score desc, created_at asc
  limit 10;

grant select on public.top_scores to anon, authenticated;
