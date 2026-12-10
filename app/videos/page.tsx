import type { Metadata } from 'next'
import { Suspense } from 'react'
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
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">영상보기</h1>
      <Suspense fallback={<VideoListSkeleton />}>
        <VideoListData searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
