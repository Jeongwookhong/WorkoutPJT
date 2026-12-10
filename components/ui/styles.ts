// 여러 화면에서 함께 쓰는 Tailwind 클래스
// 모서리: 패널 rounded-lg, 버튼과 입력칸 rounded-md, 칩 rounded-full (크기에 따라 위계를 둔다)
// 헬스장에서 손으로 누르기 쉽도록 버튼과 입력칸은 높이 44px 이상으로 한다

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export const fieldClass = `mt-2 block min-h-11 w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-base focus-visible:border-accent ${focusRing}`

const buttonBase = `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors disabled:opacity-60 ${focusRing}`

// 화면에서 가장 중요한 동작 (저장, 등록, 루틴 만들기)
export const primaryButtonClass = `${buttonBase} bg-accent text-on-accent hover:bg-accent/90`

// 보조 동작 (취소, 이동, 로그아웃)
export const secondaryButtonClass = `${buttonBase} border border-border bg-surface hover:border-foreground/40`

// 테두리 없는 작은 동작 (수정, 삭제처럼 목록 안에 반복되는 버튼)
export const quietButtonClass = `${buttonBase} px-3 font-medium text-muted hover:bg-foreground/5 hover:text-foreground`

// 페이지 제목 (체육관 포스터 글꼴)
export const pageTitleClass = 'font-display text-4xl leading-tight sm:text-5xl'

// 페이지 본문 영역
export const pageMainClass =
  'mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-16 sm:px-8 sm:pt-12'
