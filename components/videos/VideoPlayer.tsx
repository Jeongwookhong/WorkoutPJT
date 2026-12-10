'use client'

import { useState } from 'react'
import type { VideoEmbed } from '@/lib/embed'
import { PLATFORM_LABELS, type VideoPlatform } from '@/lib/videos'

type Props = {
  embed: VideoEmbed
  label: string
  url: string
  platform: VideoPlatform
}

// 목록에 플레이어를 한꺼번에 띄우면 느려지므로, 누른 영상만 불러온다
export function VideoPlayer({ embed, label, url, platform }: Props) {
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
      {open && (
        // 저작권 음악이 들어간 릴스 등은 플랫폼이 외부 재생을 막는다
        // 다른 사이트의 화면이라 막혔는지 알 수 없으므로 원본 열기 버튼을 항상 함께 보여준다
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block rounded-lg px-3 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent"
        >
          재생이 안 되면 ↗ {PLATFORM_LABELS[platform]}에서 열기
        </a>
      )}
    </div>
  )
}
