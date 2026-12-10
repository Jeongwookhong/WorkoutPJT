import type { Metadata } from 'next'
import { Suspense } from 'react'
import { pageMainClass, pageTitleClass } from '@/components/ui/styles'
import { NewVideoContent } from '@/components/videos/NewVideoContent'
import { NewVideoSkeleton } from '@/components/videos/VideoListSkeleton'

export const metadata: Metadata = { title: '영상추가 | WorkoutPJT' }

export default function NewVideoPage() {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>영상추가</h1>
      {/* 로그인 확인은 쿠키를 읽으므로 Suspense 안에서 한다 */}
      <Suspense fallback={<NewVideoSkeleton />}>
        <NewVideoContent />
      </Suspense>
    </main>
  )
}
