import type { Database } from '@/types/database.types'

type Enums = Database['public']['Enums']
export type VideoPlatform = Enums['video_platform']
export type VideoStatus = Enums['video_status']
export type WorkoutVideo = Database['public']['Tables']['workout_videos']['Row']

// 화면에 보여줄 이름. 순서가 곧 드롭다운의 순서다
export const PLATFORM_LABELS: Record<VideoPlatform, string> = {
  youtube: 'YouTube',
  facebook: 'Facebook',
  instagram: 'Instagram',
}

// 모든 사용자에게 기본으로 있는 유형. 사용자가 추가한 유형은 video_categories 테이블에 있다
export const DEFAULT_CATEGORIES = ['가슴', '하체', '복근', '팔', '어깨', '등']

// DB의 video_categories_name_length, workout_videos_category_length 제약과 같은 값
export const CATEGORY_MAX_LENGTH = 20

// 기본 유형 뒤에 사용자가 추가한 유형을 붙인다 (중복 제거)
export function mergeCategories(custom: string[]) {
  return [...new Set([...DEFAULT_CATEGORIES, ...custom])]
}

// 입력한 유형 이름을 저장 형식으로 맞춘다 (앞뒤 공백 제거, 연속 공백은 하나로)
export function normalizeCategoryName(value: unknown) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

// 주소의 ?category= 값. 없거나 형식이 맞지 않으면 전체 보기(null)
export function parseCategoryFilter(value: string | string[] | undefined) {
  const name = normalizeCategoryName(Array.isArray(value) ? value[0] : value)
  return name && name.length <= CATEGORY_MAX_LENGTH ? name : null
}

// 영상의 숙련 단계. 대기(숫자가 작을수록 먼저 할 동작) → 연습중 → 루틴 순서로 넘어간다
// 순서가 곧 드롭다운의 순서다
export const STATUS_LABELS: Record<VideoStatus, string> = {
  waiting_1: '대기1',
  waiting_2: '대기2',
  waiting_3: '대기3',
  practicing: '연습중',
  routine: '루틴',
}

// 주소의 ?status= 값. 없거나 모르는 값이면 전체 보기(null)
export function parseStatusFilter(value: string | string[] | undefined) {
  const status = Array.isArray(value) ? value[0] : value
  return isOneOf(status, STATUS_LABELS) ? status : null
}

export const VIDEO_LIMITS = { url: 2048, title: 200, memo: 2000 } as const

// 목록을 한 번에 불러오는 개수. "더 보기"를 누르면 이만큼 늘어난다
export const VIDEO_PAGE_SIZE = 20
const MAX_VIDEO_LIMIT = 500

// DB의 workout_videos_url_matches_platform 제약과 같은 규칙. 저장 전에 친절한 오류를 보여주기 위해 쓴다
const PLATFORM_URL_PATTERNS: Record<VideoPlatform, RegExp> = {
  youtube: /^https?:\/\/([a-z0-9-]+\.)*(youtube\.com|youtu\.be)(\/|$)/i,
  facebook: /^https?:\/\/([a-z0-9-]+\.)*(facebook\.com|fb\.watch)(\/|$)/i,
  instagram: /^https?:\/\/([a-z0-9-]+\.)*instagram\.com(\/|$)/i,
}

export function urlMatchesPlatform(url: string, platform: VideoPlatform) {
  return PLATFORM_URL_PATTERNS[platform].test(url)
}

// 링크 주소로 플랫폼을 알아낸다. 지원하지 않는 주소면 null
export function detectPlatform(url: string): VideoPlatform | null {
  // Object.keys는 string[]을 돌려주므로, 키가 플랫폼뿐인 객체라 타입을 지정한다
  const platforms = Object.keys(PLATFORM_URL_PATTERNS) as VideoPlatform[]
  return platforms.find((platform) => urlMatchesPlatform(url, platform)) ?? null
}

// 목록 카드에서 링크를 수정할 때의 검증. 성공하면 링크에 맞는 플랫폼을 돌려준다
export function validateEditedUrl(
  url: string,
): { platform: VideoPlatform } | { error: string } {
  if (!url) return { error: '영상 링크를 입력해주세요.' }
  if (url.length > VIDEO_LIMITS.url)
    return { error: '영상 링크가 너무 깁니다.' }
  const platform = detectPlatform(url)
  if (!platform)
    return { error: 'YouTube, Facebook, Instagram 영상 링크를 입력해주세요.' }
  return { platform }
}

export function isOneOf<T extends string>(
  value: unknown,
  labels: Record<T, string>,
): value is T {
  return typeof value === 'string' && Object.hasOwn(labels, value)
}

// 등록 폼의 입력값. 실패했을 때 폼을 다시 채우는 데도 쓴다
export type VideoFormValues = Record<
  'workoutDate' | 'url' | 'platform' | 'category' | 'title' | 'memo',
  string
>

// 목록 카드에서 제목, 메모를 수정할 때의 검증. 서버와 브라우저가 같은 규칙을 쓴다
export function validateVideoDetails(title: string, memo: string) {
  if (title.length > VIDEO_LIMITS.title)
    return `제목은 ${VIDEO_LIMITS.title}자 이하로 입력해주세요.`
  if (memo.length > VIDEO_LIMITS.memo)
    return `메모는 ${VIDEO_LIMITS.memo}자 이하로 입력해주세요.`
  return null
}

// 서버와 브라우저(네트워크 오류 시) 양쪽에서 같은 방식으로 읽는다
export function readVideoFormValues(formData: FormData): VideoFormValues {
  const text = (key: keyof VideoFormValues) => {
    const value = formData.get(key)
    return typeof value === 'string' ? value.trim() : ''
  }
  return {
    workoutDate: text('workoutDate'),
    url: text('url'),
    platform: text('platform'),
    category: normalizeCategoryName(formData.get('category')),
    title: text('title'),
    memo: text('memo'),
  }
}

// 형식뿐 아니라 실제로 존재하는 날짜인지 확인한다 (2026-02-31 같은 값을 거른다)
export function isValidDateString(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [, year, month, day] = match.map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

// 주소의 ?limit= 값을 안전한 범위의 페이지 크기 배수로 바꾼다
export function parseVideoLimit(value: string | string[] | undefined) {
  const requested = Number(Array.isArray(value) ? value[0] : value)
  if (!Number.isFinite(requested) || requested <= VIDEO_PAGE_SIZE) {
    return VIDEO_PAGE_SIZE
  }
  const rounded = Math.ceil(requested / VIDEO_PAGE_SIZE) * VIDEO_PAGE_SIZE
  return Math.min(rounded, MAX_VIDEO_LIMIT)
}

const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  timeZone: 'UTC',
})
const dateWithYearFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  timeZone: 'UTC',
})

// '2026-12-07' → '12월 7일 (월)'. 올해가 아니면 연도를 붙인다
// 날짜만 있는 값이라 시간대에 따라 하루가 밀리지 않도록 UTC로 계산한다
export function formatWorkoutDate(value: string, currentYear: number) {
  const date = new Date(`${value}T00:00:00Z`)
  if (isNaN(date.getTime())) return value
  const formatter =
    date.getUTCFullYear() === currentYear
      ? dateFormatter
      : dateWithYearFormatter
  return formatter
    .formatToParts(date)
    .map(({ type, value }) => {
      // 형식에 따라 괄호가 붙기도 하고 안 붙기도 해서 직접 하나로 맞춘다
      if (type === 'weekday') return `(${value.replace(/[()]/g, '')})`
      if (type === 'literal') return value.replace(/[()]/g, '')
      return value
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}
