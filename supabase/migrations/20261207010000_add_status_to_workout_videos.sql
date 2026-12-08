-- 영상 시청 상태를 저장하는 컬럼 추가 (목록의 드롭다운에서 변경)
create type public.video_status as enum ('to_watch', 'in_progress', 'done');

alter table public.workout_videos
  add column status public.video_status not null default 'to_watch';
