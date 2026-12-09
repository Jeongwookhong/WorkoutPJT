import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseEnv, hasSupabaseEnv } from '@/lib/supabase/env'
import type { Database } from '@/types/database.types'

// 로그인해야 볼 수 있는 경로 (하위 경로 포함)
const PROTECTED_PATHS = ['/videos', '/routine']
const AUTH_PATHS = ['/sign-in', '/sign-up']

// 로그인 상태에 맞지 않는 페이지라면 이동할 경로를 반환한다
function getRedirectPath(request: NextRequest, isSignedIn: boolean) {
  // Server Action(POST)은 액션 응답이 깨지지 않도록 이동시키지 않는다. 권한은 서버 코드에서 확인한다
  if (request.method !== 'GET' && request.method !== 'HEAD') return null

  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )

  if (isProtected && !isSignedIn) return '/sign-in'
  if (AUTH_PATHS.includes(pathname) && isSignedIn) return '/videos'
  return null
}

// 갱신된 인증 쿠키와 캐시 방지 헤더를 잃지 않도록 옮겨 담아 이동시킨다
function redirectTo(path: string, request: NextRequest, from: NextResponse) {
  const redirectResponse = NextResponse.redirect(new URL(path, request.url))
  from.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie))
  for (const name of ['cache-control', 'expires', 'pragma']) {
    const value = from.headers.get(name)
    if (value) redirectResponse.headers.set(name, value)
  }
  return redirectResponse
}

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
  const { data, error } = await supabase.auth.getClaims()
  if (error) {
    // 확인에 실패하면 로그인하지 않은 것으로 처리한다. 최종 권한 확인은 서버 코드와 RLS에서 한다
    console.error('Supabase 세션 확인 실패:', error.message)
  }

  const redirectPath = getRedirectPath(request, !error && Boolean(data))
  if (redirectPath) {
    return redirectTo(redirectPath, request, response)
  }

  return response
}
