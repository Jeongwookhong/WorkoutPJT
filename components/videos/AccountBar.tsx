import { signOut } from '@/lib/actions/auth'

// 로그인한 이메일과 로그아웃 버튼. 영상 페이지 상단에 공통으로 보여준다
export function AccountBar({ email }: { email: string }) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">{email}</p>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-lg border border-foreground/20 px-3 py-2 text-sm font-medium transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent"
        >
          로그아웃
        </button>
      </form>
    </div>
  )
}
