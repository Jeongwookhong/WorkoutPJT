// 테이블 생성 전 임시 타입. 아래 명령으로 재생성하면 이 파일을 덮어쓴다 (직접 수정 금지)
// npx supabase gen types typescript --local > types/database.types.ts
export type Database = {
  public: {
    Tables: { [_ in never]: never }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
