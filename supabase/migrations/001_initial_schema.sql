-- ============================================================
-- Workout Tracker — Initial Schema
-- ============================================================

-- exercises
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  type text not null check (type in ('weighted', 'bodyweight', 'bodyweight_weighted', 'cardio')),
  primary_muscle text not null,
  secondary_muscles text[] default '{}',
  instructions text,
  is_custom boolean default false,
  created_at timestamptz default now()
);

create index idx_exercises_user on public.exercises(user_id, is_custom);

-- routines
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- routine_exercises
create table public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid references public.routines(id) on delete cascade not null,
  exercise_id uuid references public.exercises(id) not null,
  display_order integer not null,
  default_sets integer default 3,
  created_at timestamptz default now()
);

-- workouts
create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date timestamptz not null default now(),
  duration_minutes integer,
  notes text,
  body_weight_kg numeric(5,2),
  post_workout_photo_url text,
  overall_effort integer check (overall_effort between 1 and 10),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_workouts_user_date on public.workouts(user_id, date desc);

-- workout_exercises
create table public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid references public.workouts(id) on delete cascade not null,
  exercise_id uuid references public.exercises(id) not null,
  display_order integer not null,
  created_at timestamptz default now()
);

create index idx_workout_exercises_workout on public.workout_exercises(workout_id);

-- sets
create table public.sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid references public.workout_exercises(id) on delete cascade not null,
  set_number integer not null,
  reps integer not null,
  weight_kg numeric(6,2),
  effort integer check (effort between 1 and 10),
  is_completed boolean default false,
  created_at timestamptz default now()
);

create index idx_sets_workout_exercise on public.sets(workout_exercise_id);

-- body_measurements
create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null default current_date,
  weight_kg numeric(5,2) not null,
  notes text,
  created_at timestamptz default now()
);

create index idx_body_measurements_user_date on public.body_measurements(user_id, date desc);

-- personal_records
create table public.personal_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  exercise_id uuid references public.exercises(id),
  record_type text not null check (
    record_type in (
      'max_weight', 'max_reps', 'max_volume', 'estimated_1rm',
      'global_max_volume', 'global_max_weight'
    )
  ),
  value numeric(10,2) not null,
  achieved_at timestamptz not null,
  workout_id uuid references public.workouts(id) on delete set null,
  created_at timestamptz default now()
);

create index idx_personal_records_lookup on public.personal_records(user_id, exercise_id, record_type);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.exercises enable row level security;
alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.sets enable row level security;
alter table public.body_measurements enable row level security;
alter table public.personal_records enable row level security;

-- exercises: system exercises (user_id IS NULL) readable by all; custom per-user
create policy "read exercises" on public.exercises
  for select using (user_id = auth.uid() or user_id is null);

create policy "insert custom exercises" on public.exercises
  for insert with check (user_id = auth.uid() and is_custom = true);

create policy "update custom exercises" on public.exercises
  for update using (user_id = auth.uid() and is_custom = true);

create policy "delete custom exercises" on public.exercises
  for delete using (user_id = auth.uid() and is_custom = true);

-- routines
create policy "crud routines" on public.routines
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- routine_exercises: access via parent routine ownership
create policy "crud routine_exercises" on public.routine_exercises
  for all using (
    exists (
      select 1 from public.routines
      where routines.id = routine_exercises.routine_id
        and routines.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.routines
      where routines.id = routine_exercises.routine_id
        and routines.user_id = auth.uid()
    )
  );

-- workouts
create policy "crud workouts" on public.workouts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- workout_exercises: access via parent workout ownership
create policy "crud workout_exercises" on public.workout_exercises
  for all using (
    exists (
      select 1 from public.workouts
      where workouts.id = workout_exercises.workout_id
        and workouts.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.workouts
      where workouts.id = workout_exercises.workout_id
        and workouts.user_id = auth.uid()
    )
  );

-- sets: access via parent workout_exercise → workout ownership
create policy "crud sets" on public.sets
  for all using (
    exists (
      select 1 from public.workout_exercises
      join public.workouts on workouts.id = workout_exercises.workout_id
      where workout_exercises.id = sets.workout_exercise_id
        and workouts.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.workout_exercises
      join public.workouts on workouts.id = workout_exercises.workout_id
      where workout_exercises.id = sets.workout_exercise_id
        and workouts.user_id = auth.uid()
    )
  );

-- body_measurements
create policy "crud body_measurements" on public.body_measurements
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- personal_records
create policy "crud personal_records" on public.personal_records
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============================================================
-- Storage bucket for workout photos
-- ============================================================
insert into storage.buckets (id, name, public)
  values ('workout-photos', 'workout-photos', true)
  on conflict do nothing;

create policy "upload workout photos" on storage.objects
  for insert with check (bucket_id = 'workout-photos' and auth.uid() is not null);

create policy "read workout photos" on storage.objects
  for select using (bucket_id = 'workout-photos');

create policy "delete workout photos" on storage.objects
  for delete using (bucket_id = 'workout-photos' and auth.uid() is not null);
