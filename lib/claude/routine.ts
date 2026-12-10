import { Anthropic, getAnthropic } from '@/lib/claude/client'
import { ROUTINE_STAGE_LABELS, type RoutineStage } from '@/lib/routine'
import { STATUS_LABELS, type WorkoutVideo } from '@/lib/videos'

const MODEL = 'claude-opus-5-5'

// Claude가 돌려줄 답의 형식. API가 이 형식에 맞는 JSON만 만들도록 강제한다
const ROUTINE_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: '루틴 이름. 예: 하체 집중 40분 루틴',
    },
    overview: { type: 'string', description: '루틴 전체 설명 1~2문장' },
    steps: {
      type: 'array',
      description: '운동 순서대로 나열한 단계',
      items: {
        type: 'object',
        properties: {
          video_id: {
            type: 'string',
            description: '후보 영상 목록의 id 그대로',
          },
          stage: { type: 'string', enum: Object.keys(ROUTINE_STAGE_LABELS) },
          prescription: {
            type: 'string',
            description:
              '세트, 반복, 시간 등 이 단계에서 할 양. 예: 3세트 x 12회, 휴식 60초',
          },
          reason: {
            type: 'string',
            description: '이 영상을 이 순서에 넣은 이유 한 문장',
          },
        },
        required: ['video_id', 'stage', 'prescription', 'reason'],
        additionalProperties: false,
      },
    },
    tips: {
      type: 'array',
      items: { type: 'string' },
      description: '오늘 운동할 때 참고할 짧은 팁 0~3개',
    },
  },
  required: ['title', 'overview', 'steps', 'tips'],
  additionalProperties: false,
} as const

const SYSTEM_PROMPT = `당신은 사용자의 개인 트레이너입니다. 사용자가 직접 모아 둔 운동 영상 중에서 오늘 할 루틴을 짜 줍니다.

규칙:
- 반드시 후보 목록에 있는 영상만 고르고, video_id는 목록의 id를 그대로 씁니다. 목록에 없는 영상이나 운동을 지어내지 않습니다.
- 후보 영상의 단계는 '루틴'(익숙해진 동작) 또는 '연습중'(지금 익히는 동작)입니다.
- '루틴' 영상은 오늘의 타겟 부위 영상입니다. 보통 3~6개를 골라 워밍업(warmup) → 메인(main) → 마무리(cooldown)에 배치합니다. 후보가 적으면 있는 만큼만 씁니다.
- '연습중' 영상은 부위와 상관없이 모두 기술 연습(practice) 단계에 넣고, 워밍업 바로 다음(메인 전)에 둡니다. 동작을 익히는 게 목적이므로 무게나 횟수보다 정확한 자세를 강조하고, 지치지 않게 적은 세트로 처방합니다. 연습중 영상이 없으면 practice 단계는 쓰지 않습니다.
- practice 단계에는 '연습중' 영상만, 나머지 단계에는 '루틴' 영상만 씁니다.
- 영상은 제목, 유형, 메모로만 판단합니다. 영상 내용은 볼 수 없으니 제목이 없거나 애매하면 그 점을 감안해 무리하게 추측하지 않습니다.
- 사용자의 요청사항(시간, 컨디션, 통증 등)이 있으면 반드시 반영합니다. 통증이 언급되면 강도를 낮추고, 아프면 멈추라는 팁을 넣습니다.
- 모든 문장은 한국어로, 헬스장에서 휴대폰으로 빠르게 읽을 수 있게 짧게 씁니다.`

export type RawRoutine = {
  title: string
  overview: string
  steps: {
    video_id: string
    stage: RoutineStage
    prescription: string
    reason: string
  }[]
  tips: string[]
}

export type BuildRoutineResult =
  { ok: true; routine: RawRoutine } | { ok: false; error: string }

// 메모가 길면 비용만 늘어나므로 앞부분만 보낸다
function describeVideo(video: WorkoutVideo) {
  return {
    id: video.id,
    title: video.title || '(제목 없음)',
    category: video.category,
    platform: video.platform,
    stage: STATUS_LABELS[video.status],
    memo: video.memo ? video.memo.slice(0, 300) : '',
    saved_date: video.workout_date,
  }
}

function buildUserMessage(
  videos: WorkoutVideo[],
  categories: string[],
  note: string,
) {
  return [
    `오늘의 타겟 부위: ${categories.join(', ')}`,
    `요청사항: ${note || '(없음)'}`,
    '',
    '후보 영상 목록 (JSON):',
    JSON.stringify(videos.map(describeVideo), null, 2),
  ].join('\n')
}

// API 답이 형식에 맞는지 한 번 더 확인한다 (형식이 깨지면 화면이 망가지므로)
function isRawRoutine(value: unknown): value is RawRoutine {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.title === 'string' &&
    typeof v.overview === 'string' &&
    Array.isArray(v.tips) &&
    v.tips.every((tip) => typeof tip === 'string') &&
    Array.isArray(v.steps) &&
    v.steps.every(
      (step) =>
        typeof step === 'object' &&
        step !== null &&
        typeof step.video_id === 'string' &&
        typeof step.prescription === 'string' &&
        typeof step.reason === 'string' &&
        Object.hasOwn(ROUTINE_STAGE_LABELS, step.stage),
    )
  )
}

// API 오류 종류에 따라 사용자가 할 수 있는 일을 알려준다 (구체적인 것부터 확인)
function getClaudeErrorMessage(error: unknown) {
  if (error instanceof Anthropic.AuthenticationError) {
    return 'AI 설정에 문제가 있습니다. API 키를 확인해주세요.'
  }
  if (error instanceof Anthropic.RateLimitError) {
    return '요청이 많습니다. 잠시 후 다시 시도해주세요.'
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return 'AI 서버에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.'
  }
  if (error instanceof Anthropic.APIError && error.status === 402) {
    return 'API 크레딧이 부족합니다. Anthropic 콘솔에서 충전해주세요.'
  }
  return '루틴을 만들지 못했습니다. 잠시 후 다시 시도해주세요.'
}

export async function buildRoutine(
  videos: WorkoutVideo[],
  categories: string[],
  note: string,
): Promise<BuildRoutineResult> {
  try {
    const response = await getAnthropic().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      // 루틴 짜기는 어렵지 않은 작업이라 응답 속도를 위해 effort를 낮춘다
      output_config: {
        effort: 'low',
        format: { type: 'json_schema', schema: ROUTINE_SCHEMA },
      },
      // 안전 분류기가 드물게 거절할 때 다른 모델이 대신 답하게 한다
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: buildUserMessage(videos, categories, note) },
      ],
    })

    if (response.stop_reason === 'refusal') {
      console.error('루틴 생성 거절:', response.stop_details?.category)
      return {
        ok: false,
        error: '이 요청으로는 루틴을 만들 수 없습니다. 요청사항을 바꿔보세요.',
      }
    }
    if (response.stop_reason === 'max_tokens') {
      console.error('루틴 생성 중단: max_tokens')
      return {
        ok: false,
        error: '루틴이 너무 길어 중간에 끊겼습니다. 다시 시도해주세요.',
      }
    }

    const text = response.content
      .flatMap((block) => (block.type === 'text' ? [block.text] : []))
      .join('')
    const parsed: unknown = JSON.parse(text)
    if (!isRawRoutine(parsed)) {
      console.error('루틴 형식 오류:', text.slice(0, 200))
      return {
        ok: false,
        error: '루틴을 만들지 못했습니다. 다시 시도해주세요.',
      }
    }
    return { ok: true, routine: parsed }
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error('루틴 JSON 파싱 실패:', error.message)
      return {
        ok: false,
        error: '루틴을 만들지 못했습니다. 다시 시도해주세요.',
      }
    }
    console.error('Claude API 호출 실패:', error)
    return { ok: false, error: getClaudeErrorMessage(error) }
  }
}
