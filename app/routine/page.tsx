import type { Metadata } from 'next'
import { Suspense } from 'react'
import { pageMainClass, pageTitleClass } from '@/components/ui/styles'
import { RoutineContent } from '@/components/routine/RoutineContent'
import { NewVideoSkeleton } from '@/components/videos/VideoListSkeleton'

export const metadata: Metadata = { title: '오늘의 루틴 | WorkoutPJT' }

export default function RoutinePage() {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>오늘의 루틴</h1>
      <p className="mt-2 text-sm text-muted">
        오늘 운동할 부위를 고르면 저장한 영상으로 AI가 루틴을 짜 드립니다.
      </p>
      {/* 로그인 확인은 쿠키를 읽으므로 Suspense 안에서 한다 */}
      <Suspense fallback={<NewVideoSkeleton />}>
        <RoutineContent />
      </Suspense>
    </main>
  )
}
