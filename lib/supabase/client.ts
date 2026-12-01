import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseEnv } from '@/lib/supabase/env'
import type { Database } from '@/types/database.types'

// 클라이언트 컴포넌트용 Supabase 클라이언트
export function createClient() {
  const { url, anonKey } = getSupabaseEnv()
  return createBrowserClient<Database>(url, anonKey)
}
