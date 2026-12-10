import Link from 'next/link'
import { Suspense } from 'react'
import { NavList } from '@/components/layout/NavList'
import { StagePlates } from '@/components/ui/StagePlates'
import { getCurrentUser } from '@/lib/queries/auth'
import { hasSupabaseEnv } from '@/lib/supabase/env'

// 로그인 여부는 쿠키를 읽어야 알 수 있으므로 Suspense 안에서 확인한다
// Supabase 설정이 없으면(로컬에서 .env 없이 실행) 확인할 수 없으므로 비로그인 메뉴를 보여준다
async function AuthAwareNavList() {
  if (!hasSupabaseEnv) return <NavList isSignedIn={false} />
  const user = await getCurrentUser()
  return <NavList isSignedIn={Boolean(user)} />
}

export function Header() {
  return (
    <header className="sticky top-0 z-10 bg-header text-on-header">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-stretch justify-between pl-4 sm:h-16 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-1.5 self-center rounded font-display text-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-practice"
        >
          {/* 로고: 다 끼운 바벨 (루틴 단계와 같은 그림) */}
          <StagePlates status="routine" className="text-on-header" />
          {/* 좁은 휴대폰 화면에서는 메뉴가 잘리지 않도록 로고 그림만 보여준다 */}
          <span className="max-sm:sr-only">WorkoutPJT</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex">
          {/* 확인 전에는 로그인 메뉴를 숨겨, 로그인한 사용자에게 잠깐 보였다 사라지지 않게 한다 */}
          <Suspense fallback={<NavList isSignedIn />}>
            <AuthAwareNavList />
          </Suspense>
        </nav>
      </div>
    </header>
  )
}
