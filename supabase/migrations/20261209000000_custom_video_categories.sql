-- 운동 부위(고정 enum)를 사용자가 직접 추가할 수 있는 '유형'으로 바꾼다
-- 기본 유형(가슴, 하체, 복근, 팔, 어깨, 등)은 앱 코드(lib/videos.ts)에 있고,
-- 사용자가 추가한 유형만 video_categories 테이블에 저장한다

-- 1. 사용자가 추가한 유형
create table public.video_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),

  -- 앞뒤 공백 없이 1~20자
  constraint video_categories_name_length check (char_length(name) between 1 and 20),
  constraint video_categories_name_trimmed check (name = btrim(name)),
  -- 같은 사용자가 같은 이름을 두 번 추가하지 못하게 한다
  constraint video_categories_user_name_key unique (user_id, name)
);

comment on table public.video_categories is '사용자가 직접 추가한 영상 유형';

alter table public.video_categories enable row level security;

revoke all on table public.video_categories from anon, authenticated;
grant select, insert, delete on table public.video_categories to authenticated;

create policy "video_categories_select_own" on public.video_categories
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "video_categories_insert_own" on public.video_categories
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "video_categories_delete_own" on public.video_categories
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 2. workout_videos.target_group(enum) → category(text, 유형 이름)
-- 기존 데이터는 화면에 보이던 한국어 이름으로 옮긴다
alter table public.workout_videos add column category text;

update public.workout_videos
set category = case target_group
  when 'chest' then '가슴'
  when 'leg' then '하체'
  when 'abs' then '복근'
  when 'arms' then '팔'
  when 'shoulder' then '어깨'
  when 'back' then '등'
end;

alter table public.workout_videos
  alter column category set not null,
  add constraint workout_videos_category_length
    check (char_length(category) between 1 and 20);

alter table public.workout_videos drop column target_group;
drop type public.target_group;

-- 유형별 목록 조회(필터)를 빠르게 한다
create index workout_videos_user_category_date_idx
  on public.workout_videos (user_id, category, workout_date desc);
