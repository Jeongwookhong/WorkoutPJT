import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseEnv, hasSupabaseEnv } from '@/lib/supabase/env'
import type { Database } from '@/types/database.types'

// 요청마다 Supabase 세션을 확인하고, 만료되었으면 갱신된 쿠키를 응답에 싣는다
export async function updateSession(request: NextRequest) {
  // 로컬에서 키를 설정하기 전에도 화면 개발은 할 수 있게 한다 (프로덕션에서는 아래에서 오류 발생)
  if (!hasSupabaseEnv && process.env.NODE_ENV === 'development') {
    return NextResponse.next({ request })
  }

  let response = NextResponse.next({ request })
  const { url, anonKey } = getSupabaseEnv()

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        )
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        )
        // 인증 쿠키가 담긴 응답이 CDN에 캐시되지 않도록 한다
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value),
        )
      },
    },
  })

  // 토큰 검증과 갱신을 유발하는 호출이므로 제거하지 않는다
  const { error } = await supabase.auth.getClaims()
  if (error) {
    // 페이지 렌더링까지 막지 않는다. 실제 권한 확인은 서버 코드와 RLS에서 한다
    console.error('Supabase 세션 확인 실패:', error.message)
  }

  return response
}
