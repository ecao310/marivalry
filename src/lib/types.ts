export type WorkoutType = 'strength' | 'running' | 'cycling'

export type Tab = 'log' | 'feed' | 'stats'

export type Workout = {
  id: string
  athlete_name: string
  title: string
  workout_type: WorkoutType
  duration_minutes: number
  note: string | null
  points: number
  created_at: string
}

export type NewWorkout = {
  athlete_name: string
  title: string
  workout_type: WorkoutType
  duration_minutes: number
  note: string | null
}

export interface WorkoutFormValues {
  name: string
  duration: string
  type: WorkoutType
  note: string
}

export interface WorkoutFormErrors {
  name?: string
  duration?: string
  note?: string
}
