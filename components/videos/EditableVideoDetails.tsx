'use client'

import { useRef, useState, useTransition, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { fieldClass } from '@/components/ui/styles'
import { updateVideoDetails } from '@/lib/actions/videos'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'
import {
  validateEditedUrl,
  validateVideoDetails,
  VIDEO_LIMITS,
} from '@/lib/videos'

const buttonClass =
  'rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60'

type Props = {
  id: string
  url: string
  title: string | null
  memo: string | null
  // 제목과 메모 사이에 보여줄 영상 플레이어 (수정 중에도 그대로 보여준다)
  children?: ReactNode
}

// 목록 카드의 제목과 메모. "수정"을 누르면 그 자리에서 링크, 제목, 메모를 고칠 수 있다
export function EditableVideoDetails({
  id,
  url,
  title,
  memo,
  children,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const label = title || url

  // 모드가 바뀌어도 키보드 포커스를 잃지 않도록, 화면을 바로 갱신한 뒤 포커스를 옮긴다
  function showEditor(show: boolean) {
    setError('')
    flushSync(() => setEditing(show))
    ;(show ? titleInputRef : editButtonRef).current?.focus()
  }

  function handleSubmit(formData: FormData) {
    const next = {
      url: String(formData.get('url') ?? '').trim(),
      title: String(formData.get('title') ?? '').trim(),
      memo: String(formData.get('memo') ?? '').trim(),
    }
    // 서버에 보내기 전에 같은 규칙으로 먼저 확인해 바로 안내한다
    const checked = validateEditedUrl(next.url)
    const invalid =
      'error' in checked
        ? checked.error
        : validateVideoDetails(next.title, next.memo)
    if (invalid) {
      setError(invalid)
      return
    }

    setError('')
    startTransition(async () => {
      let message: string | undefined
      try {
        message = (await updateVideoDetails(id, next)).error
      } catch {
        message = NETWORK_ERROR_MESSAGE
      }
      // 실패하면 입력한 내용을 그대로 두고 오류만 보여준다
      if (message) {
        setError(message)
        return
      }
      showEditor(false)
    })
  }

  if (editing) {
    return (
      <>
        <form
          action={handleSubmit}
          className="mt-1.5 space-y-3"
          // Esc로 수정을 취소한다
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !isPending) showEditor(false)
          }}
        >
          <label className="block text-sm font-medium">
            제목
            <input
              ref={titleInputRef}
              name="title"
              defaultValue={title ?? ''}
              maxLength={VIDEO_LIMITS.title}
              placeholder="영상 제목"
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium">
            영상 링크
            <input
              name="url"
              type="url"
              inputMode="url"
              required
              defaultValue={url}
              maxLength={VIDEO_LIMITS.url}
              placeholder="https://"
              className={fieldClass}
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              플랫폼은 링크에 맞춰 자동으로 바뀝니다.
            </span>
          </label>
          <label className="block text-sm font-medium">
            메모
            <textarea
              name="memo"
              rows={3}
              defaultValue={memo ?? ''}
              maxLength={VIDEO_LIMITS.memo}
              placeholder="자세 포인트, 세트 수 등"
              className={fieldClass}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className={`${buttonClass} bg-accent text-background hover:opacity-90`}
            >
              {isPending ? '저장 중…' : '저장'}
            </button>
            <button
              type="button"
              onClick={() => showEditor(false)}
              disabled={isPending}
              className={`${buttonClass} hover:bg-foreground/5`}
            >
              취소
            </button>
          </div>
        </form>
        {children}
      </>
    )
  }

  return (
    <>
      <div className="mt-1.5 flex items-center gap-1">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 flex-1 truncate font-medium underline-offset-4 hover:underline"
        >
          {label}
        </a>
        <button
          ref={editButtonRef}
          type="button"
          aria-label={`${label} 링크, 제목, 메모 수정`}
          onClick={() => showEditor(true)}
          className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
        >
          수정
        </button>
      </div>
      {children}
      {memo && (
        <p className="mt-1 text-sm break-words whitespace-pre-line text-muted">
          {memo}
        </p>
      )}
    </>
  )
}
