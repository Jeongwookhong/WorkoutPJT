import type { Metadata, Viewport } from 'next'
import { Black_Han_Sans, IBM_Plex_Sans_KR } from 'next/font/google'
import { Header } from '@/components/layout/Header'
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister'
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
  // 아이폰에서 '홈 화면에 추가'한 앱을 주소창 없이 열고, 홈 화면 이름을 정한다
  // 상태 표시줄은 기본값으로 두어 iOS가 위 viewport의 themeColor(헤더 색)를 쓰게 한다
  appleWebApp: {
    capable: true,
    title: 'WorkoutPJT',
    statusBarStyle: 'default',
  },
}

// 휴대폰 상태 표시줄과 주소창 색을 헤더 색과 맞춘다 (globals.css의 --header)
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#26282b' },
    { media: '(prefers-color-scheme: dark)', color: '#151719' },
  ],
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
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
