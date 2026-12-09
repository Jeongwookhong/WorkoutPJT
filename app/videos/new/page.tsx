import type { Metadata } from 'next'
import { Suspense } from 'react'
import { NewVideoContent } from '@/components/videos/NewVideoContent'
import { NewVideoSkeleton } from '@/components/videos/VideoListSkeleton'

export const metadata: Metadata = { title: '영상추가 | WorkoutPJT' }

export default function NewVideoPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">영상추가</h1>
      {/* 로그인 확인은 쿠키를 읽으므로 Suspense 안에서 한다 */}
      <Suspense fallback={<NewVideoSkeleton />}>
        <NewVideoContent />
      </Suspense>
    </main>
  )
}
