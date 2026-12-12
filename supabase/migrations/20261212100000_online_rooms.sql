-- Online play: rooms with a 4-letter code, the moves played in them, and who is in them.
-- Only Edge Functions (service role) write here. Players can read their own room, so Realtime
-- can tell them about new moves.

create table public.rooms (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{4}$'),
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  size integer not null check (size between 3 and 10),
  win_length integer not null check (win_length between 3 and least(6, size)),
  x_user uuid not null references auth.users (id) on delete cascade,
  o_user uuid references auth.users (id) on delete cascade,
  x_name text not null check (char_length(x_name) between 1 and 16),
  o_name text check (o_name is null or char_length(o_name) between 1 and 16),
  turn text not null default 'X' check (turn in ('X', 'O')),
  winner text check (winner in ('X', 'O')),
  is_draw boolean not null default false,
  x_seen timestamptz not null default now(),
  o_seen timestamptz,
  last_activity timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.room_moves (
  room_code text not null references public.rooms (code) on delete cascade,
  idx integer not null check (idx >= 0),
  row integer not null check (row >= 0),
  col integer not null check (col >= 0),
  mark text not null check (mark in ('X', 'O')),
  created_at timestamptz not null default now(),
  primary key (room_code, idx)
);

alter table public.rooms enable row level security;
alter table public.room_moves enable row level security;

-- Players can read the rooms they are in, and the moves in those rooms.
create policy "players read own room" on public.rooms
  for select to authenticated
  using (x_user = auth.uid() or o_user = auth.uid());

create policy "players read own room moves" on public.room_moves
  for select to authenticated
  using (
    exists (
      select 1 from public.rooms r
      where r.code = room_moves.room_code
        and (r.x_user = auth.uid() or r.o_user = auth.uid())
    )
  );

-- Realtime sends changes to the browser, so these tables are published.
alter publication supabase_realtime add table public.rooms, public.room_moves;
