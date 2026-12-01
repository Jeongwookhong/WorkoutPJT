import Link from 'next/link'

// 아직 없는 페이지로 연결되지 않도록 실제로 존재하는 위치만 넣는다
const navItems = [
  { href: '/', label: '홈' },
  { href: '/#about', label: '소개' },
]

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
          <ul className="flex items-center gap-1 text-sm font-medium">
            {navItems.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block rounded-lg px-3 py-2.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
