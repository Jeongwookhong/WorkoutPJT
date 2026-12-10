# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Supabase 프로젝트. 메인 페이지와 이메일/비밀번호 및 Google 로그인, 회원가입, 영상추가(`/videos/new`), 영상보기(`/videos`) 페이지가 있다. 영상추가에서 운동 영상을 등록하고, 영상보기에서 유형·단계별 조회(`?category=`, `?status=`), 앱 안 재생, 링크·제목·메모 수정(플랫폼은 링크로 자동 판별), 단계 변경, 삭제를 한다. 단계(`status`)는 대기1~3 → 연습중 → 루틴 순서로 넘어가는 숙련 단계다. DB 테이블은 `workout_videos`, `video_categories`이며 마이그레이션은 `supabase/migrations/`에 있다. 선택지(플랫폼, 단계)의 화면 이름, 기본 유형(`DEFAULT_CATEGORIES`), 링크 검증 규칙은 `lib/videos.ts`에 있고, DB의 enum과 check 제약과 맞춰야 한다. 유형은 기본 유형(코드)과 사용자가 추가한 유형(`video_categories`)을 합친 것이며, `workout_videos.category`에는 유형 이름을 그대로 저장한다. 앱 안 재생 주소와 중복 확인용 영상 키(`getVideoKey`)는 `lib/embed.ts`가 저장된 링크로 만든다. 영상추가에서 링크를 입력하면 같은 영상이 이미 있는지 확인해 팝업을 띄우고, 저장할 때도 서버에서 다시 막는다. 루틴(`/routine`)은 고른 유형의 '루틴' 단계 영상과 (선택 시) 유형과 상관없는 '연습중' 영상을 `lib/actions/routine.ts`에서 조회해 `lib/claude/routine.ts`가 Claude API(structured output)로 순서를 짜고, 응답의 영상 id를 실제 영상과 다시 맞춘다. Claude 호출은 서버에서만 하고 키는 `ANTHROPIC_API_KEY`(서버 전용)다.

상위 폴더의 `../CLAUDE.md`에 여러 프로젝트의 공통 규칙이 있지만 이 Git 저장소 밖에 있다.

## 명령어

```bash
npm run dev            # http://localhost:3000
npm run build
npm run lint           # 파일 하나만: npm run lint -- app/page.tsx
npm run format         # 검사만: npm run format:check
npx supabase start     # 로컬 Supabase (Docker 필요)
npx supabase db reset  # 마이그레이션 + seed.sql 적용
npx supabase gen types typescript --local > types/database.types.ts
```

- 테스트 러너는 아직 없다. 변경 후 `lint`, `format:check`, `build`를 통과시킨다.
- `npm`을 찾을 수 없으면 nvm이 로드되지 않은 셸이다: `. ~/.nvm/nvm.sh`
- 최초 설정: `.env.example`을 `.env`로 복사하고 Supabase 값을 채운다.

## 아키텍처

### Supabase 접근

- 컴포넌트에서 클라이언트를 직접 만들지 않는다. 브라우저는 `lib/supabase/client.ts`, 서버 컴포넌트와 Server Action은 `lib/supabase/server.ts`의 `createClient()`(async)를 쓴다.
- 환경 변수는 `lib/supabase/env.ts`(Supabase), `lib/claude/env.ts`(Claude)를 통해서만 읽는다. `NEXT_PUBLIC_` 값은 빌드 시 치환되므로 `process.env[key]` 같은 동적 접근은 브라우저에서 동작하지 않는다.
- 세션 갱신: `proxy.ts` → `lib/supabase/proxy.ts`의 `updateSession()`. 서버 컴포넌트는 쿠키를 쓸 수 없어 `server.ts`의 `setAll` 실패를 무시하고, 갱신은 proxy가 전담한다. `getClaims()` 호출과 `setAll`의 캐시 방지 헤더 복사를 제거하지 않는다.
- proxy는 로그인하지 않은 사용자의 `/videos`, `/routine`(하위 경로 포함) 접근을 `/sign-in`으로, 예전 `/dashboard` 주소는 `next.config.ts`에서 `/videos`로 보내고, 로그인한 사용자의 `/sign-in`, `/sign-up` 접근을 `/videos`로 보낸다(GET/HEAD만). **proxy만 믿지 말고** 보호할 페이지와 Server Action에서 `lib/queries/auth.ts`의 `getCurrentUser()`로 다시 확인하고, 데이터는 RLS로 보호한다.
- Google 로그인은 `signInWithGoogle` Server Action → Google → `app/auth/callback/route.ts`(code를 세션으로 교환) → `/videos` 순서로 진행된다. 실패하면 `/sign-in?error=oauth`로 보낸다. 배포 주소가 바뀌면 Supabase의 Redirect URLs에 `<주소>/auth/callback`을 추가해야 한다.
- 환경 변수가 없으면 개발 모드에서는 세션 갱신을 건너뛰고, 프로덕션에서는 오류가 난다.
- `types/database.types.ts`는 CLI 로그인 전이라 생성 형식에 맞춰 임시로 작성한 타입이다. 스키마를 바꾸면 `npx supabase gen types typescript --project-id qmgvrggpvvfwuzlpuncq > types/database.types.ts`로 재생성한다(로그인 필요).

### 데이터 흐름

조회는 `lib/queries/`, 변경은 `lib/actions/`(Server Action)에 둔다. `app/api/`는 웹훅 등 외부 호출용으로만 쓴다. 스키마 변경은 `supabase/migrations/`에 RLS 정책과 함께 작성한다.

### Next.js 16 주의점

- 이 버전은 이전 버전과 API가 다르다. 모르는 API는 `node_modules/next/dist/docs/`에서 확인한다.
- 데이터를 바꾼 Server Action은 `next/cache`의 `refresh()`로 화면을 갱신한다.
- Server Action을 부르는 클라이언트 코드는 `try/catch`로 네트워크 실패를 잡아 `lib/network-error.ts`의 문구를 보여준다. 잡지 못한 오류는 `app/videos/error.tsx`가 처리한다.
- 영상보기 목록은 `?limit=` 주소 값으로 "더 보기"를 구현한다(`lib/videos.ts`의 `VIDEO_PAGE_SIZE`, `parseVideoLimit`).
- `cacheComponents`가 켜져 있다. 쿠키나 Supabase 조회 같은 요청 시점 데이터는 `<Suspense>` 안에서 읽고, 캐시할 데이터에는 `'use cache'`를 쓴다. `dynamic`, `revalidate`, `fetchCache`, `runtime` 라우트 설정은 쓰지 않는다.
- `middleware.ts`는 지원 중단되어 `proxy.ts`를 쓴다. `middleware.ts`를 함께 두면 빌드가 실패한다. proxy는 Node.js 런타임에서 실행되며 `runtime` 설정을 넣으면 오류가 난다.
- `next.config.ts`의 `agentRules: false`는 `next dev`가 `AGENTS.md`를 자동 생성하지 않게 한다.

### 디자인 (플레이트 랙)

색 토큰은 `app/globals.css`의 `:root`(라이트)와 다크 모드 블록에 있다. 원판 색이 숙련 단계를 뜻한다: `plate`(회색, 대기), `practice`(노랑, 연습중), `accent`(파랑, 루틴과 주요 버튼). 단계 그림은 `components/ui/StagePlates.tsx`, 버튼·입력칸·페이지 제목 클래스는 `components/ui/styles.ts`에 모여 있다. 글꼴은 제목 Black Han Sans(`font-display`), 본문 IBM Plex Sans KR. 홈(`/`)은 로그인 시 연습중 영상 목록, 비로그인 시 소개 화면이다.

### Tailwind 4

CSS 처리는 PostCSS가 아니라 `next.config.ts`의 `@tailwindcss/turbopack` 로더가 한다. 테마 토큰은 `tailwind.config.ts`가 아니라 `app/globals.css`의 `@theme`에 정의한다.

## 규칙

- **외부 라이브러리를 추가하기 전에 반드시 사용자에게 먼저 묻는다.** 용도, 필요한 이유, 대안을 설명하고 승인을 받기 전에는 `npm install`이나 `package.json` 수정을 하지 않는다. npm만 사용한다.
- **코드 주석은 한국어로 작성한다.** 식별자는 영어로 쓴다. `any`를 피하고, 불가피하면 이유를 주석으로 남긴다.
- **컴포넌트 파일은 `/components`에 추가한다.** 범용 UI는 `components/ui/`, 헤더·푸터 등은 `components/layout/`, 나머지는 `components/<기능>/`에 두고 파일명은 `PascalCase.tsx`로 한다. `app/`에는 `page.tsx`, `layout.tsx` 같은 라우트 파일만 둔다.
- **코드를 수정한 뒤에는 `npm run lint`를 실행해 경고가 하나도 없는지 확인한다.** 경고만 있으면 종료 코드가 0이므로 출력 내용을 확인한다.
- import는 `@/` 별칭을 쓴다.
- 기본은 Server Component이고, 이미지는 `next/image`를 쓴다.
- Supabase 쿼리의 `error`는 항상 처리한다. `SUPABASE_SERVICE_ROLE_KEY`는 서버 코드에서만 쓴다.
- 환경 변수를 추가하면 `.env.example`에도 키 이름을 추가한다.
