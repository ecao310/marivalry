import { ChartColumn, LayoutGrid, Users } from 'lucide-react'
import type { Tab } from '../lib/types'

const TABS: Array<{
  value: Tab
  label: string
  Icon: typeof LayoutGrid
}> = [
  { value: 'log', label: 'Log', Icon: LayoutGrid },
  { value: 'feed', label: 'Feed', Icon: Users },
  { value: 'stats', label: 'Stats', Icon: ChartColumn },
]

interface BottomNavProps {
  activeTab: Tab
  onChange: (tab: Tab) => void
}

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      <div className="nav-items">
        {TABS.map(({ value, label, Icon }) => {
          const active = activeTab === value
          return (
            <button
              key={value}
              type="button"
              className={`nav-item${active ? ' is-active' : ''}`}
              onClick={() => onChange(value)}
              aria-current={active ? 'page' : undefined}
            >
              <span className="nav-icon-pill">
                <Icon size={17} strokeWidth={active ? 2 : 1.75} aria-hidden="true" />
              </span>
              <span className="nav-label">{label}</span>
            </button>
          )
        })}
      </div>
      <span className="home-indicator" aria-hidden="true" />
    </nav>
  )
}
