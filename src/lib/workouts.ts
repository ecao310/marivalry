import type {
  NewWorkout,
  Workout,
  WorkoutFormErrors,
  WorkoutFormValues,
  WorkoutType,
} from './types'

export const POINTS_PER_MINUTE = 4
export const MAX_DURATION_MINUTES = 1440
export const MAX_NAME_LENGTH = 60
export const MAX_NOTE_LENGTH = 280
export const DEFAULT_DURATION = 30
export const DEFAULT_NAME = 'Maya Chen'

export const WORKOUT_TYPES: ReadonlyArray<{
  value: WorkoutType
  label: string
  shortLabel: string
}> = [
  { value: 'strength', label: 'Strength training', shortLabel: 'Strength' },
  { value: 'running', label: 'Running', shortLabel: 'Running' },
  { value: 'cycling', label: 'Cycling', shortLabel: 'Cycling' },
]

export function calculatePoints(minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) return 0
  return Math.floor(minutes) * POINTS_PER_MINUTE
}

export function getWorkoutTypeLabel(type: WorkoutType): string {
  return WORKOUT_TYPES.find((item) => item.value === type)?.label ?? type
}

export function buildWorkoutTitle(type: WorkoutType, at: Date = new Date()): string {
  if (type === 'strength') return 'Strength training'

  const hour = at.getHours()
  let period = 'Night'
  if (hour >= 5 && hour < 12) period = 'Morning'
  else if (hour >= 12 && hour < 17) period = 'Afternoon'
  else if (hour >= 17 && hour < 22) period = 'Evening'

  return type === 'running' ? `${period} run` : `${period} ride`
}

export function validateWorkoutForm(values: WorkoutFormValues): WorkoutFormErrors {
  const errors: WorkoutFormErrors = {}
  const name = values.name.trim()
  const duration = Number(values.duration)
  const note = values.note.trim()

  if (!name) {
    errors.name = 'Add your name so your workout can be credited.'
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Keep your name under ${MAX_NAME_LENGTH} characters.`
  }

  if (!values.duration.trim() || !Number.isInteger(duration)) {
    errors.duration = 'Enter your time in whole minutes.'
  } else if (duration < 1 || duration > MAX_DURATION_MINUTES) {
    errors.duration = `Time must be between 1 and ${MAX_DURATION_MINUTES} minutes.`
  }

  if (note.length > MAX_NOTE_LENGTH) {
    errors.note = `Keep your note under ${MAX_NOTE_LENGTH} characters.`
  }

  return errors
}

export function buildNewWorkout(
  values: WorkoutFormValues,
  now: Date = new Date(),
): NewWorkout {
  const note = values.note.trim()
  return {
    athlete_name: values.name.trim(),
    title: buildWorkoutTitle(values.type, now),
    workout_type: values.type,
    duration_minutes: Number(values.duration),
    note: note ? note : null,
  }
}

export interface DayPoints {
  key: string
  date: Date
  dayLabel: string
  points: number
  isToday: boolean
  isPeak: boolean
}

export interface WorkoutMixEntry {
  type: WorkoutType
  label: string
  count: number
}

export interface WeeklyStats {
  totalWorkouts: number
  totalMinutes: number
  totalPoints: number
  rangeLabel: string
  days: DayPoints[]
  mix: WorkoutMixEntry[]
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function shortMonth(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
}

export function formatWeekRange(start: Date, end: Date): string {
  const startMonth = shortMonth(start)
  const endMonth = shortMonth(end)

  if (start.getFullYear() !== end.getFullYear()) {
    return `${startMonth} ${start.getDate()}, ${start.getFullYear()} – ${endMonth} ${end.getDate()}, ${end.getFullYear()}`
  }
  if (startMonth !== endMonth) {
    return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}`
  }
  return `${startMonth} ${start.getDate()}–${end.getDate()}`
}

export function getWeeklyStats(workouts: Workout[], now: Date = new Date()): WeeklyStats {
  const today = startOfLocalDay(now)
  const start = new Date(today)
  start.setDate(start.getDate() - 6)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const rangeStart = start.getTime()
  const rangeEnd = tomorrow.getTime()

  const days: DayPoints[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return {
      key: localDateKey(date),
      date,
      dayLabel: date.toLocaleDateString('en-US', { weekday: 'short' }),
      points: 0,
      isToday: localDateKey(date) === localDateKey(today),
      isPeak: false,
    }
  })
  const dayByKey = new Map(days.map((day) => [day.key, day]))

  const mixCounts: Record<WorkoutType, number> = {
    strength: 0,
    running: 0,
    cycling: 0,
  }

  let totalWorkouts = 0
  let totalMinutes = 0
  let totalPoints = 0

  for (const workout of workouts) {
    const createdAt = new Date(workout.created_at)
    const timestamp = createdAt.getTime()
    if (!Number.isFinite(timestamp) || timestamp < rangeStart || timestamp >= rangeEnd) {
      continue
    }

    totalWorkouts += 1
    totalMinutes += workout.duration_minutes
    totalPoints += workout.points
    mixCounts[workout.workout_type] += 1

    const day = dayByKey.get(localDateKey(createdAt))
    if (day) day.points += workout.points
  }

  const maxPoints = days.reduce((max, day) => Math.max(max, day.points), 0)
  if (maxPoints > 0) {
    for (const day of days) {
      day.isPeak = day.points === maxPoints
    }
  }

  return {
    totalWorkouts,
    totalMinutes,
    totalPoints,
    rangeLabel: formatWeekRange(start, today),
    days,
    mix: WORKOUT_TYPES.map((item) => ({
      type: item.value,
      label: item.shortLabel,
      count: mixCounts[item.value],
    })),
  }
}

export function formatRelativeTime(createdAt: string, now: Date = new Date()): string {
  const date = new Date(createdAt)
  const diffMs = now.getTime() - date.getTime()
  if (!Number.isFinite(diffMs)) return ''

  const diffMinutes = Math.floor(diffMs / 60_000)
  if (diffMinutes < 1) return 'Just now'
  if (diffMinutes < 60) return `${diffMinutes}m ago`

  const dayDiff = Math.round(
    (startOfLocalDay(now).getTime() - startOfLocalDay(date).getTime()) / 86_400_000,
  )

  if (dayDiff <= 0) return `${Math.floor(diffMinutes / 60)}h ago`
  if (dayDiff === 1) return 'Yesterday'
  if (dayDiff < 7) return `${dayDiff}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

export function formatDuration(minutes: number): string {
  return `${minutes} min`
}

export function formatPoints(points: number): string {
  return `+${points.toLocaleString('en-US')} pts`
}

export function defaultNoteFor(type: WorkoutType, durationMinutes: number): string {
  switch (type) {
    case 'strength':
      return 'Another strength session in the books.'
    case 'running':
      return `Logged a ${durationMinutes}-minute run.`
    case 'cycling':
      return `Logged a ${durationMinutes}-minute ride.`
  }
}
