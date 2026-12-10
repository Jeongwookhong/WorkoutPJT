import Link from 'next/link'
import { Suspense } from 'react'
import { getCurrentUser } from '@/lib/queries/auth'
import { hasSupabaseEnv } from '@/lib/supabase/env'

type NavItem = { href: string; label: string; guestOnly?: boolean }

// 아직 없는 페이지로 연결되지 않도록 실제로 존재하는 위치만 넣는다
// guestOnly 메뉴는 로그인하지 않았을 때만 보여준다 (로그인 상태에서 눌러도 proxy가 /videos로 보낸다)
const navItems: NavItem[] = [
  { href: '/', label: '홈' },
  { href: '/sign-up', label: '회원가입', guestOnly: true },
  { href: '/sign-in', label: '로그인', guestOnly: true },
  { href: '/videos/new', label: '영상추가' },
  { href: '/videos', label: '영상보기' },
  { href: '/routine', label: '루틴' },
]

function NavList({ isSignedIn }: { isSignedIn: boolean }) {
  const items = navItems.filter((item) => !(isSignedIn && item.guestOnly))
  return (
    <ul className="flex items-center text-sm font-medium sm:gap-1">
      {items.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            className="block rounded-lg px-2 py-2.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:px-3"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

// 로그인 여부는 쿠키를 읽어야 알 수 있으므로 Suspense 안에서 확인한다
// Supabase 설정이 없으면(로컬에서 .env 없이 실행) 확인할 수 없으므로 비로그인 메뉴를 보여준다
async function AuthAwareNavList() {
  if (!hasSupabaseEnv) return <NavList isSignedIn={false} />
  const user = await getCurrentUser()
  return <NavList isSignedIn={Boolean(user)} />
}

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-foreground/10 bg-header">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="rounded text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Workout<span className="text-accent">PJT</span>
        </Link>
        <nav aria-label="주요 메뉴">
          {/* 확인 전에는 로그인 메뉴를 숨겨, 로그인한 사용자에게 잠깐 보였다 사라지지 않게 한다 */}
          <Suspense fallback={<NavList isSignedIn />}>
            <AuthAwareNavList />
          </Suspense>
        </nav>
      </div>
    </header>
  )
}
