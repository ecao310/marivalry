interface BrandProps {
  onHome?: () => void
}

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#1C2018" />
      <path
        d="M10.4 22.7 14.4 9.3M15.7 22.7 19.7 9.3M21 22.7 25 9.3"
        stroke="#F0F6D2"
        strokeWidth="2.35"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function AppHeader({ onHome }: BrandProps) {
  return (
    <header className="app-header">
      <button type="button" className="brand" onClick={onHome} aria-label="Marivalry home">
        <LogoMark />
        <span className="brand-word">MARIVALRY</span>
      </button>
      <span className="journal-badge">TRAINING JOURNAL</span>
    </header>
  )
}
