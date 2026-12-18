"use client"

import { useEffect, useRef, useState } from "react"
import { SITES as N, SITES_H as H, SITES_W as W, counted, loose } from "@/lib/figures"
import { prefersStill } from "./still"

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
