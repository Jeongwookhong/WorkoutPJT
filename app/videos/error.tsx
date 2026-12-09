'use client'

import { VideoPageError } from '@/components/videos/VideoPageError'

// /videos와 /videos/new에서 잡지 못한 오류를 처리한다
export default function Error(props: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">운동 영상</h1>
      <VideoPageError {...props} />
    </main>
  )
}
