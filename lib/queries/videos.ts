import { getCurrentUser } from '@/lib/queries/auth'
import { createClient } from '@/lib/supabase/server'

type MyVideosResult =
  | { status: 'signed-out' }
  | { status: 'error'; email: string; message: string }
  | {
      status: 'ok'
      email: string
      videos: Awaited<ReturnType<typeof fetchVideos>>['data'] & object
      total: number
    }

function fetchVideos(
  supabase: Awaited<ReturnType<typeof createClient>>,
  limit: number,
) {
  return supabase
    .from('workout_videos')
    .select('*', { count: 'exact' })
    .order('workout_date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(0, limit - 1)
}

// 로그인한 사용자와 그 사용자의 영상 목록 (RLS가 다른 사용자의 행을 걸러준다). 최근 운동 날짜순
export async function getMyVideos(limit: number): Promise<MyVideosResult> {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    return { status: 'signed-out' }
  }

  const { data, error, count } = await fetchVideos(supabase, limit)
  if (error) {
    console.error('영상 목록 조회 실패:', error.code, error.message)
    return {
      status: 'error',
      email: user.email,
      message: '영상 목록을 불러오지 못했습니다. 새로고침해주세요.',
    }
  }
  return {
    status: 'ok',
    email: user.email,
    videos: data,
    total: count ?? data.length,
  }
}
