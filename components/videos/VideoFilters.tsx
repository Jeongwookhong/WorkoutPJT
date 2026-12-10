'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { StagePlates } from '@/components/ui/StagePlates'
import { STATUS_LABELS, type VideoStatus } from '@/lib/videos'

type Filters = { category: string | null; status: VideoStatus | null }
type Props = Filters & { categories: string[] }

// 필터 값을 담은 영상보기 주소. 필터가 바뀌면 "더 보기"로 늘린 개수(limit)는 처음으로 돌린다
function filterHref({ category, status }: Filters) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (status) params.set('status', status)
  const query = params.toString()
  return query ? `/videos?${query}` : '/videos'
}

const STATUS_OPTIONS = [
  null,
  ...(Object.keys(STATUS_LABELS) as VideoStatus[]),
] as const

const chipClass =
  'inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

// 영상보기의 단계, 유형 필터. 선택한 값을 주소(?status=, ?category=)에 담아 서버에서 거른 목록을 받는다
// 주소에 담기 때문에 새로고침하거나 링크를 공유해도 같은 화면이 나온다
export function VideoFilters({ categories, category, status }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function changeCategory(value: string) {
    const href = filterHref({ category: value || null, status })
    startTransition(() => router.push(href, { scroll: false }))
  }

  return (
    <div className="space-y-3">
      {/* 단계는 헬스장에서 한 번에 누를 수 있게 칩으로 둔다. 좁은 화면에서는 가로로 밀어서 본다 */}
      <nav aria-label="단계별 보기" className="-mx-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {STATUS_OPTIONS.map((value) => {
            const selected = value === status
            return (
              <li key={value ?? 'all'}>
                <Link
                  href={filterHref({ category, status: value })}
                  scroll={false}
                  aria-current={selected ? 'page' : undefined}
                  className={`${chipClass} ${
                    selected
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-surface hover:border-foreground/40'
                  }`}
                >
                  {value && (
                    <StagePlates status={value} className="-my-1 -ml-1" />
                  )}
                  {value ? STATUS_LABELS[value] : '전체'}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <label className="flex items-center gap-2 text-sm font-semibold">
        유형
        <select
          value={category ?? ''}
          onChange={(e) => changeCategory(e.target.value)}
          disabled={isPending}
          className="min-h-11 rounded-md border border-border bg-surface px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          <option value="">전체</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
