import type { SVGProps } from "react"

/** A bug, seen from above and walking left. Colours are in globals.css. */
export const Beetle = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 52 40" className="beetle" aria-hidden="true" {...props}>
    <path className="legs" d="M20 10 15 3M29 9V2M38 11 44 4M20 30 15 37M29 31V38M38 29 44 36M8 16 2 11M8 24 2 29" />
    <circle className="dark" cx="12" cy="20" r="7.5" />
    <ellipse className="shell" cx="30" cy="20" rx="17" ry="13" />
    <path className="legs" d="M14 20H47" />
    <g className="dark">
      <circle cx="25" cy="13.5" r="2.8" />
      <circle cx="35" cy="13.5" r="2.8" />
      <circle cx="25" cy="26.5" r="2.8" />
      <circle cx="35" cy="26.5" r="2.8" />
    </g>
  </svg>
)
