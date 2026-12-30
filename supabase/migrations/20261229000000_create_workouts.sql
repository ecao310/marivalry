do $$
begin
  create type public.workout_type as enum ('strength', 'running', 'cycling');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  athlete_name text not null
    check (char_length(btrim(athlete_name)) between 1 and 60),
  title text not null
    check (char_length(btrim(title)) between 1 and 80),
  workout_type public.workout_type not null,
  duration_minutes integer not null
    check (duration_minutes between 1 and 1440),
  note text
    check (note is null or char_length(note) <= 280),
  points integer generated always as (duration_minutes * 4) stored,
  created_at timestamptz not null default now()
);

create index if not exists workouts_created_at_idx on public.workouts (created_at desc);

alter table public.workouts enable row level security;

revoke all on table public.workouts from anon, authenticated;
grant select, insert on table public.workouts to anon, authenticated;
grant usage on type public.workout_type to anon, authenticated;

drop policy if exists "Workouts are readable by everyone" on public.workouts;
create policy "Workouts are readable by everyone"
  on public.workouts
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can log a workout" on public.workouts;
create policy "Anyone can log a workout"
  on public.workouts
  for insert
  to anon, authenticated
  with check (
    char_length(btrim(athlete_name)) between 1 and 60
    and char_length(btrim(title)) between 1 and 80
    and duration_minutes between 1 and 1440
    and (note is null or char_length(note) <= 280)
  );
