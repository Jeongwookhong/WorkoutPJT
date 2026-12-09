import { getCurrentUser } from '@/lib/queries/auth'
import { createClient } from '@/lib/supabase/server'
import { mergeCategories } from '@/lib/videos'

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>

type MyVideosResult =
  | { status: 'signed-out' }
  | { status: 'error'; email: string; message: string }
  | {
      status: 'ok'
      email: string
      videos: Awaited<ReturnType<typeof fetchVideos>>['data'] & object
      total: number
      categories: string[]
    }

function fetchVideos(
  supabase: SupabaseServerClient,
  limit: number,
  category: string | null,
) {
  let query = supabase.from('workout_videos').select('*', { count: 'exact' })
  if (category) query = query.eq('category', category)
  return query
    .order('workout_date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(0, limit - 1)
}

// 기본 유형 + 사용자가 추가한 유형 (RLS가 다른 사용자의 행을 걸러준다)
async function fetchCategories(supabase: SupabaseServerClient) {
  const { data, error } = await supabase
    .from('video_categories')
    .select('name')
    .order('created_at', { ascending: true })
  if (error) {
    console.error('유형 목록 조회 실패:', error.code, error.message)
    return null
  }
  return mergeCategories(data.map(({ name }) => name))
}

// 로그인한 사용자와 그 사용자의 영상 목록. 최근 운동 날짜순
// category가 있으면 그 유형의 영상만 가져온다
export async function getMyVideos(
  limit: number,
  category: string | null,
): Promise<MyVideosResult> {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    return { status: 'signed-out' }
  }

  const [videos, categories] = await Promise.all([
    fetchVideos(supabase, limit, category),
    fetchCategories(supabase),
  ])
  if (videos.error || !categories) {
    if (videos.error) {
      console.error(
        '영상 목록 조회 실패:',
        videos.error.code,
        videos.error.message,
      )
    }
    return {
      status: 'error',
      email: user.email,
      message: '영상 목록을 불러오지 못했습니다. 새로고침해주세요.',
    }
  }
  return {
    status: 'ok',
    email: user.email,
    videos: videos.data,
    total: videos.count ?? videos.data.length,
    categories,
  }
}

type NewVideoPageResult =
  | { status: 'signed-out' }
  | { status: 'ok'; email: string; categories: string[] | null }

// 영상추가 페이지에 필요한 로그인 사용자와 유형 목록
// 유형을 못 불러와도 기본 유형으로 등록할 수 있도록 categories만 null로 돌려준다
export async function getNewVideoPageData(): Promise<NewVideoPageResult> {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    return { status: 'signed-out' }
  }
  return {
    status: 'ok',
    email: user.email,
    categories: await fetchCategories(supabase),
  }
}

// 등록할 유형이 기본 유형이거나 이 사용자가 추가한 유형인지 확인한다
export async function categoryExists(
  supabase: SupabaseServerClient,
  name: string,
) {
  const categories = await fetchCategories(supabase)
  if (!categories) return null
  return categories.includes(name)
}
