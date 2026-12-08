'use client'

import { useSearchParams } from 'next/navigation'

// /auth/callback 등에서 ?error=oauth로 돌아온 경우 안내 문구를 보여준다
export function OAuthErrorMessage() {
  const searchParams = useSearchParams()
  if (searchParams.get('error') !== 'oauth') {
    return null
  }
  return (
    <p role="alert" className="mt-4 text-sm text-danger">
      Google 로그인에 실패했습니다. 다시 시도해주세요.
    </p>
  )
}
