import Link from 'next/link'
import { redirect } from 'next/navigation'
import { VideoForm } from '@/components/videos/VideoForm'
import { VideoList } from '@/components/videos/VideoList'
import { signOut } from '@/lib/actions/auth'
import { getMyVideos } from '@/lib/queries/videos'
import { VIDEO_PAGE_SIZE } from '@/lib/videos'

export async function DashboardContent({ limit }: { limit: number }) {
  // proxy가 먼저 막지만, proxy를 거치지 않는 경우에도 안전하도록 다시 확인한다
  const result = await getMyVideos(limit)
  if (result.status === 'signed-out') {
    redirect('/sign-in')
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{result.email}</p>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-lg border border-foreground/20 px-3 py-2 text-sm font-medium transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-accent"
          >
            로그아웃
          </button>
        </form>
      </div>
      <div className="mt-8 space-y-8">
        <VideoForm />
        <section aria-labelledby="video-list-title">
          <h2 id="video-list-title" className="mb-4 text-lg font-semibold">
            내 영상{' '}
            {result.status === 'ok' && (
              <span className="text-muted">{result.total}</span>
            )}
          </h2>
          {result.status === 'error' ? (
            <p role="alert" className="text-danger">
              {result.message}
            </p>
          ) : (
            <>
              <VideoList
                videos={result.videos}
                currentYear={new Date().getUTCFullYear()}
              />
              {result.total > result.videos.length && (
                <div className="mt-4 text-center">
                  <Link
                    href={`/dashboard?limit=${limit + VIDEO_PAGE_SIZE}`}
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
      </div>
    </>
  )
}
