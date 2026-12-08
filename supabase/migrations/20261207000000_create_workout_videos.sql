-- 운동 영상 저장 테이블: 날짜, 영상 링크, 플랫폼, 운동 부위를 사용자별로 저장한다

-- 1. 선택지 타입 (허용된 값만 저장되도록 enum 사용, 값 추가는 alter type ... add value로 가능)
create type public.video_platform as enum ('youtube', 'facebook', 'instagram');

create type public.target_group as enum (
  'chest',
  'leg',
  'abs',
  'arms',
  'shoulder',
  'back'
);

-- 2. 테이블
create table public.workout_videos (
  id uuid primary key default gen_random_uuid(),
  -- 데이터 소유자: 저장할 때 로그인한 사용자의 ID가 자동으로 들어간다
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  workout_date date not null default current_date,
  url text not null,
  platform public.video_platform not null,
  target_group public.target_group not null,
  -- 목록에서 알아보기 쉽도록 선택 입력
  title text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint workout_videos_url_length check (char_length(url) <= 2048),
  constraint workout_videos_title_length check (char_length(title) <= 200),
  constraint workout_videos_memo_length check (char_length(memo) <= 2000),
  -- 선택한 플랫폼과 링크 주소가 일치하는지 확인한다 (www., m. 같은 하위 도메인 허용)
  constraint workout_videos_url_matches_platform check (
    case platform
      when 'youtube' then
        url ~* '^https?://([a-z0-9-]+\.)*(youtube\.com|youtu\.be)(/|$)'
      when 'facebook' then
        url ~* '^https?://([a-z0-9-]+\.)*(facebook\.com|fb\.watch)(/|$)'
      when 'instagram' then
        url ~* '^https?://([a-z0-9-]+\.)*instagram\.com(/|$)'
    end
  )
);

comment on table public.workout_videos is '사용자별 운동 영상 저장 목록';

-- 내 목록을 날짜순으로 조회하는 쿼리와 RLS 조건(user_id)을 빠르게 한다
create index workout_videos_user_date_idx
  on public.workout_videos (user_id, workout_date desc);

-- 3. 수정 시각 자동 갱신
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger workout_videos_set_updated_at
  before update on public.workout_videos
  for each row execute function public.set_updated_at();

-- 4. RLS: 로그인한 사용자는 자기 데이터만 조회, 추가, 수정, 삭제할 수 있다
alter table public.workout_videos enable row level security;

-- 비로그인 사용자는 차단하고, 로그인 사용자에게 필요한 권한만 준다
revoke all on table public.workout_videos from anon, authenticated;
grant select, insert, update, delete on table public.workout_videos to authenticated;

create policy "workout_videos_select_own" on public.workout_videos
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "workout_videos_insert_own" on public.workout_videos
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- with check: 소유자를 다른 사용자로 바꾸는 수정도 막는다
create policy "workout_videos_update_own" on public.workout_videos
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "workout_videos_delete_own" on public.workout_videos
  for delete to authenticated
  using ((select auth.uid()) = user_id);
