import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AccountBar } from '@/components/videos/AccountBar'
import { VideoFilters } from '@/components/videos/VideoFilters'
import { VideoList } from '@/components/videos/VideoList'
import { getMyVideos, type VideoListFilters } from '@/lib/queries/videos'
import { STATUS_LABELS, VIDEO_PAGE_SIZE } from '@/lib/videos'

type Props = { limit: number; filters: VideoListFilters }

// 현재 필터를 유지한 채 더 많이 불러오는 주소
function moreHref(limit: number, { category, status }: VideoListFilters) {
  const params = new URLSearchParams({ limit: String(limit + VIDEO_PAGE_SIZE) })
  if (category) params.set('category', category)
  if (status) params.set('status', status)
  return `/videos?${params}`
}

// 목록 제목. 예: '하체 · 연습중', '대기1', '내 영상'
function listTitle({ category, status }: VideoListFilters) {
  const parts = [category, status && STATUS_LABELS[status]].filter(Boolean)
  return parts.length > 0 ? parts.join(' · ') : '내 영상'
}

export async function VideoListContent({ limit, filters }: Props) {
  const { category } = filters
  // proxy가 먼저 막지만, proxy를 거치지 않는 경우에도 안전하도록 다시 확인한다
  const result = await getMyVideos(limit, filters)
  if (result.status === 'signed-out') {
    redirect('/sign-in')
  }

  return (
    <>
      <AccountBar email={result.email} />
      <section aria-labelledby="video-list-title" className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="video-list-title" className="text-lg font-semibold">
            {listTitle(filters)}{' '}
            {result.status === 'ok' && (
              <span className="text-muted">{result.total}</span>
            )}
          </h2>
          {result.status === 'ok' && (
            <VideoFilters
              // 주소로 직접 들어온 유형이 목록에 없어도 선택된 상태로 보이게 한다
              categories={
                category && !result.categories.includes(category)
                  ? [...result.categories, category]
                  : result.categories
              }
              category={category}
              status={filters.status}
            />
          )}
        </div>
        {result.status === 'ok' && result.categoriesFailed && (
          <p role="alert" className="mb-4 text-sm text-danger">
            추가한 유형을 불러오지 못해 필터에는 기본 유형만 보여줍니다.
          </p>
        )}
        {result.status === 'error' ? (
          <p role="alert" className="text-danger">
            {result.message}
          </p>
        ) : (
          <>
            <VideoList
              videos={result.videos}
              currentYear={new Date().getUTCFullYear()}
              emptyMessage={
                category || filters.status
                  ? `'${listTitle(filters)}'에 해당하는 영상이 없습니다.`
                  : '아직 등록한 영상이 없습니다. 상단의 영상추가에서 첫 영상을 등록해보세요.'
              }
            />
            {result.total > result.videos.length && (
              <div className="mt-4 text-center">
                <Link
                  href={moreHref(limit, filters)}
                  scroll={false}
                  className="inline-block rounded-lg border border-foreground/20 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  더 보기 ({result.videos.length} / {result.total})
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
