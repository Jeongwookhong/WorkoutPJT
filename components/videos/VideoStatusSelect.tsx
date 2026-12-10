'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { StagePlates } from '@/components/ui/StagePlates'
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
      {/* 원판 그림과 단계 드롭다운. 단계를 바꾸면 원판도 바로 바뀐다 */}
      <div className="flex items-center gap-1">
        <StagePlates status={optimisticStatus} className="shrink-0" />
        <select
          aria-label={`${label} 단계`}
          value={optimisticStatus}
          onChange={(e) => handleChange(e.target.value)}
          disabled={isPending}
          className="min-h-11 rounded-md border border-border bg-surface py-2 pr-2 pl-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          {Object.entries(STATUS_LABELS).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
