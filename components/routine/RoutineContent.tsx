import { redirect } from 'next/navigation'
import { RoutineForm } from '@/components/routine/RoutineForm'
import { AccountBar } from '@/components/videos/AccountBar'
import { getCategoryPageData } from '@/lib/queries/videos'
import { DEFAULT_CATEGORIES } from '@/lib/videos'

export async function RoutineContent() {
  // proxy가 먼저 막지만, proxy를 거치지 않는 경우에도 안전하도록 다시 확인한다
  const result = await getCategoryPageData()
  if (result.status === 'signed-out') {
    redirect('/sign-in')
  }

  return (
    <>
      <AccountBar email={result.email} />
      {!result.categories && (
        <p role="alert" className="mt-4 text-sm text-danger">
          추가한 유형을 불러오지 못해 기본 유형만 보여줍니다. 새로고침해주세요.
        </p>
      )}
      <div className="mt-8">
        <RoutineForm categories={result.categories ?? DEFAULT_CATEGORIES} />
      </div>
    </>
  )
}
