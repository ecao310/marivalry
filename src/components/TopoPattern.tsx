const LOOPS = [0, 1, 2, 3, 4, 5, 6]

export function TopoPattern() {
  return (
    <svg
      className="topo-pattern"
      viewBox="0 0 190 140"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMaxYMid slice"
    >
      <g
        transform="rotate(-38 116 68)"
        stroke="#9FBD3B"
        strokeWidth="1.15"
        opacity="0.72"
      >
        {LOOPS.map((index) => {
          const insetX = index * 7.5
          const insetY = index * 6.2
          const width = 136 - insetX * 2
          const height = 98 - insetY * 2
          return (
            <rect
              key={index}
              x={116 - width / 2}
              y={68 - height / 2}
              width={width}
              height={height}
              rx={height / 2}
            />
          )
        })}
      </g>
      <g stroke="#28311D" strokeWidth="1.5" strokeLinecap="round" opacity="0.78">
        <path d="M132 47v13M125.5 53.5h13" />
        <path d="M153 82v11M147.5 87.5h11" />
      </g>
      <circle cx="171" cy="39" r="2.1" fill="#28311D" opacity="0.8" />
    </svg>
  )
}
