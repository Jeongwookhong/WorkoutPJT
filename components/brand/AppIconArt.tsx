// 홈 화면 앱 아이콘 그림: 양쪽에 원판을 다 끼운 바벨 (헤더 로고의 '루틴' 단계와 같은 모양)
// next/og의 ImageResponse로 PNG를 만들기 때문에 CSS 변수와 Tailwind 클래스를 쓸 수 없다.
// 그래서 색은 app/globals.css의 라이트 모드 값을 그대로 옮겨 적었다. 색을 바꾸면 여기도 맞춘다
const COLORS = {
  header: '#26282b',
  accent: '#1d5fc4',
  practice: '#f2b705',
  plate: '#a3a8ad',
  bar: '#8d939a',
}

// 512px 기준 크기. 안드로이드는 아이콘을 원이나 둥근 사각형으로 잘라내므로(maskable)
// 그림 전체가 가운데 원(지름의 80%, 안전 영역) 안에 들어가게 한다.
// ART_SCALE은 그 안에서 바벨을 최대한 크게 보이게 하는 배율이다 (바 끝이 원 경계에 거의 닿음)
const BASE = 512
const ART_SCALE = 1.2
const PLATES = [
  { color: COLORS.plate, height: 96 },
  { color: COLORS.practice, height: 136 },
  { color: COLORS.accent, height: 160 },
]
const PLATE_WIDTH = 28
const GAP = 8
const COLLAR = { width: 12, height: 48 }
const BAR = { width: 336, height: 12 }
const INNER_BAR = 60 // 양쪽 칼라 사이의 손잡이 부분

type Props = { size: number }

export function AppIconArt({ size }: Props) {
  const scale = (size / BASE) * ART_SCALE
  const px = (value: number) => Math.round(value * scale)

  const plate = (color: string, height: number, key: string) => (
    <div
      key={key}
      style={{
        width: px(PLATE_WIDTH),
        height: px(height),
        marginLeft: px(GAP / 2),
        marginRight: px(GAP / 2),
        borderRadius: px(6),
        background: color,
      }}
    />
  )
  const collar = (
    <div
      style={{
        width: px(COLLAR.width),
        height: px(COLLAR.height),
        marginLeft: px(GAP / 2),
        marginRight: px(GAP / 2),
        borderRadius: px(3),
        background: COLORS.bar,
      }}
    />
  )

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: COLORS.header,
        position: 'relative',
      }}
    >
      {/* 바: 원판 뒤로 지나가는 긴 막대 */}
      <div
        style={{
          position: 'absolute',
          width: px(BAR.width),
          height: px(BAR.height),
          borderRadius: px(BAR.height / 2),
          background: COLORS.bar,
        }}
      />
      {/* 원판: 바깥쪽 회색 → 노랑 → 안쪽 파랑, 가운데 손잡이를 두고 좌우 대칭 */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {PLATES.map(({ color, height }, index) =>
          plate(color, height, `left-${index}`),
        )}
        {collar}
        <div style={{ width: px(INNER_BAR) }} />
        {collar}
        {[...PLATES]
          .reverse()
          .map(({ color, height }, index) =>
            plate(color, height, `right-${index}`),
          )}
      </div>
    </div>
  )
}
