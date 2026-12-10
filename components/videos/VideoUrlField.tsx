'use client'

import { useEffect, useRef, useState } from 'react'
import { fieldClass } from '@/components/ui/styles'
import { SavedVideoDialog } from '@/components/videos/SavedVideoDialog'
import { checkSavedVideo } from '@/lib/actions/videos'
import { getVideoKey } from '@/lib/embed'
import { VIDEO_LIMITS } from '@/lib/videos'
import type { SavedVideoMatch } from '@/lib/queries/videos'

// 입력을 멈춘 뒤 이만큼 기다렸다가 확인한다 (글자마다 서버에 묻지 않도록)
const CHECK_DELAY_MS = 500

// 영상 링크 입력칸. 이미 저장한 영상의 링크면 팝업으로 알려준다
export function VideoUrlField({ defaultValue }: { defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue ?? '')
  // 확인 결과는 어떤 영상(key)에 대한 것인지와 함께 저장한다
  const [check, setCheck] = useState<{
    key: string
    video: SavedVideoMatch | null
  } | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  // 같은 영상에 대해 팝업을 닫은 뒤 다시 띄우지 않도록 기억한다
  const dismissedKey = useRef<string | null>(null)

  const currentKey = getVideoKey(url)
  // 링크가 바뀌면 이전 링크의 결과는 보여주지 않는다
  const saved = check && check.key === currentKey ? check.video : null

  useEffect(() => {
    if (!currentKey) return

    // 입력이 바뀌면 이전 확인은 버린다 (늦게 도착한 응답이 덮어쓰지 않게)
    let ignore = false
    const timer = setTimeout(async () => {
      try {
        const result = await checkSavedVideo(url)
        if (ignore) return
        setCheck({ key: currentKey, video: result.video ?? null })
        if (result.video && dismissedKey.current !== currentKey) {
          setDialogOpen(true)
        }
      } catch {
        // 확인에 실패해도 등록은 할 수 있어야 한다. 저장할 때 서버가 다시 확인한다
      }
    }, CHECK_DELAY_MS)

    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [url, currentKey])

  function handleClose() {
    setDialogOpen(false)
    dismissedKey.current = currentKey
  }

  return (
    <>
      <label className="block text-sm font-medium">
        영상 링크
        <input
          type="url"
          name="url"
          required
          maxLength={VIDEO_LIMITS.url}
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          aria-describedby={saved ? 'saved-video-note' : undefined}
          className={fieldClass}
        />
      </label>
      {saved && (
        <p
          id="saved-video-note"
          role="status"
          className="-mt-2 text-sm text-danger"
        >
          이미 저장된 영상입니다.
        </p>
      )}
      <SavedVideoDialog
        video={dialogOpen ? saved : null}
        onClose={handleClose}
      />
    </>
  )
}
