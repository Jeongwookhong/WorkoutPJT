import { Suspense } from 'react'
import { HomeContent } from '@/components/home/HomeContent'
import { pageMainClass } from '@/components/ui/styles'

// 로그인 확인은 쿠키를 읽으므로 Suspense 안에서 한다
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className={pageMainClass}>
          <div
            aria-busy="true"
            aria-label="불러오는 중"
            className="animate-pulse space-y-4"
          >
            <div className="h-12 w-56 rounded-md bg-foreground/10" />
            <div className="h-11 w-full rounded-md bg-foreground/10" />
            <div className="h-28 rounded-lg bg-foreground/5" />
          </div>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  )
}
