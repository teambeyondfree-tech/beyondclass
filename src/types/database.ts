export type UserRole = 'student' | 'instructor' | 'admin'
export type CourseStatus = 'draft' | 'upcoming' | 'recruiting' | 'closed' | 'ended'
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed'
export type SettlementStatus = 'pending' | 'completed'
export type ApplicationStatus = 'pending' | 'reviewing' | 'approved' | 'rejected'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          phone: string | null
          role: UserRole
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          phone?: string | null
          role?: UserRole
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          email?: string
          name?: string
          phone?: string | null
          role?: UserRole
          avatar_url?: string | null
        }
      }
      courses: {
        Row: {
          id: string
          instructor_id: string
          title: string
          slug: string
          description: string | null
          category: string
          price: number
          installment_months: number
          cash_discount: number
          cohort: number
          status: CourseStatus
          thumbnail_url: string | null
          detail_html: string | null
          head_scripts: string | null
          recruit_start: string | null
          recruit_end: string | null
          commission_rate: number
          created_at: string
        }
        Insert: {
          id?: string
          instructor_id: string
          title: string
          slug: string
          description?: string | null
          category: string
          price: number
          installment_months?: number
          cash_discount?: number
          cohort?: number
          status?: CourseStatus
          thumbnail_url?: string | null
          detail_html?: string | null
          head_scripts?: string | null
          recruit_start?: string | null
          recruit_end?: string | null
          commission_rate?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['courses']['Insert']>
      }
      sections: {
        Row: {
          id: string
          course_id: string
          title: string
          sort_order: number
        }
        Insert: {
          id?: string
          course_id: string
          title: string
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['sections']['Insert']>
      }
      lessons: {
        Row: {
          id: string
          section_id: string
          title: string
          video_url: string | null
          video_storage_id: string | null
          duration_seconds: number
          sort_order: number
          is_free: boolean
        }
        Insert: {
          id?: string
          section_id: string
          title: string
          video_url?: string | null
          video_storage_id?: string | null
          duration_seconds?: number
          sort_order?: number
          is_free?: boolean
        }
        Update: Partial<Database['public']['Tables']['lessons']['Insert']>
      }
      enrollments: {
        Row: {
          id: string
          user_id: string
          course_id: string
          payment_id: string | null
          progress: number
          current_lesson_id: string | null
          enrolled_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id: string
          payment_id?: string | null
          progress?: number
          current_lesson_id?: string | null
          enrolled_at?: string
          completed_at?: string | null
        }
        Update: Partial<Database['public']['Tables']['enrollments']['Insert']>
      }
      lesson_progress: {
        Row: {
          id: string
          user_id: string
          lesson_id: string
          watched_seconds: number
          is_completed: boolean
          last_position: number
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          lesson_id: string
          watched_seconds?: number
          is_completed?: boolean
          last_position?: number
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['lesson_progress']['Insert']>
      }
      payments: {
        Row: {
          id: string
          user_id: string
          course_id: string
          amount: number
          method: string
          toss_payment_key: string | null
          status: PaymentStatus
          paid_at: string | null
          refunded_at: string | null
          refund_reason: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id: string
          amount: number
          method: string
          toss_payment_key?: string | null
          status?: PaymentStatus
          paid_at?: string | null
          refunded_at?: string | null
          refund_reason?: string | null
        }
        Update: Partial<Database['public']['Tables']['payments']['Insert']>
      }
      settlements: {
        Row: {
          id: string
          instructor_id: string
          course_id: string | null
          period_start: string
          period_end: string
          total_revenue: number
          commission_amount: number
          status: SettlementStatus
          notes: string | null
          completed_at: string | null
          created_by: string
        }
        Insert: {
          id?: string
          instructor_id: string
          course_id?: string | null
          period_start: string
          period_end: string
          total_revenue: number
          commission_amount: number
          status?: SettlementStatus
          notes?: string | null
          completed_at?: string | null
          created_by: string
        }
        Update: Partial<Database['public']['Tables']['settlements']['Insert']>
      }
      instructor_applications: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          sns_url: string | null
          follower_count: number | null
          expertise: string | null
          content_url: string | null
          topic: string | null
          target_audience: string | null
          expected_price: string | null
          status: ApplicationStatus
          reviewer_notes: string | null
          reviewed_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone: string
          sns_url?: string | null
          follower_count?: number | null
          expertise?: string | null
          content_url?: string | null
          topic?: string | null
          target_audience?: string | null
          expected_price?: string | null
          status?: ApplicationStatus
          reviewer_notes?: string | null
          reviewed_by?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['instructor_applications']['Insert']>
      }
    }
  }
}
