// Claude API 환경 변수는 이 파일에서만 읽는다 (서버 전용. NEXT_PUBLIC_ 변수에 넣지 않는다)
// SDK가 ANTHROPIC_API_KEY를 직접 읽지만, 설정 여부를 미리 확인해 친절한 오류를 보여주기 위해 쓴다
export function hasAnthropicKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY)
}
