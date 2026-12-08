import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'

// 서명이 검증된 토큰에서 현재 사용자를 읽는다. 로그인하지 않았으면 null을 반환한다
// 이미 만든 클라이언트가 있으면 넘겨받아 재사용한다
export async function getCurrentUser(client?: SupabaseClient<Database>) {
  const supabase = client ?? (await createClient())
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data) {
    return null
  }
  return { id: data.claims.sub, email: data.claims.email ?? '' }
}
