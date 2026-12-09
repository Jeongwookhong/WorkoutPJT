import type { VideoEmbed } from '@/lib/embed'
import type { VideoPlatform } from '@/lib/videos'

// 루틴 요청 메모의 최대 길이
export const ROUTINE_NOTE_MAX_LENGTH = 300

// Claude에게 보낼 후보 영상의 최대 개수 (비용과 응답 시간을 제한한다)
export const ROUTINE_CANDIDATE_LIMIT = 60

export const ROUTINE_STAGE_LABELS = {
  warmup: '워밍업',
  main: '메인',
  cooldown: '마무리',
} as const

export type RoutineStage = keyof typeof ROUTINE_STAGE_LABELS

// 화면에 보여줄 루틴 한 단계 (Claude가 고른 영상 + 서버가 붙인 영상 정보)
export type RoutineStep = {
  stage: RoutineStage
  prescription: string
  reason: string
  video: {
    id: string
    label: string
    url: string
    platform: VideoPlatform
    category: string
    embed: VideoEmbed | null
  }
}

export type Routine = {
  title: string
  overview: string
  steps: RoutineStep[]
  tips: string[]
}
