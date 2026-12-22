import {
  detectPlatform,
  VIDEO_LIMITS,
  type VideoFormValues,
} from '@/lib/videos'

// 안드로이드 공유 목록에서 이 앱을 고르면 manifest의 share_target 설정대로
// /videos/new?title=...&text=...&url=... 주소로 열린다. 그 값을 영상추가 폼의 초기값으로 바꾼다

type SearchParamValue = string | string[] | undefined
export type SharedParams = Record<'title' | 'text' | 'url', SearchParamValue>

const URL_PATTERN = /https?:\/\/[^\s"'<>]+/gi

function firstValue(value: SearchParamValue) {
  const text = Array.isArray(value) ? value[0] : value
  return (text ?? '').trim()
}

// 앱마다 링크를 보내는 칸이 다르다. 유튜브·인스타그램은 링크를 url이 아니라
// text("제목 https://youtu.be/...")에 넣어 보내므로, 모든 칸에서 링크를 찾아
// 지원하는 플랫폼 링크를 먼저 고른다
function pickVideoUrl(fields: string[]) {
  const urls = fields.flatMap((field) => field.match(URL_PATTERN) ?? [])
  return urls.find((url) => detectPlatform(url)) ?? urls[0] ?? ''
}

// 링크를 뺀 나머지 글을 제목 후보로 쓴다 (사용자가 등록 전에 고칠 수 있다)
function pickTitle(title: string, text: string) {
  const candidates = [title, text.replace(URL_PATTERN, '')]
  const picked = candidates.map((value) => value.trim()).find(Boolean) ?? ''
  return picked.slice(0, VIDEO_LIMITS.title)
}

export function readSharedVideo(
  params: SharedParams,
): Partial<VideoFormValues> | undefined {
  const title = firstValue(params.title)
  const text = firstValue(params.text)
  const url = pickVideoUrl([firstValue(params.url), text, title])
  // 링크가 없으면 공유로 들어온 것이 아니므로 빈 폼을 보여준다
  if (!url || url.length > VIDEO_LIMITS.url) return undefined

  return {
    url,
    platform: detectPlatform(url) ?? '',
    title: pickTitle(title.replace(URL_PATTERN, ''), text),
  }
}
