'use client'

import { pageMainClass, pageTitleClass } from '@/components/ui/styles'
import { VideoPageError } from '@/components/videos/VideoPageError'

// /routine에서 잡지 못한 오류를 처리한다
export default function Error(props: { error: unknown; retry: () => void }) {
  return (
    <main className={pageMainClass}>
      <h1 className={pageTitleClass}>오늘의 루틴</h1>
      <VideoPageError {...props} />
    </main>
  )
}
