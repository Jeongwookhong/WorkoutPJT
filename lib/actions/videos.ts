'use server'

import type { PostgrestError } from '@supabase/supabase-js'
import { refresh } from 'next/cache'
import { getCurrentUser } from '@/lib/queries/auth'
import {
  categoryExists,
  findMyVideoByUrl,
  type SavedVideoMatch,
} from '@/lib/queries/videos'
import { createClient } from '@/lib/supabase/server'
import {
  CATEGORY_MAX_LENGTH,
  DEFAULT_CATEGORIES,
  isOneOf,
  isValidDateString,
  PLATFORM_LABELS,
  readVideoFormValues,
  normalizeCategoryName,
  STATUS_LABELS,
  urlMatchesPlatform,
  validateEditedUrl,
  validateVideoDetails,
  VIDEO_LIMITS,
  type VideoFormValues,
} from '@/lib/videos'
import type {
  ActionResult,
  CategoryActionResult,
  VideoFormState,
} from '@/types'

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

  const { workoutDate, url, platform, category, title, memo } = values

  if (!isValidDateString(workoutDate))
    return invalid('올바른 날짜를 선택해주세요.')
  if (!isOneOf(platform, PLATFORM_LABELS))
    return invalid('플랫폼을 선택해주세요.')
  if (!category) return invalid('유형을 선택해주세요.')
  if (category.length > CATEGORY_MAX_LENGTH)
    return invalid(`유형은 ${CATEGORY_MAX_LENGTH}자 이하로 입력해주세요.`)
  if (!url) return invalid('영상 링크를 입력해주세요.')
  if (url.length > VIDEO_LIMITS.url) return invalid('영상 링크가 너무 깁니다.')
  if (!urlMatchesPlatform(url, platform))
    return invalid(`${PLATFORM_LABELS[platform]} 영상 링크를 입력해주세요.`)
  const detailsError = validateVideoDetails(title, memo)
  if (detailsError) return invalid(detailsError)

  return {
    ok: true as const,
    row: {
      workout_date: workoutDate,
      url,
      platform,
      category,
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

  // 같은 영상을 두 번 저장하지 않도록 막는다 (화면의 팝업을 무시하고 제출한 경우 대비)
  const saved = await findMyVideoByUrl(supabase, result.row.url)
  if (saved === 'error')
    return fail('저장된 영상을 확인하지 못했습니다. 잠시 후 다시 시도해주세요.')
  if (saved) return fail('이미 저장된 영상입니다.')

  // 목록에 없는 유형이 저장되지 않도록 기본 유형이나 내가 추가한 유형인지 확인한다
  const exists = await categoryExists(supabase, result.row.category)
  if (exists === null)
    return fail('유형 목록을 확인하지 못했습니다. 잠시 후 다시 시도해주세요.')
  if (!exists) return fail('유형을 다시 선택해주세요.')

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

// 목록 카드에서 링크, 제목, 메모를 수정한다
// 플랫폼은 링크에 맞춰 자동으로 바꾼다 (DB의 링크-플랫폼 일치 제약을 지키기 위해)
export async function updateVideoDetails(
  id: string,
  input: { url: string; title: string; memo: string },
): Promise<ActionResult> {
  if (
    typeof input?.url !== 'string' ||
    typeof input.title !== 'string' ||
    typeof input.memo !== 'string'
  ) {
    return { error: '입력값을 확인해주세요.' }
  }
  const url = input.url.trim()
  const title = input.title.trim()
  const memo = input.memo.trim()

  const checked = validateEditedUrl(url)
  if ('error' in checked) return { error: checked.error }
  const invalid = validateVideoDetails(title, memo)
  if (invalid) return { error: invalid }

  const supabase = await getSignedInClient()
  if (!supabase) return { error: SIGNED_OUT_MESSAGE }

  // 다른 영상과 같은 링크로 바꾸면 중복이 되므로 막는다 (자기 자신은 괜찮다)
  const saved = await findMyVideoByUrl(supabase, url)
  if (saved === 'error')
    return {
      error: '저장된 영상을 확인하지 못했습니다. 잠시 후 다시 시도해주세요.',
    }
  if (saved && saved.id !== id)
    return { error: `이미 저장된 영상입니다: ${saved.title || saved.url}` }

  // 빈 값은 등록할 때와 같이 null로 저장해 "제목 없음"으로 다룬다
  return changeOwnVideo(id, '영상 정보를 수정하지 못했습니다.', (client) =>
    client
      .from('workout_videos')
      .update({
        url,
        platform: checked.platform,
        title: title || null,
        memo: memo || null,
      })
      .eq('id', id)
      .select('id'),
  )
}

export async function deleteVideo(id: string) {
  return changeOwnVideo(id, '영상을 삭제하지 못했습니다.', (supabase) =>
    supabase.from('workout_videos').delete().eq('id', id).select('id'),
  )
}

// 영상추가 폼의 유형 드롭다운에 새 유형을 추가한다
export async function addCategory(
  value: string,
): Promise<CategoryActionResult> {
  const name = normalizeCategoryName(value)
  if (!name) return { error: '유형 이름을 입력해주세요.' }
  if (name.length > CATEGORY_MAX_LENGTH)
    return { error: `유형은 ${CATEGORY_MAX_LENGTH}자 이하로 입력해주세요.` }

  const supabase = await getSignedInClient()
  if (!supabase) return { error: SIGNED_OUT_MESSAGE }

  // 기본 유형과 같은 이름이면 저장하지 않고 그 유형을 선택하게 한다
  if (DEFAULT_CATEGORIES.includes(name)) return { name }

  const { error } = await supabase.from('video_categories').insert({ name })
  // 23505: 이미 추가한 유형 (unique 위반). 그대로 선택하면 되므로 성공으로 처리한다
  if (error && error.code !== '23505') {
    console.error('유형 추가 실패:', error.code, error.message)
    return { error: getVideoErrorMessage(error, '유형을 추가하지 못했습니다.') }
  }

  refresh()
  return { name }
}

// 영상추가 폼에서 링크를 입력하면 이미 저장한 영상인지 확인한다
export async function checkSavedVideo(
  url: string,
): Promise<{ video?: SavedVideoMatch; error?: string }> {
  if (typeof url !== 'string' || url.length > VIDEO_LIMITS.url) return {}

  const supabase = await getSignedInClient()
  if (!supabase) return { error: SIGNED_OUT_MESSAGE }

  const saved = await findMyVideoByUrl(supabase, url)
  if (saved === 'error') return { error: '저장된 영상을 확인하지 못했습니다.' }
  return saved ? { video: saved } : {}
}
