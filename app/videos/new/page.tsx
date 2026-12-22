import type { Metadata } from 'next'
import { Suspense } from 'react'
import { pageMainClass, pageTitleClass } from '@/components/ui/styles'
import { NewVideoContent } from '@/components/videos/NewVideoContent'
import { NewVideoSkeleton } from '@/components/videos/VideoListSkeleton'

export const metadata: Metadata = { title: '영상추가 | WorkoutPJT' }

export default function NewVideoPage({
  searchParams,
}: PageProps<'/videos/new'>) {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>영상추가</h1>
      {/* 로그인 확인(쿠키)과 공유받은 링크(주소 값)는 요청 시점 데이터라 Suspense 안에서 읽는다 */}
      <Suspense fallback={<NewVideoSkeleton />}>
        <NewVideoContent searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
