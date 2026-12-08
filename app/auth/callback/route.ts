import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Google 로그인 후 돌아오는 주소. 받은 code를 세션으로 교환해 로그인을 완료한다
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    console.error('OAuth 코드 교환 실패:', error.message)
  }

  // 사용자가 취소했거나 code가 유효하지 않은 경우
  return NextResponse.redirect(new URL('/sign-in?error=oauth', request.url))
}
