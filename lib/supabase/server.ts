import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { connection } from 'next/server'
import { getSupabaseEnv } from '@/lib/supabase/env'
import type { Database } from '@/types/database.types'

// 서버 컴포넌트 / Server Action / Route Handler용 Supabase 클라이언트
// 요청 간 세션이 섞이지 않도록 요청마다 새로 생성한다
export async function createClient() {
  // Supabase가 토큰 만료를 현재 시각으로 확인하므로 사전 렌더링하지 않고 실제 요청 시점까지 미룬다
  await connection()
  const cookieStore = await cookies()
  const { url, anonKey } = getSupabaseEnv()

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          )
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. 세션 갱신은 proxy가 담당하므로 무시한다
        }
      },
    },
  })
}
