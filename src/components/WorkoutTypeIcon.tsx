import { Bike, Dumbbell } from 'lucide-react'
import type { WorkoutType } from '../lib/types'

interface IconProps {
  type: WorkoutType
  size?: number
  strokeWidth?: number
}

export function RunnerIcon({
  size = 18,
  strokeWidth = 1.8,
}: {
  size?: number
  strokeWidth?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="14.7" cy="4.3" r="1.85" />
      <path d="m12.9 8.4-3.7 2.5 2.9 2.8-1.8 3.3-3.3 3.2" />
      <path d="m12.1 13.7 3.2 1.9 1.5 4.1" />
      <path d="m13.3 7.8 3.2 1.9 2.8-.5" />
      <path d="m8.5 11.5-2.8 1.8" />
    </svg>
  )
}

export function WorkoutTypeIcon({
  type,
  size = 18,
  strokeWidth = 1.8,
}: IconProps) {
  if (type === 'strength') {
    return <Dumbbell size={size} strokeWidth={strokeWidth} aria-hidden="true" />
  }
  if (type === 'cycling') {
    return <Bike size={size} strokeWidth={strokeWidth} aria-hidden="true" />
  }
  return <RunnerIcon size={size} strokeWidth={strokeWidth} />
}
