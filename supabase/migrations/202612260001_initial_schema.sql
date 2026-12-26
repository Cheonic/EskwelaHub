create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'teacher', 'student');
create type public.student_status as enum ('active', 'inactive', 'graduated');
create type public.enrollment_status as enum ('pending', 'approved', 'rejected');
create type public.document_request_status as enum ('submitted', 'processing', 'ready', 'released', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  grade_level smallint not null check (grade_level between 1 and 12),
  adviser_id uuid references public.profiles (id) on delete set null,
  school_year text not null check (school_year ~ '^20[0-9]{2}-20[0-9]{2}$'),
  capacity smallint not null default 40 check (capacity between 1 and 100),
  created_at timestamptz not null default now(),
  unique (name, grade_level, school_year)
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  student_number text not null unique check (length(trim(student_number)) between 4 and 32),
  grade_level smallint not null check (grade_level between 1 and 12),
  section_id uuid references public.sections (id) on delete set null,
  status public.student_status not null default 'active',
  guardian_name text not null check (length(trim(guardian_name)) between 2 and 120),
  guardian_contact text not null check (length(trim(guardian_contact)) between 7 and 32),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null check (length(trim(code)) between 2 and 24),
  name text not null check (length(trim(name)) between 2 and 120),
  grade_level smallint not null check (grade_level between 1 and 12),
  created_at timestamptz not null default now(),
  unique (code, grade_level)
);

create table public.section_subjects (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  teacher_id uuid references public.profiles (id) on delete set null,
  schedule text not null default '',
  created_at timestamptz not null default now(),
  unique (section_id, subject_id)
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  school_year text not null check (school_year ~ '^20[0-9]{2}-20[0-9]{2}$'),
  status public.enrollment_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  review_note text check (review_note is null or length(review_note) <= 1000),
  unique (student_id, school_year),
  check ((status = 'pending' and reviewed_at is null) or (status <> 'pending' and reviewed_at is not null))
);

create table public.grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  quarter smallint not null check (quarter between 1 and 4),
  grade numeric(5,2) not null check (grade between 0 and 100),
  teacher_id uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, subject_id, quarter)
);

create table public.document_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  document_type text not null check (length(trim(document_type)) between 3 and 120),
  status public.document_request_status not null default 'submitted',
  requested_at timestamptz not null default now(),
  ready_at timestamptz,
  updated_at timestamptz not null default now(),
  check ((status in ('ready', 'released') and ready_at is not null) or (status not in ('ready', 'released')))
);

create index students_section_idx on public.students (section_id);
create index students_grade_status_idx on public.students (grade_level, status);
create index enrollments_status_submitted_idx on public.enrollments (status, submitted_at desc);
create index section_subjects_teacher_idx on public.section_subjects (teacher_id);
create index grades_student_quarter_idx on public.grades (student_id, quarter);
create index document_requests_status_requested_idx on public.document_requests (status, requested_at desc);

-- Row-level security is enabled before any client access. Role-aware policies
-- are added in the authentication phase; until then, client reads and writes are denied.
alter table public.profiles enable row level security;
alter table public.sections enable row level security;
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.section_subjects enable row level security;
alter table public.enrollments enable row level security;
alter table public.grades enable row level security;
alter table public.document_requests enable row level security;
