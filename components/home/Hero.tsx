import Link from 'next/link'
import {
  pageMainClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/ui/styles'
import { StagePlates } from '@/components/ui/StagePlates'
import type { VideoStatus } from '@/lib/videos'

// 영상이 거치는 단계. 실제로 이 순서대로 넘어가므로 위에서 아래로 보여준다
const LADDER: { status: VideoStatus; name: string; text: string }[] = [
  {
    status: 'waiting_1',
    name: '대기',
    text: '나중에 해볼 동작을 대기1~3으로 순서를 정해 쌓아둡니다.',
  },
  {
    status: 'practicing',
    name: '연습중',
    text: '지금 익히는 동작입니다. 루틴을 만들면 부위와 상관없이 기술 연습으로 들어갑니다.',
  },
  {
    status: 'routine',
    name: '루틴',
    text: '익숙해진 동작입니다. 오늘 고른 부위에 맞춰 AI가 순서를 짜 줍니다.',
  },
]

// 로그인하지 않은 사용자에게 보여주는 첫 화면
export function Hero() {
  return (
    <main className={pageMainClass}>
      <h1
        id="hero-title"
        className="font-display text-5xl leading-[1.1] sm:text-7xl"
      >
        저장한 운동 영상을
        <br />내 루틴으로
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
        유튜브, 인스타그램, 페이스북에서 본 운동 영상을 모아두고, 익숙해지는
        만큼 한 단계씩 올리세요.
      </p>

      <ol className="mt-10 border-l-2 border-border">
        {LADDER.map(({ status, name, text }) => (
          <li key={status} className="relative py-4 pl-5">
            <div className="flex items-center gap-3">
              <StagePlates
                status={status}
                className="shrink-0 text-foreground"
              />
              <h2 className="font-display text-2xl">{name}</h2>
            </div>
            <p className="mt-1.5 max-w-prose leading-relaxed text-muted">
              {text}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/sign-in" className={`${primaryButtonClass} min-w-32`}>
          로그인
        </Link>
        <Link href="/sign-up" className={`${secondaryButtonClass} min-w-32`}>
          회원가입
        </Link>
      </div>
    </main>
  )
}
