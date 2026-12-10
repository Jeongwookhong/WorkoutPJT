import { VideoPlayer } from '@/components/videos/VideoPlayer'
import { ROUTINE_STAGE_LABELS, type Routine } from '@/lib/routine'

// Claude가 짠 루틴을 순서대로 보여준다. 각 단계에서 영상을 바로 재생할 수 있다
// 헬스장 화이트보드처럼 큰 번호를 따라 위에서 아래로 진행한다
export function RoutineResult({ routine }: { routine: Routine }) {
  return (
    <section aria-labelledby="routine-title" className="mt-10">
      <h2 id="routine-title" className="font-display text-3xl leading-tight">
        {routine.title}
      </h2>
      <p className="mt-2 max-w-prose leading-relaxed text-muted">
        {routine.overview}
      </p>

      <ol className="mt-6 divide-y divide-border overflow-hidden rounded-lg bg-surface">
        {routine.steps.map((step, index) => (
          <li
            // 같은 영상이 두 번 나올 수 있어 순서를 함께 키로 쓴다
            key={`${index}-${step.video.id}`}
            // 기술 연습(연습중 영상) 단계는 영상보기와 같은 노란 띠로 표시한다
            className={`flex gap-4 border-l-[6px] p-4 sm:gap-5 sm:p-5 ${
              step.stage === 'practice'
                ? 'border-practice'
                : 'border-transparent'
            }`}
          >
            <span
              aria-hidden="true"
              className="w-8 shrink-0 font-display text-4xl leading-none text-muted sm:w-10 sm:text-5xl"
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted">
                <span className="sr-only">{index + 1}단계, </span>
                {ROUTINE_STAGE_LABELS[step.stage]}
                <span className="ml-2 font-medium">{step.video.category}</span>
              </p>
              <a
                href={step.video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 line-clamp-2 text-lg leading-snug font-semibold break-all underline-offset-4 hover:underline"
              >
                {step.video.label}
              </a>
              {/* 운동 중에 가장 먼저 보는 정보라 크게 보여준다 */}
              <p className="mt-2 font-display text-xl">{step.prescription}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {step.reason}
              </p>
              {step.video.embed && (
                <VideoPlayer
                  embed={step.video.embed}
                  label={step.video.label}
                  url={step.video.url}
                  platform={step.video.platform}
                />
              )}
            </div>
          </li>
        ))}
      </ol>

      {routine.tips.length > 0 && (
        <div className="mt-6">
          <h3 className="font-display text-xl">오늘의 팁</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-practice">
            {routine.tips.map((tip, index) => (
              // 같은 문장의 팁이 두 번 올 수 있어 순서를 함께 키로 쓴다
              <li key={`${index}-${tip}`}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-6 text-xs text-muted">
        AI가 영상 제목과 메모만 보고 짠 루틴입니다. 몸 상태에 맞게 조절하세요.
      </p>
    </section>
  )
}
