-- StudyHub - Schema de Supabase (coste 0 €, plan gratuito)
-- Ejecutar en Supabase → SQL Editor
-- Luego activar RLS en cada tabla (ya incluido abajo)

-- Tabla de perfiles de usuario
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- Tabla de tests realizados
create table if not exists public.tests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  subject text not null,
  score integer not null,
  total_questions integer not null,
  created_at timestamptz default now()
);

-- Preguntas de cada test
create table if not exists public.test_questions (
  id uuid default gen_random_uuid() primary key,
  test_id uuid references public.tests on delete cascade not null,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer integer not null,
  user_answer integer,
  is_correct boolean,
  explanation text,
  created_at timestamptz default now()
);

-- Preguntas falladas para repaso
create table if not exists public.failed_questions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer integer not null,
  user_answer integer,
  explanation text,
  subject text,
  reviewed boolean default false,
  created_at timestamptz default now()
);

-- Índices para consultas rápidas por usuario
create index if not exists idx_tests_user_id on public.tests(user_id);
create index if not exists idx_tests_created_at on public.tests(created_at desc);
create index if not exists idx_test_questions_test_id on public.test_questions(test_id);
create index if not exists idx_failed_questions_user_id on public.failed_questions(user_id);
create index if not exists idx_failed_questions_reviewed on public.failed_questions(user_id, reviewed);
create index if not exists idx_failed_questions_created_at on public.failed_questions(created_at desc);

-- Habilitar Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.tests enable row level security;
alter table public.test_questions enable row level security;
alter table public.failed_questions enable row level security;

-- Políticas RLS: cada usuario solo lee/escribe sus propios datos
-- Profiles
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Tests
create policy "tests_select_own" on public.tests
  for select using (auth.uid() = user_id);
create policy "tests_insert_own" on public.tests
  for insert with check (auth.uid() = user_id);
create policy "tests_delete_own" on public.tests
  for delete using (auth.uid() = user_id);

-- Test questions (vía test → user_id)
create policy "test_questions_select_own" on public.test_questions
  for select using (
    exists (select 1 from public.tests where tests.id = test_questions.test_id and tests.user_id = auth.uid())
  );
create policy "test_questions_insert_own" on public.test_questions
  for insert with check (
    exists (select 1 from public.tests where tests.id = test_questions.test_id and tests.user_id = auth.uid())
  );

-- Failed questions
create policy "failed_questions_select_own" on public.failed_questions
  for select using (auth.uid() = user_id);
create policy "failed_questions_insert_own" on public.failed_questions
  for insert with check (auth.uid() = user_id);
create policy "failed_questions_update_own" on public.failed_questions
  for update using (auth.uid() = user_id);
create policy "failed_questions_delete_own" on public.failed_questions
  for delete using (auth.uid() = user_id);

-- Permisos a nivel de tabla (necesarios además de RLS).
-- Sin estos GRANT, Postgres devuelve "permission denied" aunque las políticas
-- RLS permitan la operación. Se conceden solo los privilegios mínimos que usa
-- la app; RLS sigue limitando cada fila al usuario autenticado.
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, delete on table public.tests to authenticated;
grant select, insert on table public.test_questions to authenticated;
grant select, insert, update, delete on table public.failed_questions to authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.tests,
  public.test_questions,
  public.failed_questions
to service_role;

-- Comentarios
comment on table public.profiles is 'Perfiles de usuario autenticados';
comment on table public.tests is 'Historial de tests realizados';
comment on table public.test_questions is 'Detalle de preguntas por test';
comment on table public.failed_questions is 'Preguntas falladas pendientes de repaso';
