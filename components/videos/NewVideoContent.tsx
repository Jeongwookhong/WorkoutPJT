import { redirect } from 'next/navigation'
import { AccountBar } from '@/components/videos/AccountBar'
import { VideoForm } from '@/components/videos/VideoForm'
import { getCategoryPageData } from '@/lib/queries/videos'
import { readSharedVideo, type SharedParams } from '@/lib/share'
import { DEFAULT_CATEGORIES } from '@/lib/videos'

type Props = { searchParams: Promise<Partial<SharedParams>> }

export async function NewVideoContent({ searchParams }: Props) {
  // proxy가 먼저 막지만, proxy를 거치지 않는 경우에도 안전하도록 다시 확인한다
  const result = await getCategoryPageData()
  if (result.status === 'signed-out') {
    redirect('/sign-in')
  }
  // 다른 앱에서 공유해 들어왔으면 링크·플랫폼·제목을 미리 채운다
  const { title, text, url } = await searchParams
  const shared = readSharedVideo({ title, text, url })

  return (
    <>
      <AccountBar email={result.email} />
      {!result.categories && (
        <p role="alert" className="mt-4 text-sm text-danger">
          추가한 유형을 불러오지 못해 기본 유형만 보여줍니다. 새로고침해주세요.
        </p>
      )}
      <div className="mt-8">
        <VideoForm
          categories={result.categories ?? DEFAULT_CATEGORIES}
          initialValues={shared}
        />
      </div>
    </>
  )
}
