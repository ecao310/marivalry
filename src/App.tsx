import { useCallback, useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { AppHeader } from './components/Brand'
import { BottomNav } from './components/BottomNav'
import { useNow, useWorkouts } from './lib/hooks'
import { isSupabaseConfigured } from './lib/supabase'
import type { Tab, Workout } from './lib/types'
import { FeedScreen } from './screens/FeedScreen'
import { LogWorkoutScreen } from './screens/LogWorkoutScreen'
import { SetupScreen } from './screens/SetupScreen'
import { StatsScreen } from './screens/StatsScreen'

const VALID_TABS: readonly Tab[] = ['log', 'feed', 'stats']

function readTabFromHash(): Tab {
  const candidate = window.location.hash.replace(/^#\/?/, '').toLowerCase()
  return VALID_TABS.includes(candidate as Tab) ? (candidate as Tab) : 'log'
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(readTabFromHash)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const { workouts, status, error, addWorkout, retry } = useWorkouts()
  const now = useNow(30_000)

  useEffect(() => {
    const handleHashChange = () => setActiveTab(readTabFromHash())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeTab])

  useEffect(() => {
    const titles: Record<Tab, string> = {
      log: 'Log a workout',
      feed: 'Feed',
      stats: 'Stats',
    }
    document.title = `${titles[activeTab]} · Marivalry`
  }, [activeTab])

  useEffect(() => {
    return () => window.clearTimeout(toastTimer.current)
  }, [])

  const navigate = useCallback((tab: Tab) => {
    if (readTabFromHash() !== tab) {
      window.location.hash = `/${tab}`
    }
    setActiveTab(tab)
  }, [])

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message })
    toastTimer.current = window.setTimeout(() => setToast(null), 4000)
  }, [])

  const handleWorkoutSaved = useCallback(
    (workout: Workout) => {
      showToast(`Workout logged · +${workout.points.toLocaleString('en-US')} pts`)
      navigate('feed')
    },
    [navigate, showToast],
  )

  if (!isSupabaseConfigured) {
    return (
      <div className="app-frame">
        <div className="app-shell">
          <div className="app-content">
            <AppHeader />
            <main className="screen">
              <SetupScreen />
            </main>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-frame">
      <div className="app-shell">
        {toast && (
          <div className="toast" role="status" aria-live="polite" key={toast.id}>
            <span className="toast__check" aria-hidden="true">
              <Check size={12} strokeWidth={3} />
            </span>
            <span>{toast.message}</span>
          </div>
        )}

        <div className="app-content">
          <AppHeader onHome={() => navigate('log')} />
          <main className="main-content">
            <div className="screen" hidden={activeTab !== 'log'}>
              <LogWorkoutScreen addWorkout={addWorkout} onSaved={handleWorkoutSaved} />
            </div>
            {activeTab === 'feed' && (
              <div className="screen">
                <FeedScreen
                  workouts={workouts}
                  status={status}
                  error={error}
                  now={now}
                  onRetry={() => void retry()}
                  onLogWorkout={() => navigate('log')}
                />
              </div>
            )}
            {activeTab === 'stats' && (
              <div className="screen">
                <StatsScreen
                  workouts={workouts}
                  status={status}
                  error={error}
                  now={now}
                  onRetry={() => void retry()}
                  onLogWorkout={() => navigate('log')}
                />
              </div>
            )}
          </main>
        </div>

        <BottomNav activeTab={activeTab} onChange={navigate} />
      </div>
    </div>
  )
}
