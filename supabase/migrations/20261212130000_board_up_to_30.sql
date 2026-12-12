-- Boards can be any size from 3 to 30 (the funny messages still start past 10).
alter table public.games drop constraint games_size_check;
alter table public.games add constraint games_rows_check check (rows between 3 and 30);
alter table public.games drop constraint games_cols_check;
alter table public.games add constraint games_cols_check check (cols between 3 and 30);

alter table public.rooms drop constraint rooms_size_check;
alter table public.rooms add constraint rooms_rows_check check (rows between 3 and 30);
alter table public.rooms drop constraint rooms_cols_check;
alter table public.rooms add constraint rooms_cols_check check (cols between 3 and 30);
