import type { Metadata } from 'next'
import { Suspense } from 'react'
import { pageMainClass, pageTitleClass } from '@/components/ui/styles'
import { VideoListContent } from '@/components/videos/VideoListContent'
import { VideoListSkeleton } from '@/components/videos/VideoListSkeleton'
import {
  parseCategoryFilter,
  parseStatusFilter,
  parseVideoLimit,
} from '@/lib/videos'

export const metadata: Metadata = { title: '영상보기 | WorkoutPJT' }

// 주소의 값은 요청 시점에만 알 수 있으므로 Suspense 안에서 읽는다
async function VideoListData({
  searchParams,
}: Pick<PageProps<'/videos'>, 'searchParams'>) {
  const { limit, category, status } = await searchParams
  return (
    <VideoListContent
      limit={parseVideoLimit(limit)}
      filters={{
        category: parseCategoryFilter(category),
        status: parseStatusFilter(status),
      }}
    />
  )
}

export default function VideosPage({ searchParams }: PageProps<'/videos'>) {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>영상보기</h1>
      <Suspense fallback={<VideoListSkeleton />}>
        <VideoListData searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
