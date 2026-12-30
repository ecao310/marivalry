import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { NewWorkout, Workout } from './types'

export type LoadStatus = 'loading' | 'ready' | 'error'

function friendlyError(error: unknown, action: 'load' | 'save'): string {
  const raw =
    error && typeof error === 'object' && 'message' in error
      ? String((error as { message: unknown }).message)
      : ''
  const message = raw.toLowerCase()

  if (!message || message.includes('fetch') || message.includes('network')) {
    return action === 'load'
      ? "We couldn't reach the journal. Check your connection and try again."
      : "We couldn't reach the journal to save that workout. Try again in a moment."
  }

  return action === 'load'
    ? "We couldn't load the training journal. Please try again."
    : "Something went wrong while saving your workout. Please try again."
}

export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])

  return now
}

export function useWorkouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true

    async function run() {
      await Promise.resolve()
      if (!active) return

      if (!supabase) {
        setError('Supabase is not configured yet.')
        setStatus('error')
        return
      }

      const { data, error: queryError } = await supabase
        .from('workouts')
        .select('*')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(500)

      if (!active) return

      if (queryError) {
        console.error('Failed to load workouts:', queryError)
        setError(friendlyError(queryError, 'load'))
        setStatus('error')
        return
      }

      setWorkouts(data)
      setStatus('ready')
    }

    void run()
    return () => {
      active = false
    }
  }, [reloadToken])

  const retry = useCallback(() => {
    setError(null)
    setStatus('loading')
    setReloadToken((value) => value + 1)
  }, [])

  const addWorkout = useCallback(async (input: NewWorkout): Promise<Workout> => {
    if (!supabase) throw new Error('Supabase is not configured yet.')

    const { data, error: insertError } = await supabase
      .from('workouts')
      .insert(input)
      .select('*')
      .single()

    if (insertError) {
      console.error('Failed to save workout:', insertError)
      throw new Error(friendlyError(insertError, 'save'))
    }

    setWorkouts((previous) => [data, ...previous.filter((item) => item.id !== data.id)])
    setStatus('ready')
    setError(null)
    return data
  }, [])

  return {
    workouts,
    status,
    error,
    addWorkout,
    retry,
  }
}
