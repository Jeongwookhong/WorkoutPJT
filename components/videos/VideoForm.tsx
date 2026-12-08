'use client'

import { useActionState, useEffect, useRef } from 'react'
import { fieldClass } from '@/components/ui/styles'
import { createVideo } from '@/lib/actions/videos'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'
import {
  PLATFORM_LABELS,
  readVideoFormValues,
  TARGET_GROUP_LABELS,
  VIDEO_LIMITS,
  type VideoFormValues,
} from '@/lib/videos'
import type { VideoFormState } from '@/types'

// 사용자의 시간대 기준 오늘 날짜 (YYYY-MM-DD)
function localToday() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

// 서버에 닿지 못하면 페이지 전체가 오류 화면으로 바뀌지 않도록 폼 안에서 안내한다
async function submitVideo(
  prevState: VideoFormState,
  formData: FormData,
): Promise<VideoFormState> {
  try {
    return await createVideo(prevState, formData)
  } catch {
    return {
      error: NETWORK_ERROR_MESSAGE,
      values: readVideoFormValues(formData),
      submissionId: crypto.randomUUID(),
    }
  }
}

export function VideoForm() {
  const [state, formAction, isPending] = useActionState(submitVideo, {})
  const dateRef = useRef<HTMLInputElement>(null)
  const values: Partial<VideoFormValues> = state.values ?? {}

  // 날짜 기본값은 브라우저의 시간대를 따라야 하므로 화면이 뜬 뒤 채운다
  useEffect(() => {
    if (dateRef.current && !dateRef.current.value) {
      dateRef.current.value = localToday()
    }
  }, [state])

  return (
    <form
      key={state.submissionId}
      action={formAction}
      className="space-y-4 rounded-2xl border border-foreground/10 p-5 sm:p-6"
    >
      <h2 className="text-lg font-semibold">새 영상 등록</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-medium">
          날짜
          <input
            ref={dateRef}
            type="date"
            name="workoutDate"
            required
            defaultValue={values.workoutDate}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-medium">
          플랫폼
          <select
            name="platform"
            required
            defaultValue={values.platform ?? ''}
            className={fieldClass}
          >
            <option value="" disabled>
              선택
            </option>
            {Object.entries(PLATFORM_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          운동 부위
          <select
            name="targetGroup"
            required
            defaultValue={values.targetGroup ?? ''}
            className={fieldClass}
          >
            <option value="" disabled>
              선택
            </option>
            {Object.entries(TARGET_GROUP_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-medium">
        영상 링크
        <input
          type="url"
          name="url"
          required
          maxLength={VIDEO_LIMITS.url}
          placeholder="https://www.youtube.com/watch?v=..."
          defaultValue={values.url}
          className={fieldClass}
        />
      </label>
      <label className="block text-sm font-medium">
        제목 <span className="font-normal text-muted">(선택)</span>
        <input
          type="text"
          name="title"
          maxLength={VIDEO_LIMITS.title}
          defaultValue={values.title}
          className={fieldClass}
        />
      </label>
      <label className="block text-sm font-medium">
        메모 <span className="font-normal text-muted">(선택)</span>
        <textarea
          name="memo"
          rows={2}
          maxLength={VIDEO_LIMITS.memo}
          defaultValue={values.memo}
          className={fieldClass}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.success && !isPending && (
        <p role="status" className="text-sm text-accent">
          영상을 등록했습니다.
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 sm:w-auto"
      >
        {isPending ? '저장 중…' : '등록하기'}
      </button>
    </form>
  )
}
