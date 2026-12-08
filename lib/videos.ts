import type { Database } from '@/types/database.types'

type Enums = Database['public']['Enums']
export type VideoPlatform = Enums['video_platform']
export type TargetGroup = Enums['target_group']
export type VideoStatus = Enums['video_status']
export type WorkoutVideo = Database['public']['Tables']['workout_videos']['Row']

// 화면에 보여줄 이름. 순서가 곧 드롭다운의 순서다
export const PLATFORM_LABELS: Record<VideoPlatform, string> = {
  youtube: 'YouTube',
  facebook: 'Facebook',
  instagram: 'Instagram',
}

export const TARGET_GROUP_LABELS: Record<TargetGroup, string> = {
  chest: '가슴',
  leg: '하체',
  abs: '복근',
  arms: '팔',
  shoulder: '어깨',
  back: '등',
}

export const STATUS_LABELS: Record<VideoStatus, string> = {
  to_watch: '볼 예정',
  in_progress: '진행 중',
  done: '완료',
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

export function isOneOf<T extends string>(
  value: unknown,
  labels: Record<T, string>,
): value is T {
  return typeof value === 'string' && Object.hasOwn(labels, value)
}

// 등록 폼의 입력값. 실패했을 때 폼을 다시 채우는 데도 쓴다
export type VideoFormValues = Record<
  'workoutDate' | 'url' | 'platform' | 'targetGroup' | 'title' | 'memo',
  string
>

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
    targetGroup: text('targetGroup'),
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
