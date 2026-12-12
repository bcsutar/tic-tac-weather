-- Online play is removed. Its room tables go, and so does the 'human' opponent value.
-- Refuses to run if any saved game still uses 'human'.
do $$
begin
  if exists (select 1 from public.games where opponent = 'human') then
    raise exception 'games still have opponent human; not removing online play';
  end if;
end $$;

drop table public.room_moves;
drop table public.rooms;

alter table public.games drop constraint games_opponent_check;
alter table public.games add constraint games_opponent_check
  check (opponent in ('local', 'easy', 'medium', 'hard'));
