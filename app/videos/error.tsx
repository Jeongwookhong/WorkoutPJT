'use client'

import { pageMainClass, pageTitleClass } from '@/components/ui/styles'
import { VideoPageError } from '@/components/videos/VideoPageError'

// /videos와 /videos/new에서 잡지 못한 오류를 처리한다
export default function Error(props: { error: unknown; retry: () => void }) {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>운동 영상</h1>
      <VideoPageError {...props} />
    </main>
  )
}
