'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

type Props = { categories: string[]; selected: string | null }

// 영상보기의 유형 필터. 선택한 유형을 주소(?category=)에 담아 서버에서 거른 목록을 받는다
// 주소에 담기 때문에 새로고침하거나 링크를 공유해도 같은 화면이 나온다
export function CategoryFilter({ categories, selected }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleChange(value: string) {
    // 유형이 바뀌면 "더 보기"로 늘린 개수(limit)는 처음으로 돌린다
    const href = value
      ? `/videos?category=${encodeURIComponent(value)}`
      : '/videos'
    startTransition(() => router.push(href, { scroll: false }))
  }

  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      유형
      <select
        value={selected ?? ''}
        onChange={(e) => handleChange(e.target.value)}
        disabled={isPending}
        className="rounded-lg border border-foreground/20 bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
      >
        <option value="">전체</option>
        {categories.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
