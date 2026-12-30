import { createClient } from '@supabase/supabase-js'
import type { NewWorkout, Workout, WorkoutType } from './types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseAnonKey.toLowerCase().includes('your-'),
)

type Database = {
  public: {
    Tables: {
      workouts: {
        Row: Workout
        Insert: NewWorkout & { id?: string; created_at?: string }
        Update: Partial<NewWorkout>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: {
      workout_type: WorkoutType
    }
    CompositeTypes: { [_ in never]: never }
  }
}

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null
