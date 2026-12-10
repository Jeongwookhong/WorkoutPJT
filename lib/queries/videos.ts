import { getVideoKey } from '@/lib/embed'
import { getCurrentUser } from '@/lib/queries/auth'
import { hasSupabaseEnv } from '@/lib/supabase/env'
import { createClient } from '@/lib/supabase/server'
import {
  PRACTICE_CANDIDATE_LIMIT,
  ROUTINE_CANDIDATE_LIMIT,
} from '@/lib/routine'
import {
  DEFAULT_CATEGORIES,
  mergeCategories,
  type VideoStatus,
} from '@/lib/videos'

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>

// 영상보기 목록의 필터. null이면 거르지 않는다
export type VideoListFilters = {
  category: string | null
  status: VideoStatus | null
}

type MyVideosResult =
  | { status: 'signed-out' }
  | { status: 'error'; email: string; message: string }
  | {
      status: 'ok'
      email: string
      videos: Awaited<ReturnType<typeof fetchVideos>>['data'] & object
      total: number
      categories: string[]
      // 추가한 유형을 못 불러와 기본 유형만 보여주는 경우 true
      categoriesFailed: boolean
    }

function fetchVideos(
  supabase: SupabaseServerClient,
  limit: number,
  { category, status }: VideoListFilters,
) {
  let query = supabase.from('workout_videos').select('*', { count: 'exact' })
  if (category) query = query.eq('category', category)
  if (status) query = query.eq('status', status)
  return query
    .order('workout_date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(0, limit - 1)
}

// 기본 유형 + 사용자가 추가한 유형 (RLS가 다른 사용자의 행을 걸러준다). 실패하면 null
export async function fetchCategories(supabase: SupabaseServerClient) {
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
// 필터에 유형이나 단계가 있으면 그 영상만 가져온다
export async function getMyVideos(
  limit: number,
  filters: VideoListFilters,
): Promise<MyVideosResult> {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    return { status: 'signed-out' }
  }

  const [videos, categories] = await Promise.all([
    fetchVideos(supabase, limit, filters),
    fetchCategories(supabase),
  ])
  // 유형 목록은 필터에만 쓰이므로, 실패해도 영상 목록은 보여주고 기본 유형으로 대신한다
  if (videos.error) {
    console.error(
      '영상 목록 조회 실패:',
      videos.error.code,
      videos.error.message,
    )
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
    categories: categories ?? DEFAULT_CATEGORIES,
    categoriesFailed: !categories,
  }
}

// 홈에 보여줄 '연습중' 영상 최대 개수
const HOME_PRACTICE_LIMIT = 20

type HomeResult =
  | { status: 'signed-out' }
  | { status: 'error' }
  | {
      status: 'ok'
      practicing: Awaited<ReturnType<typeof fetchPracticing>>['data'] & object
    }

function fetchPracticing(supabase: SupabaseServerClient) {
  return supabase
    .from('workout_videos')
    .select('*')
    .eq('status', 'practicing')
    .order('updated_at', { ascending: false })
    .limit(HOME_PRACTICE_LIMIT)
}

// 홈 화면: 로그인했으면 지금 연습중인 영상 (최근에 수정한 순)
// Supabase 설정이 없는 로컬 환경에서는 로그인 전 화면을 보여준다
export async function getHomeData(): Promise<HomeResult> {
  if (!hasSupabaseEnv) return { status: 'signed-out' }
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) return { status: 'signed-out' }

  const { data, error } = await fetchPracticing(supabase)
  if (error) {
    console.error('연습중 영상 조회 실패:', error.code, error.message)
    return { status: 'error' }
  }
  return { status: 'ok', practicing: data }
}

type CategoryPageResult =
  | { status: 'signed-out' }
  | { status: 'ok'; email: string; categories: string[] | null }

// 영상추가, 루틴 페이지에 필요한 로그인 사용자와 유형 목록
// 유형을 못 불러와도 기본 유형으로 쓸 수 있도록 categories만 null로 돌려준다
export async function getCategoryPageData(): Promise<CategoryPageResult> {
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

// 루틴 후보
// 1. '루틴' 단계 영상: 고른 유형마다 최근 영상을 나눠서 가져온다 (합쳐서 최대 ROUTINE_CANDIDATE_LIMIT개)
//    한 번에 최신순으로 자르면 영상이 많은 유형이 자리를 다 차지해 다른 유형이 빠질 수 있다
// 2. '연습중' 영상: includePractice면 유형과 상관없이 최근에 수정한 순으로 가져온다
// 두 조건은 단계가 달라 같은 영상이 두 번 나오지 않는다
export async function getRoutineCandidates(
  supabase: SupabaseServerClient,
  categories: string[],
  includePractice: boolean,
) {
  const perCategory = Math.max(
    1,
    Math.floor(ROUTINE_CANDIDATE_LIMIT / categories.length),
  )
  const routineQueries = categories.map((category) =>
    supabase
      .from('workout_videos')
      .select('*')
      .eq('status', 'routine')
      .eq('category', category)
      .order('workout_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(perCategory),
  )
  const practiceQuery = supabase
    .from('workout_videos')
    .select('*')
    .eq('status', 'practicing')
    .order('updated_at', { ascending: false })
    .limit(PRACTICE_CANDIDATE_LIMIT)

  const results = await Promise.all(
    includePractice ? [...routineQueries, practiceQuery] : routineQueries,
  )

  const failed = results.find(({ error }) => error)
  if (failed?.error) {
    console.error(
      '루틴 후보 조회 실패:',
      failed.error.code,
      failed.error.message,
    )
    return null
  }
  return results.flatMap(({ data }) => data ?? [])
}

export type SavedVideoMatch = {
  id: string
  title: string | null
  url: string
  category: string
  workout_date: string
}

// 이 링크와 같은 영상을 이미 저장했는지 찾는다. 없으면 null, 조회 실패면 'error'
// 링크 모양이 달라도 같은 영상을 찾도록, DB 값이 아니라 getVideoKey로 만든 키를 비교한다
export async function findMyVideoByUrl(
  supabase: SupabaseServerClient,
  url: string,
): Promise<SavedVideoMatch | null | 'error'> {
  const key = getVideoKey(url)
  if (!key) return null

  // 혼자 쓰는 앱이라 저장한 영상 수가 많지 않아, 링크만 가져와 앱에서 비교한다
  const { data, error } = await supabase
    .from('workout_videos')
    .select('id, title, url, category, workout_date')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('중복 영상 조회 실패:', error.code, error.message)
    return 'error'
  }
  return data.find((video) => getVideoKey(video.url) === key) ?? null
}
