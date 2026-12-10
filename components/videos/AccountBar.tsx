import { quietButtonClass } from '@/components/ui/styles'
import { signOut } from '@/lib/actions/auth'

// 로그인한 이메일과 로그아웃 버튼. 영상 페이지 상단에 공통으로 보여준다
export function AccountBar({ email }: { email: string }) {
  return (
    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
      <p className="min-w-0 truncate text-sm text-muted">{email}</p>
      <form action={signOut}>
        <button type="submit" className={`${quietButtonClass} -mr-3`}>
          로그아웃
        </button>
      </form>
    </div>
  )
}
