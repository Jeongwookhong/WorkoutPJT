'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { updateVideoStatus } from '@/lib/actions/videos'
import { NETWORK_ERROR_MESSAGE } from '@/lib/network-error'
import { isOneOf, STATUS_LABELS, type VideoStatus } from '@/lib/videos'

type Props = { id: string; status: VideoStatus; label: string }

export function VideoStatusSelect({ id, status, label }: Props) {
  // 서버 응답을 기다리지 않고 바로 바뀐 값을 보여주고, 실패하면 원래 값으로 돌아간다
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleChange(next: string) {
    if (!isOneOf(next, STATUS_LABELS)) return
    setError('')
    startTransition(async () => {
      setOptimisticStatus(next)
      try {
        const result = await updateVideoStatus(id, next)
        if (result.error) setError(result.error)
      } catch {
        setError(NETWORK_ERROR_MESSAGE)
      }
    })
  }

  return (
    <div>
      <select
        aria-label={`${label} 상태`}
        value={optimisticStatus}
        onChange={(e) => handleChange(e.target.value)}
        disabled={isPending}
        className="rounded-lg border border-foreground/20 bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
      >
        {Object.entries(STATUS_LABELS).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
