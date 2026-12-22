// 서비스 워커: 설치한 앱에서 인터넷이 끊겼을 때 빈 화면 대신 안내 화면을 보여준다.
// 영상 목록 등은 로그인 사용자마다 다르고 자주 바뀌므로 저장(캐시)하지 않고 항상 서버에서 받는다.
// 이 파일은 빌드를 거치지 않는 브라우저용 JS라서 TypeScript가 아니다.

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#26282b">
<title>WorkoutPJT</title>
<style>
  body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 24px; box-sizing: border-box; background: #26282b; color: #eef0ee; font-family: system-ui, sans-serif; text-align: center; }
  h1 { margin: 0; font-size: 22px; }
  p { margin: 0; opacity: .8; line-height: 1.6; }
  button { margin-top: 8px; padding: 12px 24px; border: 0; border-radius: 8px; background: #1d5fc4; color: #fff; font-size: 16px; font-weight: 600; }
</style>
</head>
<body>
  <h1>인터넷에 연결되어 있지 않아요</h1>
  <p>연결을 확인한 뒤 다시 시도해 주세요.</p>
  <button onclick="location.reload()">다시 시도</button>
</body>
</html>`

// 새 버전이 올라오면 기다리지 않고 바로 교체한다 (캐시가 없어 교체해도 문제없다)
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) =>
  event.waitUntil(self.clients.claim()),
)

self.addEventListener('fetch', (event) => {
  // 페이지 이동만 다룬다. 이미지, 스크립트, Server Action 요청은 브라우저 기본 동작에 맡긴다
  if (event.request.mode !== 'navigate') return

  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(OFFLINE_HTML, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
    ),
  )
})
