import type { MetadataRoute } from 'next'

// 휴대폰에서 '앱 설치'(홈 화면에 추가)를 할 수 있게 하는 웹 앱 정보
// 색은 app/globals.css의 헤더 색과 맞춘다 (상태 표시줄과 앱을 열 때 잠깐 보이는 화면 색)
const HEADER_COLOR = '#26282b'

export default function manifest(): MetadataRoute.Manifest {
  // 아이콘 하나를 일반용(any)과 잘라 쓰는 용(maskable)으로 함께 등록한다.
  // 그림이 가운데에 모여 있어 안드로이드가 원이나 둥근 사각형으로 잘라도 괜찮다
  const icons = [192, 512].flatMap((size) =>
    (['any', 'maskable'] as const).map((purpose) => ({
      src: `/icon/${size}`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose,
    })),
  )

  return {
    name: 'WorkoutPJT',
    short_name: 'WorkoutPJT',
    description: '운동 영상을 모아 숙련 단계별로 연습하고 루틴을 짜는 앱',
    lang: 'ko',
    // 설치한 앱을 열면 홈(로그인 시 연습중 영상 목록)부터 보여준다
    start_url: '/',
    scope: '/',
    // 주소창 없이 앱처럼 전체 화면으로 연다
    display: 'standalone',
    background_color: HEADER_COLOR,
    theme_color: HEADER_COLOR,
    icons,
    // 안드로이드에서 유튜브·인스타그램·페이스북 영상을 '공유'할 때 목록에 이 앱이 나오게 한다.
    // 고르면 영상추가 화면이 링크가 채워진 채로 열린다 (lib/share.ts에서 읽음).
    // 앱을 홈 화면에 설치한 뒤에만 동작하고, 아이폰은 지원하지 않는다
    share_target: {
      action: '/videos/new',
      method: 'GET',
      params: { title: 'title', text: 'text', url: 'url' },
    },
  }
}
