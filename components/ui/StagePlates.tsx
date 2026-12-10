import type { VideoStatus } from '@/lib/videos'

// 단계별로 바벨에 끼운 원판. 익숙해질수록 원판이 늘어난다
// 대기3 → 대기2 → 대기1: 회색 원판 1~3장, 연습중: 노란 원판 추가, 루틴: 파란 원판까지
type Plate = 'plate' | 'practice' | 'accent'

const STAGE_PLATES: Record<VideoStatus, Plate[]> = {
  waiting_3: ['plate'],
  waiting_2: ['plate', 'plate'],
  waiting_1: ['plate', 'plate', 'plate'],
  practicing: ['practice', 'plate', 'plate', 'plate'],
  routine: ['accent', 'practice', 'plate', 'plate', 'plate'],
}

// 실제 원판처럼 무거운(색 있는) 원판이 더 크고 안쪽에 끼워진다
const PLATE_STYLE: Record<Plate, { height: number; fill: string }> = {
  accent: { height: 20, fill: 'var(--accent)' },
  practice: { height: 17, fill: 'var(--practice)' },
  plate: { height: 12, fill: 'var(--plate)' },
}

const PLATE_WIDTH = 4
const GAP = 1.5
const COLLAR = 3 // 바벨 안쪽 고정 부분(칼라)의 폭
const SLEEVE_END = 4 // 원판 바깥쪽으로 남는 바 길이
const VIEW_HEIGHT = 22

type Props = { status: VideoStatus; className?: string }

// 화면 읽기 프로그램에는 옆에 있는 단계 이름이 읽히므로 그림은 숨긴다
export function StagePlates({ status, className }: Props) {
  const plates = STAGE_PLATES[status]
  // 가장 많은 원판(루틴, 5장)에 맞춘 고정 폭. 단계가 바뀌어도 옆 글자가 움직이지 않는다
  const width = COLLAR + 5 * (PLATE_WIDTH + GAP) + SLEEVE_END
  const mid = VIEW_HEIGHT / 2

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${VIEW_HEIGHT}`}
      width={width * 1.5}
      height={VIEW_HEIGHT * 1.5}
      className={className}
    >
      {/* 바 */}
      <rect
        x={0}
        y={mid - 1}
        width={width}
        height={2}
        rx={1}
        fill="currentColor"
        opacity={0.35}
      />
      {/* 칼라 */}
      <rect
        x={0}
        y={mid - 4}
        width={COLLAR - 0.5}
        height={8}
        rx={0.75}
        fill="currentColor"
        opacity={0.55}
      />
      {plates.map((plate, index) => {
        const { height, fill } = PLATE_STYLE[plate]
        return (
          <rect
            key={index}
            x={COLLAR + GAP + index * (PLATE_WIDTH + GAP)}
            y={mid - height / 2}
            width={PLATE_WIDTH}
            height={height}
            rx={1}
            fill={fill}
          />
        )
      })}
    </svg>
  )
}
