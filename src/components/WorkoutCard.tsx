import type { CSSProperties } from 'react'
import {
  defaultNoteFor,
  formatDuration,
  formatPoints,
  formatRelativeTime,
} from '../lib/workouts'
import type { Workout } from '../lib/types'
import { WorkoutTypeIcon } from './WorkoutTypeIcon'

interface WorkoutCardProps {
  workout: Workout
  now: Date
  index?: number
}

export function WorkoutCard({ workout, now, index = 0 }: WorkoutCardProps) {
  const createdAt = new Date(workout.created_at)
  const note = workout.note?.trim() || defaultNoteFor(workout.workout_type, workout.duration_minutes)
  const fullDate = createdAt.toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <article
      className="workout-card"
      style={{ '--card-index': Math.min(index, 5) } as CSSProperties}
    >
      <div className="workout-card__top">
        <span className="workout-card__name">{workout.athlete_name}</span>
        <time className="workout-card__time" dateTime={workout.created_at} title={fullDate}>
          {formatRelativeTime(workout.created_at, now)}
        </time>
      </div>
      <h3 className="workout-card__title">{workout.title}</h3>
      <p className="workout-card__note">{note}</p>
      <div className="workout-card__footer">
        <span className="workout-card__duration">
          <WorkoutTypeIcon type={workout.workout_type} size={15} strokeWidth={1.8} />
          {formatDuration(workout.duration_minutes)}
        </span>
        <span className="points-badge">{formatPoints(workout.points)}</span>
      </div>
    </article>
  )
}
