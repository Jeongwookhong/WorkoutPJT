'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { quietButtonClass, secondaryButtonClass } from '@/components/ui/styles'
import type { VideoEmbed } from '@/lib/embed'
import { PLATFORM_LABELS, type VideoPlatform } from '@/lib/videos'

type Props = {
  embed: VideoEmbed
  label: string
  url: string
  platform: VideoPlatform
}

// 어떤 플레이어가 열리거나 재생을 시작했음을 다른 플레이어에 알리는 브라우저 이벤트
const PLAYER_ACTIVE_EVENT = 'video-player:active'

// 유튜브 플레이어(iframe)와 메시지를 주고받는 출처. lib/embed.ts의 주소와 맞춘다
const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com'

// 유튜브 플레이어가 보내는 재생 상태 값 중 '재생 중'
const YOUTUBE_PLAYING = 1

function announceActive(id: string) {
  window.dispatchEvent(new CustomEvent(PLAYER_ACTIVE_EVENT, { detail: id }))
}

// 유튜브 IFrame API의 postMessage 형식으로 명령을 보낸다 (enablejsapi=1 필요)
function sendToYouTube(iframe: HTMLIFrameElement | null, message: object) {
  iframe?.contentWindow?.postMessage(JSON.stringify(message), YOUTUBE_ORIGIN)
}

// 유튜브 플레이어가 보낸 메시지에서 재생 상태를 꺼낸다. 상태가 없으면 null
function readYouTubeState(data: unknown): number | null {
  if (typeof data !== 'string') return null
  try {
    const message: unknown = JSON.parse(data)
    if (typeof message !== 'object' || message === null) return null
    const { event, info } = message as { event?: unknown; info?: unknown }
    if (event === 'onStateChange' && typeof info === 'number') return info
    if (event === 'infoDelivery' && typeof info === 'object' && info !== null) {
      const state = (info as { playerState?: unknown }).playerState
      if (typeof state === 'number') return state
    }
  } catch {
    // 유튜브가 아닌 다른 형식의 메시지는 무시한다
  }
  return null
}

// 목록에 플레이어를 한꺼번에 띄우면 느려지므로, 누른 영상만 불러온다
export function VideoPlayer({ embed, label, url, platform }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const isYouTube = platform === 'youtube'
  const src = isYouTube ? `${embed.src}?enablejsapi=1` : embed.src

  // 다른 플레이어가 열리거나 재생을 시작하면 이 플레이어를 멈춘다.
  // 유튜브는 바깥에서 일시정지할 수 있어 그 자리에서 멈추고,
  // 인스타그램·페이스북은 제어할 방법이 없어 플레이어를 닫아(iframe 제거) 소리를 끈다
  useEffect(() => {
    if (!open) return
    function handleOtherActive(event: Event) {
      if ((event as CustomEvent<string>).detail === id) return
      if (isYouTube) {
        sendToYouTube(iframeRef.current, {
          event: 'command',
          func: 'pauseVideo',
          args: [],
        })
      } else {
        setOpen(false)
      }
    }
    window.addEventListener(PLAYER_ACTIVE_EVENT, handleOtherActive)
    return () =>
      window.removeEventListener(PLAYER_ACTIVE_EVENT, handleOtherActive)
  }, [open, id, isYouTube])

  // 열려 있는 유튜브 영상을 다시 재생해도 다른 영상이 멈추도록 재생 상태를 받아본다.
  // 플레이어가 준비되기 전에 보낸 구독 요청은 무시되므로, 첫 응답이 올 때까지 반복해서 보낸다
  useEffect(() => {
    if (!open || !isYouTube) return
    let playing = false
    let tries = 0
    const subscribe = window.setInterval(() => {
      tries += 1
      if (tries > 20) window.clearInterval(subscribe)
      sendToYouTube(iframeRef.current, {
        event: 'listening',
        id,
        channel: 'widget',
      })
    }, 500)

    function handleMessage(event: MessageEvent) {
      if (event.origin !== YOUTUBE_ORIGIN) return
      if (event.source !== iframeRef.current?.contentWindow) return
      window.clearInterval(subscribe)
      const state = readYouTubeState(event.data)
      if (state === null) return
      // 재생이 시작되는 순간에만 알린다 (재생 중에도 상태 메시지가 계속 오기 때문)
      if (state === YOUTUBE_PLAYING && !playing) announceActive(id)
      playing = state === YOUTUBE_PLAYING
    }
    window.addEventListener('message', handleMessage)
    return () => {
      window.clearInterval(subscribe)
      window.removeEventListener('message', handleMessage)
    }
  }, [open, id, isYouTube])

  function toggle() {
    if (!open) announceActive(id)
    setOpen((value) => !value)
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className={secondaryButtonClass}
      >
        {open ? '영상 닫기' : '▶ 앱에서 보기'}
      </button>
      {open && (
        <div
          className={`mt-3 overflow-hidden rounded-md bg-header ${
            embed.vertical ? 'aspect-[9/16] max-w-xs' : 'aspect-video w-full'
          }`}
        >
          <iframe
            ref={iframeRef}
            src={src}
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
          className={`${quietButtonClass} mt-1 -ml-3 text-accent hover:text-accent`}
        >
          재생이 안 되면 ↗ {PLATFORM_LABELS[platform]}에서 열기
        </a>
      )}
    </div>
  )
}
