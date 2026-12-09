'use client'

import { useEffect } from 'react'

type Props = { error: unknown; retry: () => void }

// 영상 페이지에서 예상하지 못한 오류가 나면 페이지 대신 보여준다
export function VideoPageError({ error, retry }: Props) {
  useEffect(() => {
    console.error('영상 페이지 오류:', error)
  }, [error])

  return (
    <div role="alert" className="mt-8 rounded-2xl border border-danger/30 p-6">
      <h2 className="text-lg font-semibold">문제가 발생했습니다</h2>
      <p className="mt-2 text-sm text-muted">
        인터넷 연결을 확인하고 다시 시도해주세요.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        다시 시도
      </button>
    </div>
  )
}
