import type { Metadata } from 'next'
import { Black_Han_Sans, IBM_Plex_Sans_KR } from 'next/font/google'
import { Header } from '@/components/layout/Header'
import './globals.css'

// 제목용: 체육관 포스터처럼 굵고 각진 한글 글꼴
// 한글 글자 파일은 실제로 쓰는 글자만 브라우저가 받으므로 미리 불러오지(preload) 않는다
const blackHanSans = Black_Han_Sans({
  variable: '--font-black-han',
  weight: '400',
  subsets: ['latin'],
  preload: false,
})

// 본문용: 작은 크기에서도 또렷한 한글 글꼴
const plexSansKr = IBM_Plex_Sans_KR({
  variable: '--font-plex-kr',
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  preload: false,
})

export const metadata: Metadata = {
  title: 'WorkoutPJT',
  description: '운동을 간단하게 기록하고 변화를 한눈에 확인하는 서비스',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="ko"
      className={`${blackHanSans.variable} ${plexSansKr.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        {children}
      </body>
    </html>
  )
}
