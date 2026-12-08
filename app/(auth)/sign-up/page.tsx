import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/AuthForm'

export const metadata: Metadata = { title: '회원가입 | WorkoutPJT' }

export default function SignUpPage() {
  return <AuthForm mode="sign-up" />
}
