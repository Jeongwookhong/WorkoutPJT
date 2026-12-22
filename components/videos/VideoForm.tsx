'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'
import { fieldClass, primaryButtonClass } from '@/components/ui/styles'
import { CategoryField } from '@/components/videos/CategoryField'
import { VideoUrlField } from '@/components/videos/VideoUrlField'
import { createVideo } from '@/lib/actions/videos'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'
import {
  PLATFORM_LABELS,
  readVideoFormValues,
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

type Props = {
  categories: string[]
  // 다른 앱에서 공유받은 값 (처음 화면에만 채운다)
  initialValues?: Partial<VideoFormValues>
}

export function VideoForm({ categories, initialValues }: Props) {
  const [state, formAction, isPending] = useActionState(submitVideo, {})
  const dateRef = useRef<HTMLInputElement>(null)
  // 한 번이라도 제출했으면 공유받은 값은 쓰지 않는다.
  // 등록에 성공한 뒤 빈 폼에 같은 링크가 다시 채워지지 않게 하기 위해서다
  const values: Partial<VideoFormValues> = state.submissionId
    ? (state.values ?? {})
    : (initialValues ?? {})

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
      className="space-y-5 rounded-lg bg-surface p-5 sm:p-6"
    >
      <h2 className="font-display text-2xl">새 영상 등록</h2>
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
        <CategoryField categories={categories} defaultValue={values.category} />
      </div>
      <VideoUrlField defaultValue={values.url} />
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
          영상을 등록했습니다.{' '}
          <Link
            href="/videos"
            className="font-medium underline underline-offset-4"
          >
            영상보기
          </Link>
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full text-base sm:w-auto`}
      >
        {isPending ? '저장 중…' : '등록하기'}
      </button>
    </form>
  )
}
