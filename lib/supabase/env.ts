// NEXT_PUBLIC_ 변수는 빌드 시 문자열로 치환되므로 process.env.KEY 형태로 직접 참조해야 한다
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const hasSupabaseEnv = Boolean(url && anonKey)

export function getSupabaseEnv() {
  if (!url || !anonKey) {
    throw new Error(
      'Supabase 환경 변수가 없습니다. .env.local에 NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_ANON_KEY를 설정하세요.',
    )
  }
  return { url, anonKey }
}
