'use client'

import { useRef, useState, useTransition } from 'react'
import { flushSync } from 'react-dom'
import { deleteVideo } from '@/lib/actions/videos'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'

const buttonClass =
  'inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60'

type Props = { id: string; label: string }

export function DeleteVideoButton({ id, label }: Props) {
  // 실수로 지우지 않도록 한 번 더 확인한다 (브라우저 confirm 창 대신 버튼으로 확인)
  const [confirming, setConfirming] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const deleteRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)

  // 버튼이 바뀌어도 키보드 포커스를 잃지 않도록, 화면을 바로 갱신한 뒤 포커스를 옮긴다
  function showConfirm(show: boolean) {
    flushSync(() => setConfirming(show))
    ;(show ? confirmRef : deleteRef).current?.focus()
  }

  function handleDelete() {
    setError('')
    startTransition(async () => {
      let message: string | undefined
      try {
        message = (await deleteVideo(id)).error
      } catch {
        message = NETWORK_ERROR_MESSAGE
      }
      // 성공하면 목록이 갱신되며 이 항목이 사라지므로 실패했을 때만 되돌린다
      if (message) {
        setError(message)
        showConfirm(false)
      }
    })
  }

  return (
    <div className="flex flex-col items-end">
      {confirming ? (
        <div className="flex gap-1">
          <button
            ref={confirmRef}
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className={`${buttonClass} bg-danger text-surface`}
          >
            {isPending ? '삭제 중…' : '삭제 확인'}
          </button>
          <button
            type="button"
            onClick={() => showConfirm(false)}
            disabled={isPending}
            className={`${buttonClass} hover:bg-foreground/5`}
          >
            취소
          </button>
        </div>
      ) : (
        <button
          ref={deleteRef}
          type="button"
          aria-label={`${label} 삭제`}
          onClick={() => showConfirm(true)}
          className={`${buttonClass} text-danger hover:bg-danger/10`}
        >
          삭제
        </button>
      )}
      {error && (
        <p
          role="alert"
          className="mt-1 max-w-48 text-right text-xs text-danger"
        >
          {error}
        </p>
      )}
    </div>
  )
}
