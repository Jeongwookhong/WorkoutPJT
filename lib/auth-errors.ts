const messages: Record<string, string> = {
  invalid_credentials: '이메일 또는 비밀번호가 올바르지 않습니다.',
  email_not_confirmed:
    '이메일 인증이 필요합니다. 받은 메일의 링크를 눌러주세요.',
  user_already_exists: '이미 가입된 이메일입니다.',
  email_exists: '이미 가입된 이메일입니다.',
  weak_password: '더 안전한 비밀번호를 입력해주세요.',
  email_address_invalid: '사용할 수 없는 이메일 주소입니다.',
  email_address_not_authorized: '이 이메일 주소로는 메일을 보낼 수 없습니다.',
  signup_disabled: '현재 회원가입을 할 수 없습니다.',
  over_email_send_rate_limit:
    '메일 발송 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
  over_request_rate_limit: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
}

// Supabase 오류 코드를 사용자에게 보여줄 문구로 바꾼다
export function getAuthErrorMessage(code: string | undefined) {
  return (
    (code && messages[code]) ||
    '요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.'
  )
}
