'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavItem = { href: string; label: string; guestOnly?: boolean }

// 아직 없는 페이지로 연결되지 않도록 실제로 존재하는 위치만 넣는다
// guestOnly 메뉴는 로그인하지 않았을 때만 보여준다 (로그인 상태에서 눌러도 proxy가 /videos로 보낸다)
// 홈은 왼쪽 로고로 갈 수 있어, 좁은 휴대폰 화면을 위해 메뉴에서 뺀다
const navItems: NavItem[] = [
  { href: '/sign-up', label: '회원가입', guestOnly: true },
  { href: '/sign-in', label: '로그인', guestOnly: true },
  { href: '/videos/new', label: '영상추가' },
  { href: '/videos', label: '영상보기' },
  { href: '/routine', label: '루틴' },
]

// 지금 보고 있는 메뉴인지. /videos/new에서 영상보기(/videos)까지 켜지지 않도록 정확히 비교한다
function isCurrent(pathname: string, href: string) {
  return pathname === href
}

export function NavList({ isSignedIn }: { isSignedIn: boolean }) {
  const pathname = usePathname()
  const items = navItems.filter((item) => !(isSignedIn && item.guestOnly))

  return (
    <ul className="flex items-stretch text-sm font-semibold">
      {items.map(({ href, label }) => {
        const current = isCurrent(pathname, href)
        return (
          <li key={href} className="flex">
            <Link
              href={href}
              aria-current={current ? 'page' : undefined}
              // 지금 페이지는 아래에 노란 원판 색 막대로 표시한다
              className={`relative flex items-center px-2.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-practice sm:px-4 ${
                current
                  ? 'text-on-header after:absolute after:inset-x-2.5 after:bottom-0 after:h-1 after:rounded-t-sm after:bg-practice sm:after:inset-x-4'
                  : 'text-on-header/65 hover:text-on-header'
              }`}
            >
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
