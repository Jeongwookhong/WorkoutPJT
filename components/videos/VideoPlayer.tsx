'use client'

import { useState } from 'react'
import type { VideoEmbed } from '@/lib/embed'

type Props = { embed: VideoEmbed; label: string }

// 목록에 플레이어를 한꺼번에 띄우면 느려지므로, 누른 영상만 불러온다
export function VideoPlayer({ embed, label }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="rounded-lg border border-foreground/20 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {open ? '닫기' : '▶ 앱에서 보기'}
      </button>
      {open && (
        <div
          className={`mt-3 overflow-hidden rounded-xl bg-foreground/5 ${
            embed.vertical ? 'aspect-[9/16] max-w-xs' : 'aspect-video w-full'
          }`}
        >
          <iframe
            src={embed.src}
            title={`${label} 영상`}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>
      )}
    </div>
  )
}
