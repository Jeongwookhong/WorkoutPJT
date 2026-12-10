-- 영상 상태(볼 예정 / 진행 중 / 완료)를 숙련 단계(대기1~3 / 연습중 / 루틴)로 바꾼다
-- 대기: 나중에 넘어갈 동작 (숫자가 작을수록 먼저), 연습중: 지금 익히는 동작, 루틴: 익숙해져 루틴에 넣는 동작
-- enum 값은 지울 수 없으므로 새 타입을 만들어 바꾸고 기존 타입은 지운다

alter type public.video_status rename to video_status_old;

create type public.video_status as enum (
  'waiting_1',
  'waiting_2',
  'waiting_3',
  'practicing',
  'routine'
);

-- 기본값이 옛 타입을 참조하고 있어 먼저 지운 뒤 타입을 바꾼다
alter table public.workout_videos alter column status drop default;

-- 기존 데이터: 볼 예정 → 대기1, 진행 중 → 연습중, 완료 → 루틴
alter table public.workout_videos
  alter column status type public.video_status
  using (
    case status::text
      when 'to_watch' then 'waiting_1'
      when 'in_progress' then 'practicing'
      when 'done' then 'routine'
    end
  )::public.video_status;

alter table public.workout_videos
  alter column status set default 'waiting_1';

drop type public.video_status_old;

-- 루틴 후보(연습중 / 루틴 영상)와 단계별 목록을 빠르게 조회한다
create index workout_videos_user_status_idx
  on public.workout_videos (user_id, status);
