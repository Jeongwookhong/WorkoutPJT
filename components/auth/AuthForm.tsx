'use client'

import Link from 'next/link'
import { Suspense, useActionState } from 'react'
import { signIn, signUp } from '@/lib/actions/auth'
import type { AuthFormState } from '@/types'
import { fieldClass } from '@/components/ui/styles'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import { OAuthErrorMessage } from '@/components/auth/OAuthErrorMessage'

const modes = {
  'sign-in': {
    action: signIn,
    title: '로그인',
    passwordAutoComplete: 'current-password',
    // 예전 규칙으로 만든 비밀번호도 로그인할 수 있도록 길이를 제한하지 않는다
    minLength: undefined,
    switchText: '아직 계정이 없으신가요?',
    switchHref: '/sign-up',
    switchLabel: '회원가입',
  },
  'sign-up': {
    action: signUp,
    title: '회원가입',
    passwordAutoComplete: 'new-password',
    minLength: 6,
    switchText: '이미 계정이 있으신가요?',
    switchHref: '/sign-in',
    switchLabel: '로그인',
  },
} as const

export function AuthForm({ mode }: { mode: keyof typeof modes }) {
  const config = modes[mode]
  const [state, formAction, isPending] = useActionState<
    AuthFormState,
    FormData
  >(config.action, {})

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-3xl font-bold tracking-tight">{config.title}</h1>
      {/* 주소의 쿼리 값은 요청 시점에만 알 수 있으므로 Suspense로 감싼다 */}
      <Suspense>
        <OAuthErrorMessage />
      </Suspense>
      <div className="mt-8">
        <GoogleSignInButton />
      </div>
      <div className="mt-6 flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-foreground/15" />
        또는 이메일로 {config.title}
        <span className="h-px flex-1 bg-foreground/15" />
      </div>
      <form action={formAction} className="mt-6 space-y-5">
        <label className="block text-sm font-medium">
          이메일
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            defaultValue={state.email}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-medium">
          비밀번호
          <input
            type="password"
            name="password"
            required
            minLength={config.minLength}
            autoComplete={config.passwordAutoComplete}
            className={fieldClass}
          />
        </label>
        {config.minLength && (
          <p className="text-sm text-muted">
            비밀번호는 {config.minLength}자 이상 입력해주세요.
          </p>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-danger">
            {state.error}
          </p>
        )}
        {state.message && (
          <p role="status" className="text-sm text-accent">
            {state.message}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          {isPending ? '처리 중…' : config.title}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        {config.switchText}{' '}
        <Link
          href={config.switchHref}
          className="font-medium text-accent underline underline-offset-4"
        >
          {config.switchLabel}
        </Link>
      </p>
    </div>
  )
}
