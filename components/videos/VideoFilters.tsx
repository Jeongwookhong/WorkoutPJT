'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { isOneOf, STATUS_LABELS, type VideoStatus } from '@/lib/videos'

type Filters = { category: string | null; status: VideoStatus | null }
type Props = Filters & { categories: string[] }

const selectClass =
  'rounded-lg border border-foreground/20 bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60'

// 필터 값을 담은 영상보기 주소. 필터가 바뀌면 "더 보기"로 늘린 개수(limit)는 처음으로 돌린다
function filterHref({ category, status }: Filters) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (status) params.set('status', status)
  const query = params.toString()
  return query ? `/videos?${query}` : '/videos'
}

// 영상보기의 유형, 단계 필터. 선택한 값을 주소(?category=, ?status=)에 담아 서버에서 거른 목록을 받는다
// 주소에 담기 때문에 새로고침하거나 링크를 공유해도 같은 화면이 나온다
export function VideoFilters({ categories, category, status }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function apply(next: Partial<Filters>) {
    const href = filterHref({ category, status, ...next })
    startTransition(() => router.push(href, { scroll: false }))
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm font-medium">
        유형
        <select
          value={category ?? ''}
          onChange={(e) => apply({ category: e.target.value || null })}
          disabled={isPending}
          className={selectClass}
        >
          <option value="">전체</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm font-medium">
        단계
        <select
          value={status ?? ''}
          onChange={(e) => {
            const value = e.target.value
            apply({ status: isOneOf(value, STATUS_LABELS) ? value : null })
          }}
          disabled={isPending}
          className={selectClass}
        >
          <option value="">전체</option>
          {Object.entries(STATUS_LABELS).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
