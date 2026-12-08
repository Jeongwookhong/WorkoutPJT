import { DeleteVideoButton } from '@/components/videos/DeleteVideoButton'
import { VideoStatusSelect } from '@/components/videos/VideoStatusSelect'
import {
  formatWorkoutDate,
  PLATFORM_LABELS,
  TARGET_GROUP_LABELS,
  type WorkoutVideo,
} from '@/lib/videos'

type Props = { videos: WorkoutVideo[]; currentYear: number }

export function VideoList({ videos, currentYear }: Props) {
  if (videos.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-foreground/20 p-8 text-center text-muted">
        아직 등록한 영상이 없습니다. 위에서 첫 영상을 등록해보세요.
      </p>
    )
  }

  return (
    <ul className="divide-y divide-foreground/10 rounded-2xl border border-foreground/10">
      {videos.map((video) => {
        const label = video.title || video.url
        return (
          <li
            key={video.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <time dateTime={video.workout_date} className="text-muted">
                  {formatWorkoutDate(video.workout_date, currentYear)}
                </time>
                <span className="rounded-full bg-foreground/5 px-2 py-0.5">
                  {PLATFORM_LABELS[video.platform]}
                </span>
                <span className="rounded-full bg-accent/10 px-2 py-0.5 text-accent">
                  {TARGET_GROUP_LABELS[video.target_group]}
                </span>
              </div>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 block truncate font-medium underline-offset-4 hover:underline"
              >
                {label}
              </a>
              {video.memo && (
                <p className="mt-1 text-sm break-words whitespace-pre-line text-muted">
                  {video.memo}
                </p>
              )}
            </div>
            <div className="flex items-start justify-between gap-2 sm:justify-end">
              <VideoStatusSelect
                id={video.id}
                status={video.status}
                label={label}
              />
              <DeleteVideoButton id={video.id} label={label} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
