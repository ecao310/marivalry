import type { ReactNode } from 'react'
import { RefreshCw } from 'lucide-react'

export function FeedSkeleton() {
  return (
    <div className="skeleton-list" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading the feed…</span>
      {[0, 1, 2].map((item) => (
        <div className="skeleton-card" key={item} aria-hidden="true">
          <div className="skeleton-row">
            <span className="skeleton-block skeleton-block--name" />
            <span className="skeleton-block skeleton-block--time" />
          </div>
          <span className="skeleton-block skeleton-block--title" />
          <span className="skeleton-block skeleton-block--note" />
          <div className="skeleton-row skeleton-row--footer">
            <span className="skeleton-block skeleton-block--duration" />
            <span className="skeleton-block skeleton-block--points" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function StatsSkeleton() {
  return (
    <div className="stats-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading your stats…</span>
      <div className="skeleton-summary" aria-hidden="true" />
      <div className="skeleton-chart" aria-hidden="true" />
      <div className="skeleton-mix" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry: () => void
}

export function ErrorState({
  title = "Couldn't load this yet",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="state-card state-card--error" role="alert">
      <span className="state-card__icon state-card__icon--error" aria-hidden="true">
        <RefreshCw size={20} strokeWidth={1.9} />
      </span>
      <h2 className="state-card__title">{title}</h2>
      <p className="state-card__text">{message}</p>
      <button type="button" className="button button--dark button--compact" onClick={onRetry}>
        <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
        Try again
      </button>
    </div>
  )
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  message: string
  actionLabel: string
  onAction: () => void
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="state-card">
      <span className="state-card__icon" aria-hidden="true">
        {icon}
      </span>
      <h2 className="state-card__title">{title}</h2>
      <p className="state-card__text">{message}</p>
      <button type="button" className="button button--dark button--compact" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  )
}
