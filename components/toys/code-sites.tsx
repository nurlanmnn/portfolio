"use client"

import { useEffect, useRef, useState } from "react"
import { prefersStill } from "./still"

const N = 137
const W = 560
const H = 300
const round = (n: number) => Math.round(n * 10) / 10

/** Loose in the code: an even scatter, the same on the server and the client. */
const loose = Array.from({ length: N }, (_, i) => ({
  x: round(14 + ((i * 0.61803) % 1) * (W - 28)),
  y: round(14 + ((i + 0.5) / N) * (H - 28)),
}))

/** The same 137 dots, two abreast along the strokes of "137". */
const counted = (() => {
  const arc = (cx: number, cy: number, r: number, from: number, to: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = from + ((to - from) * i) / 12
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    })
  const strokes = [
    [[42, 90], [76, 59]],
    [[92, 44], [92, 256]],
    arc(250, 98, 52, -2.7, 1.5),
    arc(250, 202, 54, -0.95, 2.7),
    [[378, 48], [500, 48], [424, 256]],
  ]
  const lengths = strokes.map((s) =>
    s.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0)
  )
  const pairs = Math.ceil(N / 2)
  const gap = lengths.reduce((a, b) => a + b) / (pairs - 1)
  const dots: { x: number; y: number }[] = []
  let along = 0
  for (const s of strokes)
    for (let i = 1; i < s.length; i++) {
      const [ax, ay] = s[i - 1]
      const d = Math.hypot(s[i][0] - ax, s[i][1] - ay)
      const ux = (s[i][0] - ax) / d
      const uy = (s[i][1] - ay) / d
      for (; along <= d + 0.001; along += gap)
        for (const side of [-6, 6])
          dots.push({ x: round(ax + ux * along - uy * side), y: round(ay + uy * along + ux * side) })
      along -= d
    }
  while (dots.length < N) dots.push(dots[dots.length - 1])
  return dots.slice(0, N)
})()

/** Each dot is one code site a schema change breaks. Find them all. */
export function CodeSites() {
  const [sweep, setSweep] = useState(0)
  const [done, setDone] = useState(false)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const running = sweep > 0 && !done
  const found = done ? N : loose.filter((d) => d.x < sweep).length

  const press = () => {
    if (running) return
    if (done) {
      setDone(false)
      setSweep(0)
      return
    }
    if (prefersStill()) return setDone(true)
    const start = performance.now()
    const step = (now: number) => {
      const t = (now - start) / 1300
      if (t >= 1) return setDone(true)
      setSweep(Math.max(1, t * W))
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  return (
    <div className="toy">
      <svg
        className="sites"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          done ? "137 dots, all found, spelling out 137" : "137 scattered dots, one for each broken code site"
        }
      >
        {running && <path className="sweep" d={`M${sweep} 0V${H}`} />}
        {loose.map((d, i) => {
          const at = done ? counted[i] : d
          return (
            <circle
              key={i}
              r="4.6"
              className={done || d.x < sweep ? "found" : undefined}
              style={{
                transform: `translate(${at.x}px, ${at.y}px)`,
                transitionDelay: `${(i % 23) * 12}ms`,
              }}
            />
          )
        })}
      </svg>
      <div className="toy-bar">
        <button type="button" className="button" onClick={press} aria-disabled={running}>
          {done ? "Scatter them again" : "Find the broken code"}
        </button>
        <p aria-hidden={running}>{found} of 137 found</p>
      </div>
      <p className="toy-note">
        Each dot is one place a schema change breaks. The benchmark has 137 known sites, and the tool
        located every one.
      </p>
      <p className="sr-only" role="status">
        {done && "137 of 137 found"}
      </p>
    </div>
  )
}
