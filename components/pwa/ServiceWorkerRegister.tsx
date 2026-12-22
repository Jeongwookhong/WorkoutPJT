'use client'

import { useEffect } from 'react'

// 서비스 워커(public/sw.js)를 등록한다. 화면에는 아무것도 그리지 않는다.
// 개발 모드에서는 등록하지 않는다: 코드를 고칠 때마다 서비스 워커가 끼어들면 헷갈리기 때문이다
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return

    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch(() => {
        // 등록에 실패해도 앱은 그대로 쓸 수 있으므로 무시한다 (오프라인 안내만 빠진다)
      })
  }, [])

  return null
}
