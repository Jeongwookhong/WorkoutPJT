import Anthropic from '@anthropic-ai/sdk'

// Claude API 클라이언트. ANTHROPIC_API_KEY 환경 변수를 자동으로 읽는다
// 서버 전용: 키가 브라우저로 나가지 않도록 Server Action과 서버 코드에서만 import 한다
let client: Anthropic | null = null

export function hasAnthropicKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY)
}

export function getAnthropic() {
  // 요청마다 만들지 않고 한 번 만든 클라이언트를 재사용한다
  client ??= new Anthropic({
    // 헬스장에서 너무 오래 기다리지 않도록 60초에서 끊고, 일시적 오류는 한 번만 다시 시도한다
    timeout: 60_000,
    maxRetries: 1,
  })
  return client
}

export { Anthropic }
