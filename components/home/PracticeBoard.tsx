import Link from 'next/link'
import {
  pageMainClass,
  pageTitleClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/ui/styles'
import { VideoPlayer } from '@/components/videos/VideoPlayer'
import { getVideoEmbed } from '@/lib/embed'
import type { WorkoutVideo } from '@/lib/videos'

type Props = { videos: WorkoutVideo[] | null }

// 로그인한 사용자의 홈. 헬스장에서 앱을 열면 지금 연습할 동작이 바로 보이게 한다
// videos가 null이면 조회에 실패한 것
export function PracticeBoard({ videos }: Props) {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>
        지금 연습중
        {videos && videos.length > 0 && (
          <span className="ml-3 align-middle text-2xl text-muted">
            {videos.length}
          </span>
        )}
      </h1>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
        <Link href="/routine" className={primaryButtonClass}>
          오늘의 루틴 만들기
        </Link>
        <Link href="/videos/new" className={secondaryButtonClass}>
          영상 추가
        </Link>
      </div>

      {videos === null ? (
        <p role="alert" className="mt-8 text-danger">
          연습중인 영상을 불러오지 못했습니다. 새로고침해주세요.
        </p>
      ) : videos.length === 0 ? (
        <div className="mt-8 rounded-lg border-2 border-dashed border-border p-6">
          <p className="font-semibold">연습중인 동작이 없습니다.</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            대기 중인 영상 하나를 연습중으로 바꾸면 여기에 나타나고, 루틴을 만들
            때 기술 연습으로 들어갑니다.
          </p>
          <Link
            href="/videos?status=waiting_1"
            className={`${secondaryButtonClass} mt-4`}
          >
            대기1 영상 보기
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {videos.map((video) => {
            const label = video.title || video.url
            const embed = getVideoEmbed(video.url, video.platform)
            return (
              <li
                key={video.id}
                // 왼쪽 노란 띠: 연습중 표시 (영상보기 목록과 같은 표시)
                className="rounded-lg border-l-[6px] border-practice bg-surface p-4 sm:p-5"
              >
                <p className="text-xs font-semibold text-muted">
                  {video.category}
                </p>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block text-lg leading-snug font-semibold underline-offset-4 hover:underline"
                >
                  {label}
                </a>
                {video.memo && (
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-muted">
                    {video.memo}
                  </p>
                )}
                {embed && (
                  <VideoPlayer
                    embed={embed}
                    label={label}
                    url={video.url}
                    platform={video.platform}
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
