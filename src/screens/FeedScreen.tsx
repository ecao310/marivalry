import { Users } from 'lucide-react'
import { EmptyState, ErrorState, FeedSkeleton } from '../components/States'
import { WorkoutCard } from '../components/WorkoutCard'
import type { LoadStatus } from '../lib/hooks'
import type { Workout } from '../lib/types'

interface FeedScreenProps {
  workouts: Workout[]
  status: LoadStatus
  error: string | null
  now: Date
  onRetry: () => void
  onLogWorkout: () => void
}

export function FeedScreen({
  workouts,
  status,
  error,
  now,
  onRetry,
  onLogWorkout,
}: FeedScreenProps) {
  return (
    <>
      <h1 className="page-title">Feed</h1>

      {status === 'loading' && <FeedSkeleton />}

      {status === 'error' && (
        <ErrorState
          title="Couldn't load the feed"
          message={error ?? 'Please try again in a moment.'}
          onRetry={onRetry}
        />
      )}

      {status === 'ready' && workouts.length === 0 && (
        <EmptyState
          icon={<Users size={22} strokeWidth={1.7} />}
          title="No workouts yet"
          message="Log your first session and it will show up here for the whole crew to see."
          actionLabel="Log a workout"
          onAction={onLogWorkout}
        />
      )}

      {status === 'ready' && workouts.length > 0 && (
        <div className="feed-list">
          {workouts.map((workout, index) => (
            <WorkoutCard key={workout.id} workout={workout} now={now} index={index} />
          ))}
        </div>
      )}
    </>
  )
}
