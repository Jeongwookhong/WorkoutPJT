import { Hero } from '@/components/home/Hero'
import { PracticeBoard } from '@/components/home/PracticeBoard'
import { getHomeData } from '@/lib/queries/videos'

// 로그인 여부에 따라 소개 화면 또는 연습중 목록을 보여준다
export async function HomeContent() {
  const result = await getHomeData()
  if (result.status === 'signed-out') return <Hero />
  return (
    <PracticeBoard videos={result.status === 'ok' ? result.practicing : null} />
  )
}
