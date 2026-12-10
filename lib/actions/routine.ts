'use server'

import { buildRoutine } from '@/lib/claude/routine'
import { hasAnthropicKey } from '@/lib/claude/env'
import { getVideoEmbed } from '@/lib/embed'
import { getCurrentUser } from '@/lib/queries/auth'
import { fetchCategories, getRoutineCandidates } from '@/lib/queries/videos'
import {
  ROUTINE_NOTE_MAX_LENGTH,
  type Routine,
  type RoutineStep,
} from '@/lib/routine'
import { createClient } from '@/lib/supabase/server'
import { normalizeCategoryName, type WorkoutVideo } from '@/lib/videos'
import type { RawRoutine } from '@/lib/claude/routine'
import type { RoutineFormState } from '@/types'

// 폼에서 고른 유형들 (같은 이름은 하나로)
function readCategories(formData: FormData) {
  const names = formData.getAll('category').map(normalizeCategoryName)
  return [...new Set(names.filter(Boolean))]
}

// Claude가 고른 id를 실제 영상과 연결하고, 목록에 없는 id(지어낸 값)인 단계는 버린다
// 스트레칭 영상을 워밍업과 마무리에 함께 쓰는 것처럼 같은 영상이 두 번 나올 수 있다
function attachVideos(raw: RawRoutine, videos: WorkoutVideo[]): Routine {
  const byId = new Map(videos.map((video) => [video.id, video]))
  const steps: RoutineStep[] = []

  for (const step of raw.steps) {
    const video = byId.get(step.video_id)
    if (!video) continue
    steps.push({
      stage: step.stage,
      prescription: step.prescription,
      reason: step.reason,
      video: {
        id: video.id,
        label: video.title || video.url,
        url: video.url,
        platform: video.platform,
        category: video.category,
        embed: getVideoEmbed(video.url, video.platform),
      },
    })
  }

  return {
    title: raw.title,
    overview: raw.overview,
    steps,
    tips: raw.tips.slice(0, 3),
  }
}

export async function createRoutine(
  _prevState: RoutineFormState,
  formData: FormData,
): Promise<RoutineFormState> {
  const categories = readCategories(formData)
  const rawNote = formData.get('note')
  const note = typeof rawNote === 'string' ? rawNote.trim() : ''
  // 체크박스는 체크했을 때만 값이 전송된다
  const includePractice = formData.get('includePractice') === 'on'
  const fail = (error: string): RoutineFormState => ({
    error,
    categories,
    note,
    includePractice,
    submissionId: crypto.randomUUID(),
  })

  if (categories.length === 0) return fail('오늘의 타겟 부위를 골라주세요.')
  if (note.length > ROUTINE_NOTE_MAX_LENGTH)
    return fail(`요청사항은 ${ROUTINE_NOTE_MAX_LENGTH}자 이하로 입력해주세요.`)
  if (!hasAnthropicKey()) {
    console.error('ANTHROPIC_API_KEY가 설정되지 않았습니다.')
    return fail('AI 설정이 아직 되어 있지 않습니다.')
  }

  // proxy는 POST를 막지 않으므로 여기서 로그인 여부를 다시 확인한다
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) return fail('로그인이 만료되었습니다. 다시 로그인해주세요.')

  // 내 유형 목록에 있는 것만 받는다
  const allowed = await fetchCategories(supabase)
  if (!allowed)
    return fail('유형 목록을 불러오지 못했습니다. 다시 시도해주세요.')
  if (categories.some((name) => !allowed.includes(name)))
    return fail('유형을 다시 선택해주세요.')

  // RLS 때문에 내 영상만 조회된다
  const videos = await getRoutineCandidates(
    supabase,
    categories,
    includePractice,
  )
  if (!videos)
    return fail('영상 목록을 불러오지 못했습니다. 다시 시도해주세요.')
  if (videos.length === 0)
    return fail(
      `'${categories.join(', ')}' 유형에 '루틴' 단계인 영상이 없습니다. 영상보기에서 익숙한 영상의 단계를 '루틴'으로 바꿔주세요.`,
    )

  const result = await buildRoutine(videos, categories, note)
  if (!result.ok) return fail(result.error)

  const routine = attachVideos(result.routine, videos)
  if (routine.steps.length === 0)
    return fail('루틴을 만들지 못했습니다. 다시 시도해주세요.')

  return {
    routine,
    categories,
    note,
    includePractice,
    submissionId: crypto.randomUUID(),
  }
}
