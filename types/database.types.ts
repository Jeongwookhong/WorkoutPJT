// Supabase CLI 로그인 전이라 생성 결과와 같은 형식으로 임시 작성했다 (직접 수정 금지)
// CLI 로그인 후 아래 명령으로 재생성하면 이 파일을 덮어쓴다
// npx supabase gen types typescript --project-id qmgvrggpvvfwuzlpuncq > types/database.types.ts
export type Database = {
  public: {
    Tables: {
      video_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      workout_videos: {
        Row: {
          created_at: string
          id: string
          memo: string | null
          platform: Database['public']['Enums']['video_platform']
          status: Database['public']['Enums']['video_status']
          category: string
          title: string | null
          updated_at: string
          url: string
          user_id: string
          workout_date: string
        }
        Insert: {
          created_at?: string
          id?: string
          memo?: string | null
          platform: Database['public']['Enums']['video_platform']
          status?: Database['public']['Enums']['video_status']
          category: string
          title?: string | null
          updated_at?: string
          url: string
          user_id?: string
          workout_date?: string
        }
        Update: {
          created_at?: string
          id?: string
          memo?: string | null
          platform?: Database['public']['Enums']['video_platform']
          status?: Database['public']['Enums']['video_status']
          category?: string
          title?: string | null
          updated_at?: string
          url?: string
          user_id?: string
          workout_date?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: {
      video_platform: 'youtube' | 'facebook' | 'instagram'
      video_status:
        | 'waiting_1'
        | 'waiting_2'
        | 'waiting_3'
        | 'practicing'
        | 'routine'
    }
    CompositeTypes: { [_ in never]: never }
  }
}
