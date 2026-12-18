const base = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

export const ArrowUpRight = ({ className = "arrow" }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
)

export const ArrowRight = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
)

export const ArrowLeft = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M13 8H3M7 4 3 8l4 4" />
  </svg>
)

export const Plus = ({ className = "plus" }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M8 3v10M3 8h10" />
  </svg>
)

export const Sun = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <circle cx="8" cy="8" r="2.75" />
    <path d="M8 1.5v1.25M8 13.25v1.25M1.5 8h1.25M13.25 8h1.25M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9" />
  </svg>
)

export const Moon = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z" />
  </svg>
)

export const TurnLeft = () => (
  <svg {...base}>
    <path d="M3 8.5a5 5 0 1 0 1.6-3.7L3 6.3M3 3v3.3h3.3" />
  </svg>
)

export const TurnRight = () => (
  <svg {...base}>
    <path d="M13 8.5a5 5 0 1 1-1.6-3.7L13 6.3M13 3v3.3H9.7" />
  </svg>
)

export const Pause = () => (
  <svg {...base} strokeWidth={2}>
    <path d="M5.5 4v8M10.5 4v8" />
  </svg>
)

export const Play = () => (
  <svg {...base}>
    <path d="M5 3.5v9l7.5-4.5z" fill="currentColor" />
  </svg>
)

export const Close = () => (
  <svg {...base} strokeWidth={2}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
)
