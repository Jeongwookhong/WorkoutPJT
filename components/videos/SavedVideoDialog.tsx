'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { formatWorkoutDate } from '@/lib/videos'
import type { SavedVideoMatch } from '@/lib/queries/videos'

type Props = { video: SavedVideoMatch | null; onClose: () => void }

// 입력한 링크가 이미 저장된 영상일 때 띄우는 팝업
// 브라우저 alert 대신 <dialog>를 써서 화면 흐름을 막지 않고, Esc나 버튼으로 닫을 수 있게 한다
export function SavedVideoDialog({ video, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (video && !dialog.open) dialog.showModal()
    if (!video && dialog.open) dialog.close()
  }, [video])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // 바깥 어두운 영역을 눌러도 닫히게 한다
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close()
      }}
      aria-labelledby="saved-video-title"
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl bg-background p-0 text-foreground backdrop:bg-black/50"
    >
      {video && (
        <div className="p-6">
          <h2 id="saved-video-title" className="text-lg font-bold">
            저장된 영상
          </h2>
          <p className="mt-2 text-sm text-muted">
            이 링크는 이미 저장되어 있습니다.
          </p>
          <div className="mt-4 rounded-xl bg-foreground/5 p-3 text-sm">
            <p className="truncate font-medium">{video.title || video.url}</p>
            <p className="mt-1 text-xs text-muted">
              {video.category} ·{' '}
              {formatWorkoutDate(
                video.workout_date,
                new Date().getUTCFullYear(),
              )}{' '}
              저장
            </p>
          </div>
          <div className="mt-5 flex gap-2">
            <Link
              href={`/videos?category=${encodeURIComponent(video.category)}`}
              className="flex-1 rounded-lg border border-foreground/20 px-3 py-2.5 text-center text-sm font-medium transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent"
            >
              영상보기로 이동
            </Link>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="flex-1 rounded-lg bg-accent px-3 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
