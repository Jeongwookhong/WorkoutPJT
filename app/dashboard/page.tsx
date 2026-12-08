import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DashboardContent } from '@/components/dashboard/DashboardContent'
import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton'
import { parseVideoLimit } from '@/lib/videos'

export const metadata: Metadata = { title: '대시보드 | WorkoutPJT' }

// 주소의 값은 요청 시점에만 알 수 있으므로 Suspense 안에서 읽는다
async function DashboardData({
  searchParams,
}: Pick<PageProps<'/dashboard'>, 'searchParams'>) {
  const { limit } = await searchParams
  return <DashboardContent limit={parseVideoLimit(limit)} />
}

export default function DashboardPage({
  searchParams,
}: PageProps<'/dashboard'>) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
