'use client'

import { DashboardError } from '@/components/dashboard/DashboardError'

export default function Error(props: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
      <DashboardError {...props} />
    </main>
  )
}
