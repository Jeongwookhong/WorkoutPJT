// 대시보드 데이터를 불러오는 동안 보여줄 자리 표시 화면
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="불러오는 중" className="animate-pulse">
      <div className="mt-4 h-5 w-48 rounded bg-foreground/10" />
      <div className="mt-8 h-72 rounded-2xl bg-foreground/5" />
      <div className="mt-8 h-6 w-24 rounded bg-foreground/10" />
      <div className="mt-4 space-y-px overflow-hidden rounded-2xl">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 bg-foreground/5" />
        ))}
      </div>
    </div>
  )
}
