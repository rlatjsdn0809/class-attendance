-- 우리 반 출석부: DB 설계
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 Run을 한 번 누른다.

-- 학생 (학생 1명 : 출석 기록 여러 개)
create table public.students (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(name) between 1 and 20),
  created_at timestamptz not null default now()
);

-- 출석 기록 (학생 한 명은 하루에 기록 하나)
create table public.attendance (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.students(id) on delete cascade,
  date date not null,
  status text not null check (status in ('출석', '지각', '결석')),
  note text check (char_length(note) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, date)
);

create index attendance_date_idx on public.attendance (date);

-- 출석 상태를 바꾸면 수정 시각 자동 갱신
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger attendance_set_updated_at
  before update on public.attendance
  for each row execute function public.set_updated_at();

-- 접근 제한: RLS를 켜고 정책은 만들지 않는다.
-- → 브라우저용 공개 키(anon/publishable)로는 읽기·쓰기가 모두 막히고,
--   Vercel 서버 환경변수에 둔 비밀 키(secret)만 API를 통해 DB에 접근할 수 있다.
alter table public.students enable row level security;
alter table public.attendance enable row level security;
