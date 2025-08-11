// Database Types for ConseilIA Diagnostic System
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          role: UserRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
      }
      sectors: {
        Row: {
          id: string
          name: string
          description: string | null
          code: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          code: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          code?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      questionnaires: {
        Row: {
          id: string
          title: string
          description: string | null
          sector_id: string | null
          version: string
          is_active: boolean
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          sector_id?: string | null
          version: string
          is_active?: boolean
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          sector_id?: string | null
          version?: string
          is_active?: boolean
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      axes: {
        Row: {
          id: string
          name: string
          description: string | null
          weight: number
          questionnaire_id: string
          order_index: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          weight: number
          questionnaire_id: string
          order_index: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          weight?: number
          questionnaire_id?: string
          order_index?: number
          created_at?: string
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          title: string
          description: string | null
          type: QuestionType
          options: QuestionOption[] | null
          weight: number
          axis_id: string
          order_index: number
          is_required: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          type: QuestionType
          options?: QuestionOption[] | null
          weight: number
          axis_id: string
          order_index: number
          is_required?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          type?: QuestionType
          options?: QuestionOption[] | null
          weight?: number
          axis_id?: string
          order_index?: number
          is_required?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      assessments: {
        Row: {
          id: string
          title: string
          client_name: string
          client_email: string | null
          consultant_id: string
          questionnaire_id: string
          status: AssessmentStatus
          total_score: number | null
          completed_at: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          client_name: string
          client_email?: string | null
          consultant_id: string
          questionnaire_id: string
          status?: AssessmentStatus
          total_score?: number | null
          completed_at?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          client_name?: string
          client_email?: string | null
          consultant_id?: string
          questionnaire_id?: string
          status?: AssessmentStatus
          total_score?: number | null
          completed_at?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      responses: {
        Row: {
          id: string
          assessment_id: string
          question_id: string
          value: string
          score: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          question_id: string
          value: string
          score?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          question_id?: string
          value?: string
          score?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      scores: {
        Row: {
          id: string
          assessment_id: string
          axis_id: string
          score: number
          max_score: number
          percentage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          axis_id: string
          score: number
          max_score: number
          percentage: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          axis_id?: string
          score?: number
          max_score?: number
          percentage?: number
          created_at?: string
          updated_at?: string
        }
      }
      recommendations: {
        Row: {
          id: string
          assessment_id: string
          axis_id: string | null
          title: string
          description: string
          priority: RecommendationPriority
          timeframe: TimeFrame
          category: RecommendationCategory
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          axis_id?: string | null
          title: string
          description: string
          priority: RecommendationPriority
          timeframe: TimeFrame
          category: RecommendationCategory
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          axis_id?: string | null
          title?: string
          description?: string
          priority?: RecommendationPriority
          timeframe?: TimeFrame
          category?: RecommendationCategory
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: UserRole
      question_type: QuestionType
      assessment_status: AssessmentStatus
      recommendation_priority: RecommendationPriority
      timeframe: TimeFrame
      recommendation_category: RecommendationCategory
    }
  }
}

// Enums
export type UserRole = 'admin' | 'consultant' | 'client'
export type QuestionType = 'scale' | 'multiple_choice' | 'single_choice' | 'text' | 'boolean'
export type AssessmentStatus = 'draft' | 'in_progress' | 'completed'
export type RecommendationPriority = 'low' | 'medium' | 'high' | 'critical'
export type TimeFrame = 'immediate' | 'short_term' | 'medium_term' | 'long_term'
export type RecommendationCategory = 'strategy' | 'process' | 'technology' | 'skills' | 'governance'

// Additional Types
export interface QuestionOption {
  label: string
  value: string | number
  score?: number
}

export interface User {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Sector {
  id: string
  name: string
  description: string | null
  code: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Questionnaire {
  id: string
  title: string
  description: string | null
  sector_id: string | null
  version: string
  is_active: boolean
  created_by: string
  created_at: string
  updated_at: string
  axes?: Axis[]
  sector?: Sector
}

export interface Axis {
  id: string
  name: string
  description: string | null
  weight: number
  questionnaire_id: string
  order_index: number
  created_at: string
  updated_at: string
  questions?: Question[]
}

export interface Question {
  id: string
  title: string
  description: string | null
  type: QuestionType
  options: QuestionOption[] | null
  weight: number
  axis_id: string
  order_index: number
  is_required: boolean
  created_at: string
  updated_at: string
}

export interface Assessment {
  id: string
  title?: string
  client_name: string
  client_email: string | null
  client_company?: string | null
  client_description?: string | null
  consultant_id: string
  questionnaire_id: string
  status: AssessmentStatus
  progress: number
  total_score: number | null
  max_score: number | null
  completed_at: string | null
  notes: string | null
  created_at: string
  updated_at?: string
  questionnaire?: Questionnaire
  scores?: Score[]
  recommendations?: Recommendation[]
  responses?: Response[]
}

export interface Response {
  id: string
  assessment_id: string
  question_id: string
  value: string
  score: number | null
  notes: string | null
  created_at: string
  updated_at: string
  question?: Question
}

export interface Score {
  id: string
  assessment_id: string
  axis_id: string
  score: number
  max_score: number
  percentage: number
  created_at: string
  updated_at: string
  axis?: Axis
}

export interface Recommendation {
  id: string
  assessment_id: string
  axis_id: string | null
  title: string
  description: string
  priority: RecommendationPriority
  timeframe: TimeFrame
  category: RecommendationCategory
  created_at: string
  updated_at: string
  axis?: Axis
}
