'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getAuthErrorMessage } from '@/lib/auth-errors'
import { createClient } from '@/lib/supabase/server'
import type { AuthFormState } from '@/types'

// 브라우저 검증은 우회할 수 있으므로 서버에서 다시 확인한다
function readCredentials(formData: FormData) {
  const email = formData.get('email')
  const password = formData.get('password')
  return {
    email: typeof email === 'string' ? email.trim() : '',
    password: typeof password === 'string' ? password : '',
  }
}

export async function signIn(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData)
  if (!email || !password) {
    return { error: '이메일과 비밀번호를 입력해주세요.', email }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return { error: getAuthErrorMessage(error.code), email }
  }

  redirect('/dashboard')
}

export async function signUp(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData)
  if (!email || !password) {
    return { error: '이메일과 비밀번호를 입력해주세요.', email }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) {
    return { error: getAuthErrorMessage(error.code), email }
  }

  // 이메일 인증이 꺼져 있으면 가입과 동시에 로그인된다
  if (data.session) {
    redirect('/dashboard')
  }

  // 가입 여부가 노출되지 않도록 이미 가입된 이메일에도 같은 문구를 보여준다
  return {
    message:
      '인증 메일을 확인해주세요. 메일의 링크를 누른 뒤 로그인할 수 있습니다.',
  }
}

export async function signInWithGoogle() {
  // Next.js가 Server Action 요청의 Origin과 Host 일치를 검사하므로 Origin을 그대로 신뢰한다
  const origin = (await headers()).get('origin')
  if (!origin) {
    redirect('/sign-in?error=oauth')
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${origin}/auth/callback` },
  })
  if (error || !data.url) {
    console.error('Google 로그인 시작 실패:', error?.message)
    redirect('/sign-in?error=oauth')
  }

  // Google 로그인 화면으로 이동한다. 로그인 후 /auth/callback으로 돌아온다
  redirect(data.url)
}

export async function signOut() {
  const supabase = await createClient()
  // 다른 기기의 로그인은 유지하고 현재 기기만 로그아웃한다
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) {
    console.error('로그아웃 실패:', error.message)
  }
  redirect('/sign-in')
}
