-- Demo journal entries. Timestamps are relative to when this seed runs,
-- so the Feed and last-7-days Stats look populated right after setup.
insert into public.workouts (id, athlete_name, title, workout_type, duration_minutes, note, created_at)
values
  (
    '7c8e4d2a-1b3f-4a5e-9c6d-100000000001',
    'Jordan Lee',
    'Morning run',
    'running',
    35,
    'Took the long way through the park.',
    now() - interval '2 hours'
  ),
  (
    '7c8e4d2a-1b3f-4a5e-9c6d-100000000002',
    'Sam Rivera',
    'Strength training',
    'strength',
    45,
    'Hit a new personal best on deadlifts.',
    now() - interval '5 hours'
  ),
  (
    '7c8e4d2a-1b3f-4a5e-9c6d-100000000003',
    'Alex Morgan',
    'Evening ride',
    'cycling',
    25,
    'Easy miles to close out the day.',
    now() - interval '1 day'
  ),
  (
    '7c8e4d2a-1b3f-4a5e-9c6d-100000000004',
    'Maya Chen',
    'Strength training',
    'strength',
    35,
    'Short and focused session before work.',
    now() - interval '2 days'
  )
on conflict (id) do nothing;
