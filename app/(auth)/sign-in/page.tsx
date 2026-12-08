import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/AuthForm'

export const metadata: Metadata = { title: '로그인 | WorkoutPJT' }

export default function SignInPage() {
  return <AuthForm mode="sign-in" />
}
