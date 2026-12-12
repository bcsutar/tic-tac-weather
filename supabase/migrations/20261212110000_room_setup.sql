-- The board is chosen after the friend joins: waiting -> setup (both in the room) -> playing.
alter table public.rooms drop constraint rooms_status_check;
alter table public.rooms add constraint rooms_status_check
  check (status in ('waiting', 'setup', 'playing', 'finished'));
