import type { VideoPlatform } from '@/lib/videos'

// 앱 안에서 재생할 때 쓰는 주소와 화면 비율
// vertical: 쇼츠, 릴스처럼 세로 영상
export type VideoEmbed = { src: string; vertical: boolean }

function parseUrl(value: string) {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

// YouTube 영상 ID는 11자의 영문, 숫자, -, _ 로 되어 있다
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/

function getYouTubeEmbed(url: URL): VideoEmbed | null {
  const host = url.hostname.replace(/^(www|m|music)\./, '')
  const [first, second] = url.pathname.split('/').filter(Boolean)

  let id: string | null | undefined
  let vertical = false
  if (host === 'youtu.be') {
    id = first
  } else if (first === 'watch') {
    id = url.searchParams.get('v')
  } else if (first === 'shorts') {
    id = second
    vertical = true
  } else if (first === 'embed' || first === 'live') {
    id = second
  }

  if (!id || !YOUTUBE_ID.test(id)) return null
  // 쿠키를 덜 남기는 youtube-nocookie 주소를 쓴다
  return { src: `https://www.youtube-nocookie.com/embed/${id}`, vertical }
}

function getInstagramEmbed(url: URL): VideoEmbed | null {
  // 게시물(p), 릴스(reel, reels), IGTV(tv) 주소에서 게시물 코드를 꺼낸다
  const parts = url.pathname.split('/').filter(Boolean)
  const index = parts.findIndex((part) =>
    ['p', 'reel', 'reels', 'tv'].includes(part),
  )
  const code = index >= 0 ? parts[index + 1] : undefined
  if (!code || !/^[A-Za-z0-9_-]+$/.test(code)) return null
  return { src: `https://www.instagram.com/p/${code}/embed`, vertical: true }
}

function getFacebookEmbed(url: URL): VideoEmbed | null {
  // 프로필, 페이지 같은 영상이 아닌 링크에는 플레이어를 띄우지 않는다
  const isVideoLink =
    url.hostname.endsWith('fb.watch') ||
    /\/(videos|watch|reel|share)(\/|$)/.test(url.pathname)
  if (!isVideoLink) return null

  // 페이스북은 원래 주소를 그대로 넘기면 공식 플레이어가 영상을 찾아준다
  const isReel = url.pathname.includes('/reel')
  const params = new URLSearchParams({
    href: url.toString(),
    show_text: 'false',
  })
  return {
    src: `https://www.facebook.com/plugins/video.php?${params}`,
    vertical: isReel,
  }
}

// 저장된 링크로 앱 안에서 재생할 주소를 만든다. 알 수 없는 형식이면 null
// 공개되지 않은 게시물은 플레이어 안에 오류가 보이므로, 원래 링크도 함께 남겨둔다
export function getVideoEmbed(
  value: string,
  platform: VideoPlatform,
): VideoEmbed | null {
  const url = parseUrl(value)
  if (!url) return null
  switch (platform) {
    case 'youtube':
      return getYouTubeEmbed(url)
    case 'instagram':
      return getInstagramEmbed(url)
    case 'facebook':
      return getFacebookEmbed(url)
  }
}

// 같은 영상인지 비교할 때 쓰는 키. 링크 모양이 달라도 같은 영상이면 같은 키가 나온다
// 예: youtu.be/ID, youtube.com/watch?v=ID&t=10s, youtube.com/shorts/ID → 'youtube:ID'
// 인스타그램의 ?igsh= 같은 공유 추적값도 무시한다
export function getVideoKey(value: string): string | null {
  const url = parseUrl(value.trim())
  if (!url || !/^https?:$/.test(url.protocol)) return null
  const host = url.hostname
    .toLowerCase()
    .replace(/^(www|m|mobile|web|music)\./, '')
  const parts = url.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const embed = getYouTubeEmbed(url)
    const id = embed?.src.split('/').pop()
    if (id) return `youtube:${id}`
  }

  if (host.endsWith('instagram.com')) {
    const index = parts.findIndex((part) =>
      ['p', 'reel', 'reels', 'tv'].includes(part),
    )
    const code = index >= 0 ? parts[index + 1] : undefined
    if (code) return `instagram:${code}`
  }

  if (host.endsWith('facebook.com') || host === 'fb.watch') {
    // watch?v=ID, /videos/ID, /reel/ID 형태에서 영상 번호를 꺼낸다
    const index = parts.findIndex(
      (part) => part === 'videos' || part === 'reel',
    )
    const id =
      url.searchParams.get('v') ?? (index >= 0 ? parts[index + 1] : undefined)
    if (id && /^\d+$/.test(id)) return `facebook:${id}`
  }

  // ID를 알 수 없는 링크는 쿼리와 끝의 /를 뺀 주소로 비교한다
  const v = url.searchParams.get('v')
  return `${host}/${parts.join('/')}${v ? `?v=${v}` : ''}`
}
