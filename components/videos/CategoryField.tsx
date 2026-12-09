'use client'

import { useRef, useState, useTransition } from 'react'
import { fieldClass } from '@/components/ui/styles'
import { addCategory } from '@/lib/actions/videos'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'
import { CATEGORY_MAX_LENGTH } from '@/lib/videos'

// 드롭다운의 "새 유형 추가" 항목 값. 실제 유형 이름과 겹치지 않도록 공백을 포함한다
const ADD_OPTION = ' add '

type Props = { categories: string[]; defaultValue?: string }

// 유형 드롭다운. 마지막 항목을 고르면 새 유형을 입력해 바로 추가할 수 있다
export function CategoryField({ categories, defaultValue = '' }: Props) {
  const [selected, setSelected] = useState(defaultValue)
  // 서버가 목록을 다시 보내기 전에도 추가한 유형이 바로 보이도록 따로 기억한다
  const [added, setAdded] = useState<string[]>([])
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  const options = [...new Set([...categories, ...added])]

  function handleSelect(value: string) {
    if (value === ADD_OPTION) {
      // 고르던 유형은 그대로 두고 입력칸만 연다
      setAdding(true)
      setError('')
      requestAnimationFrame(() => inputRef.current?.focus())
      return
    }
    setSelected(value)
  }

  function closeAdding() {
    setAdding(false)
    setDraft('')
    setError('')
  }

  function handleAdd() {
    setError('')
    startTransition(async () => {
      try {
        const result = await addCategory(draft)
        if (result.error || !result.name) {
          setError(result.error ?? '유형을 추가하지 못했습니다.')
          return
        }
        const name = result.name
        setAdded((prev) => [...prev, name])
        setSelected(name)
        closeAdding()
      } catch {
        setError(NETWORK_ERROR_MESSAGE)
      }
    })
  }

  return (
    <div className="text-sm font-medium">
      <label className="block">
        유형
        <select
          name="category"
          required
          value={selected}
          onChange={(e) => handleSelect(e.target.value)}
          className={fieldClass}
        >
          <option value="" disabled>
            선택
          </option>
          {options.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value={ADD_OPTION}>+ 새 유형 추가</option>
        </select>
      </label>
      {adding && (
        <div className="mt-2 space-y-2">
          <div className="flex gap-2">
            {/* name이 없어 영상 등록 폼과 함께 제출되지 않는다 */}
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                // Enter로 영상 등록 폼이 제출되지 않고 유형만 추가되게 한다
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAdd()
                }
                if (e.key === 'Escape') closeAdding()
              }}
              maxLength={CATEGORY_MAX_LENGTH}
              placeholder="예: 전신"
              aria-label="새 유형 이름"
              className={`${fieldClass} mt-0 min-w-0 flex-1`}
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={isPending || !draft.trim()}
              className="shrink-0 rounded-lg bg-accent px-3 font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
            >
              {isPending ? '추가 중…' : '추가'}
            </button>
            <button
              type="button"
              onClick={closeAdding}
              className="shrink-0 rounded-lg border border-foreground/20 px-3 transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent"
            >
              취소
            </button>
          </div>
          {error && (
            <p role="alert" className="font-normal text-danger">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
