'use server'

import type { PostgrestError } from '@supabase/supabase-js'
import { refresh } from 'next/cache'
import { getCurrentUser } from '@/lib/queries/auth'
import { createClient } from '@/lib/supabase/server'
import {
  isOneOf,
  isValidDateString,
  PLATFORM_LABELS,
  readVideoFormValues,
  STATUS_LABELS,
  TARGET_GROUP_LABELS,
  urlMatchesPlatform,
  VIDEO_LIMITS,
  type VideoFormValues,
} from '@/lib/videos'
import type { ActionResult, VideoFormState } from '@/types'

const SIGNED_OUT_MESSAGE = '로그인이 만료되었습니다. 다시 로그인해주세요.'

// DB 오류 코드에 따라 사용자가 할 수 있는 일을 알려준다
function getVideoErrorMessage(error: PostgrestError, fallback: string) {
  switch (error.code) {
    case '42501': // 권한 없음 (RLS)
    case 'PGRST301': // 토큰 만료
    case 'PGRST303':
      return SIGNED_OUT_MESSAGE
    case '23514': // check 제약 위반
    case '22007': // 날짜 형식 오류
    case '22008':
    case '22P02': // 잘못된 값 형식
      return '입력값을 확인해주세요.'
    default:
      return `${fallback} 잠시 후 다시 시도해주세요.`
  }
}

// 브라우저 검증은 우회할 수 있으므로 서버에서 DB 제약과 같은 규칙으로 다시 확인한다
function validateVideo(values: VideoFormValues) {
  const invalid = (error: string) => ({ ok: false as const, error })

  const { workoutDate, url, platform, targetGroup, title, memo } = values

  if (!isValidDateString(workoutDate))
    return invalid('올바른 날짜를 선택해주세요.')
  if (!isOneOf(platform, PLATFORM_LABELS))
    return invalid('플랫폼을 선택해주세요.')
  if (!isOneOf(targetGroup, TARGET_GROUP_LABELS))
    return invalid('운동 부위를 선택해주세요.')
  if (!url) return invalid('영상 링크를 입력해주세요.')
  if (url.length > VIDEO_LIMITS.url) return invalid('영상 링크가 너무 깁니다.')
  if (!urlMatchesPlatform(url, platform))
    return invalid(`${PLATFORM_LABELS[platform]} 영상 링크를 입력해주세요.`)
  if (title.length > VIDEO_LIMITS.title)
    return invalid(`제목은 ${VIDEO_LIMITS.title}자 이하로 입력해주세요.`)
  if (memo.length > VIDEO_LIMITS.memo)
    return invalid(`메모는 ${VIDEO_LIMITS.memo}자 이하로 입력해주세요.`)

  return {
    ok: true as const,
    row: {
      workout_date: workoutDate,
      url,
      platform,
      target_group: targetGroup,
      title: title || null,
      memo: memo || null,
    },
  }
}

// proxy는 POST를 막지 않으므로 모든 액션에서 로그인 여부를 다시 확인한다
async function getSignedInClient() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  return user ? supabase : null
}

export async function createVideo(
  _prevState: VideoFormState,
  formData: FormData,
): Promise<VideoFormState> {
  const values = readVideoFormValues(formData)
  // submissionId가 바뀌면 폼이 다시 그려진다. 실패하면 values로 입력값을 복원한다
  const fail = (error: string): VideoFormState => ({
    error,
    values,
    submissionId: crypto.randomUUID(),
  })

  const result = validateVideo(values)
  if (!result.ok) return fail(result.error)

  const supabase = await getSignedInClient()
  if (!supabase) return fail(SIGNED_OUT_MESSAGE)

  // user_id는 DB 기본값(auth.uid())으로 채워지고, RLS가 본인 것만 허용한다
  const { error } = await supabase.from('workout_videos').insert(result.row)
  if (error) {
    console.error('영상 등록 실패:', error.code, error.message)
    return fail(getVideoErrorMessage(error, '영상을 저장하지 못했습니다.'))
  }

  refresh()
  return { success: true, submissionId: crypto.randomUUID() }
}

// 본인 영상 한 건을 바꾸는 공통 흐름
// RLS 때문에 다른 사용자의 행은 보이지 않아 0건이 처리된다
async function changeOwnVideo(
  id: string,
  failMessage: string,
  change: (
    supabase: Awaited<ReturnType<typeof createClient>>,
  ) => PromiseLike<{ data: unknown[] | null; error: PostgrestError | null }>,
): Promise<ActionResult> {
  const supabase = await getSignedInClient()
  if (!supabase) return { error: SIGNED_OUT_MESSAGE }

  const { data, error } = await change(supabase)
  if (error) {
    console.error(failMessage, error.code, error.message)
    return { error: getVideoErrorMessage(error, failMessage) }
  }
  if (!data || data.length === 0) {
    // 다른 기기에서 이미 삭제된 경우. 갱신된 목록에서 항목이 사라지므로 따로 안내하지 않는다
    console.warn('대상 영상 없음:', id)
  }

  refresh()
  return {}
}

export async function updateVideoStatus(id: string, status: string) {
  if (!isOneOf(status, STATUS_LABELS)) {
    return { error: '잘못된 상태 값입니다.' }
  }
  return changeOwnVideo(id, '상태를 변경하지 못했습니다.', (supabase) =>
    supabase
      .from('workout_videos')
      .update({ status })
      .eq('id', id)
      .select('id'),
  )
}

export async function deleteVideo(id: string) {
  return changeOwnVideo(id, '영상을 삭제하지 못했습니다.', (supabase) =>
    supabase.from('workout_videos').delete().eq('id', id).select('id'),
  )
}
