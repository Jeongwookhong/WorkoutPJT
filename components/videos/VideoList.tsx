import { DeleteVideoButton } from '@/components/videos/DeleteVideoButton'
import { EditableVideoDetails } from '@/components/videos/EditableVideoDetails'
import { VideoPlayer } from '@/components/videos/VideoPlayer'
import { VideoStatusSelect } from '@/components/videos/VideoStatusSelect'
import {
  formatWorkoutDate,
  PLATFORM_LABELS,
  type WorkoutVideo,
} from '@/lib/videos'
import { getVideoEmbed } from '@/lib/embed'

type Props = {
  videos: WorkoutVideo[]
  currentYear: number
  emptyMessage: string
}

export function VideoList({ videos, currentYear, emptyMessage }: Props) {
  if (videos.length === 0) {
    return (
      <p className="rounded-lg border-2 border-dashed border-border p-8 text-center text-muted">
        {emptyMessage}
      </p>
    )
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
      {videos.map((video) => {
        const label = video.title || video.url
        const embed = getVideoEmbed(video.url, video.platform)
        return (
          <li
            key={video.id}
            // 연습중인 영상은 왼쪽 노란 띠로 표시해 스크롤하면서도 눈에 띄게 한다
            className={`border-l-[6px] p-4 sm:p-5 ${
              video.status === 'practicing'
                ? 'border-practice'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <VideoStatusSelect
                id={video.id}
                status={video.status}
                label={label}
              />
              <span className="truncate text-sm font-semibold">
                {video.category}
              </span>
            </div>
            <div className="min-w-0">
              <EditableVideoDetails
                id={video.id}
                url={video.url}
                title={video.title}
                memo={video.memo}
              >
                {embed && (
                  <VideoPlayer
                    embed={embed}
                    label={label}
                    url={video.url}
                    platform={video.platform}
                  />
                )}
              </EditableVideoDetails>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="flex flex-wrap gap-x-3 text-xs text-muted">
                <time dateTime={video.workout_date}>
                  {formatWorkoutDate(video.workout_date, currentYear)}
                </time>
                <span>{PLATFORM_LABELS[video.platform]}</span>
              </p>
              <DeleteVideoButton id={video.id} label={label} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
