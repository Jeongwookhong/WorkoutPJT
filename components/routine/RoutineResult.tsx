import { VideoPlayer } from '@/components/videos/VideoPlayer'
import { ROUTINE_STAGE_LABELS, type Routine } from '@/lib/routine'
import { PLATFORM_LABELS } from '@/lib/videos'

// Claude가 짠 루틴을 순서대로 보여준다. 각 단계에서 영상을 바로 재생할 수 있다
export function RoutineResult({ routine }: { routine: Routine }) {
  return (
    <section aria-labelledby="routine-title" className="mt-8">
      <h2 id="routine-title" className="text-xl font-bold tracking-tight">
        {routine.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {routine.overview}
      </p>

      <ol className="mt-5 space-y-3">
        {routine.steps.map((step, index) => (
          <li
            // 같은 영상이 두 번 나올 수 있어 순서를 함께 키로 쓴다
            key={`${index}-${step.video.id}`}
            className="rounded-2xl border border-foreground/10 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="flex size-6 items-center justify-center rounded-full bg-accent font-bold text-background">
                {index + 1}
              </span>
              <span className="rounded-full bg-foreground/5 px-2 py-0.5">
                {ROUTINE_STAGE_LABELS[step.stage]}
              </span>
              <span className="rounded-full bg-accent/10 px-2 py-0.5 text-accent">
                {step.video.category}
              </span>
              <span className="text-muted">
                {PLATFORM_LABELS[step.video.platform]}
              </span>
            </div>
            <a
              href={step.video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block truncate font-medium underline-offset-4 hover:underline"
            >
              {step.video.label}
            </a>
            <p className="mt-1 text-sm font-semibold">{step.prescription}</p>
            <p className="mt-1 text-sm text-muted">{step.reason}</p>
            {step.video.embed && (
              <VideoPlayer
                embed={step.video.embed}
                label={step.video.label}
                url={step.video.url}
                platform={step.video.platform}
              />
            )}
          </li>
        ))}
      </ol>

      {routine.tips.length > 0 && (
        <ul className="mt-5 space-y-1 rounded-2xl bg-foreground/5 p-4 text-sm">
          {routine.tips.map((tip, index) => (
            // 같은 문장의 팁이 두 번 올 수 있어 순서를 함께 키로 쓴다
            <li key={`${index}-${tip}`}>💡 {tip}</li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">
        AI가 영상 제목과 메모만 보고 짠 루틴입니다. 몸 상태에 맞게 조절하세요.
      </p>
    </section>
  )
}
