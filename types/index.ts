// 앱 전용 타입 정의

import type { Routine } from '@/lib/routine'
import type { VideoFormValues } from '@/lib/videos'

// 로그인 / 회원가입 폼의 Server Action 결과
export type AuthFormState = {
  error?: string
  message?: string
  // 실패해도 이메일을 다시 입력하지 않도록 돌려준다
  email?: string
}

// 영상 등록 폼의 Server Action 결과
export type VideoFormState = {
  // 제출할 때마다 바뀌는 값. 폼을 다시 그려 드롭다운까지 입력값을 복원한다
  submissionId?: string
  error?: string
  success?: boolean
  // 실패했을 때 입력값을 다시 채우기 위해 돌려준다
  values?: VideoFormValues
}

// 목록의 상태 변경 / 삭제 결과
export type ActionResult = { error?: string }

// 유형 추가 결과. 성공하면 저장된(정리된) 이름을 돌려준다
export type CategoryActionResult = { name?: string; error?: string }

// 루틴 만들기 결과. 실패해도 고른 유형과 요청사항을 다시 채운다
export type RoutineFormState = {
  submissionId?: string
  error?: string
  routine?: Routine
  categories?: string[]
  note?: string
  // '연습중' 영상을 부위와 상관없이 함께 넣을지
  includePractice?: boolean
}
