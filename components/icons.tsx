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
