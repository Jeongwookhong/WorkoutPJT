'use client'

import { useActionState } from 'react'
import { fieldClass } from '@/components/ui/styles'
import { RoutineResult } from '@/components/routine/RoutineResult'
import { createRoutine } from '@/lib/actions/routine'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'
import { ROUTINE_NOTE_MAX_LENGTH } from '@/lib/routine'
import type { RoutineFormState } from '@/types'

// 서버에 닿지 못하면 페이지 전체가 오류 화면으로 바뀌지 않도록 폼 안에서 안내한다
async function submitRoutine(
  prevState: RoutineFormState,
  formData: FormData,
): Promise<RoutineFormState> {
  try {
    return await createRoutine(prevState, formData)
  } catch {
    return {
      error: NETWORK_ERROR_MESSAGE,
      categories: formData.getAll('category').map(String),
      note: String(formData.get('note') ?? ''),
      includePractice: formData.get('includePractice') === 'on',
      submissionId: crypto.randomUUID(),
    }
  }
}

export function RoutineForm({ categories }: { categories: string[] }) {
  const [state, formAction, isPending] = useActionState(submitRoutine, {})
  const selected = new Set(state.categories ?? [])

  return (
    <>
      <form
        // 제출 결과가 오면 다시 그려 고른 유형과 요청사항을 그대로 채운다
        key={state.submissionId}
        action={formAction}
        className="space-y-5 rounded-2xl border border-foreground/10 p-5 sm:p-6"
      >
        <fieldset>
          <legend className="text-sm font-medium">
            오늘의 타겟 부위{' '}
            <span className="font-normal text-muted">(여러 개 선택 가능)</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((name) => (
              <label key={name} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="category"
                  value={name}
                  defaultChecked={selected.has(name)}
                  className="peer sr-only"
                />
                {/* 체크박스 대신 눌러서 켜고 끄는 칩 모양으로 보여준다 */}
                <span className="block rounded-full border border-foreground/20 px-4 py-2 text-sm transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                  {name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-3 rounded-lg bg-foreground/5 p-3 text-sm">
          <input
            type="checkbox"
            name="includePractice"
            // 처음에는 켜 두고, 제출한 뒤에는 고른 값을 유지한다
            defaultChecked={state.includePractice ?? true}
            className="mt-0.5 size-4 accent-accent"
          />
          <span>
            <span className="font-medium">연습중 영상 포함</span>
            <span className="mt-0.5 block text-muted">
              부위와 상관없이 &apos;연습중&apos; 영상을 기술 연습 구간에
              넣습니다.
            </span>
          </span>
        </label>
        <label className="block text-sm font-medium">
          요청사항 <span className="font-normal text-muted">(선택)</span>
          <textarea
            name="note"
            rows={2}
            maxLength={ROUTINE_NOTE_MAX_LENGTH}
            defaultValue={state.note}
            placeholder="예: 30분 안에 끝내고 싶어요. 무릎이 조금 불편해요."
            className={fieldClass}
          />
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-danger">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 sm:w-auto"
        >
          {isPending ? '루틴 짜는 중… (10~30초)' : '루틴 만들기'}
        </button>
      </form>
      {state.routine && !isPending && <RoutineResult routine={state.routine} />}
    </>
  )
}
