import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ErrorState, StatsSkeleton } from '../components/States'
import { WorkoutTypeIcon } from '../components/WorkoutTypeIcon'
import type { LoadStatus } from '../lib/hooks'
import { getWeeklyStats } from '../lib/workouts'
import type { Workout } from '../lib/types'

interface StatsScreenProps {
  workouts: Workout[]
  status: LoadStatus
  error: string | null
  now: Date
  onRetry: () => void
  onLogWorkout: () => void
}

export function StatsScreen({
  workouts,
  status,
  error,
  now,
  onRetry,
  onLogWorkout,
}: StatsScreenProps) {
  const stats = getWeeklyStats(workouts, now)
  const maxPoints = stats.days.reduce((max, day) => Math.max(max, day.points), 0)
  const chartDescription = stats.days
    .map((day) => `${day.dayLabel} ${day.points} points`)
    .join(', ')

  return (
    <>
      <h1 className="page-title">Stats</h1>

      {status === 'loading' && <StatsSkeleton />}

      {status === 'error' && (
        <ErrorState
          title="Couldn't load your stats"
          message={error ?? 'Please try again in a moment.'}
          onRetry={onRetry}
        />
      )}

      {status === 'ready' && (
        <>
          <section className="stats-summary" aria-label="Last 7 days summary">
            <div className="stats-summary__top">
              <span>LAST 7 DAYS</span>
              <span>{stats.rangeLabel}</span>
            </div>
            <div className="stats-summary__metrics">
              <div className="stat-metric">
                <span className="stat-metric__value">{stats.totalWorkouts}</span>
                <span className="stat-metric__label">Workouts</span>
              </div>
              <div className="stat-metric">
                <span className="stat-metric__value">{stats.totalMinutes}</span>
                <span className="stat-metric__label">Minutes</span>
              </div>
              <div className="stat-metric">
                <span className="stat-metric__value">{stats.totalPoints}</span>
                <span className="stat-metric__label">Points</span>
              </div>
            </div>
          </section>

          <section className="stats-section" aria-labelledby="daily-points-heading">
            <div className="section-heading">
              <h2 id="daily-points-heading">Daily points</h2>
              <span className="section-heading__rule" aria-hidden="true" />
            </div>

            <div className="chart-card">
              <div
                className="bar-chart"
                role="img"
                aria-label={`Daily points over the last 7 days: ${chartDescription}.`}
              >
                {stats.days.map((day, index) => {
                  const barHeight =
                    maxPoints > 0 && day.points > 0
                      ? Math.max(10, Math.round((day.points / maxPoints) * 76))
                      : 0
                  return (
                    <div
                      key={day.key}
                      className={`bar-col${day.isPeak ? ' is-peak' : ''}${
                        day.points === 0 ? ' is-empty' : ''
                      }`}
                      title={`${day.date.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                      })}: ${day.points} points`}
                    >
                      <div className="bar-track">
                        <div className="bar-group">
                          <span className="bar-value">{day.points}</span>
                          {day.points > 0 && (
                            <span
                              className="bar"
                              style={
                                {
                                  height: `${barHeight}px`,
                                  '--bar-index': index,
                                } as CSSProperties
                              }
                            />
                          )}
                        </div>
                      </div>
                      <span className="bar-day">{day.dayLabel}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          <section className="stats-section" aria-labelledby="workout-mix-heading">
            <div className="section-heading">
              <h2 id="workout-mix-heading">Workout mix</h2>
              <span className="section-heading__rule" aria-hidden="true" />
            </div>

            <div className="mix-grid">
              {stats.mix.map((entry) => (
                <div className="mix-card" key={entry.type}>
                  <div className="mix-card__top">
                    <span className="mix-icon" aria-hidden="true">
                      <WorkoutTypeIcon type={entry.type} size={18} strokeWidth={1.75} />
                    </span>
                    <span className="mix-count">{entry.count}</span>
                  </div>
                  <span className="mix-label">{entry.label}</span>
                </div>
              ))}
            </div>

            {stats.totalWorkouts === 0 && (
              <div className="stats-empty">
                <span>No workouts in the last 7 days.</span>
                <button type="button" className="text-button text-button--dark" onClick={onLogWorkout}>
                  Log one
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
