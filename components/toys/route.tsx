"use client"

import { useRef, useState } from "react"

const W = 560
const H = 320
type Stop = { x: number; y: number }

const start: Stop[] = [
  { x: 72, y: 70 },
  { x: 440, y: 232 },
  { x: 170, y: 250 },
  { x: 478, y: 62 },
  { x: 270, y: 112 },
  { x: 352, y: 276 },
  { x: 112, y: 160 },
]
const listed = start.map((_, i) => i)

const length = (stops: Stop[], order: number[]) =>
  order
    .slice(1)
    .reduce((sum, id, i) => sum + Math.hypot(stops[id].x - stops[order[i]].x, stops[id].y - stops[order[i]].y), 0)

/** Seven stops, so trying every order (from the first stop) is quick and exact. */
function shortest(stops: Stop[]) {
  let best = listed
  let least = length(stops, listed)
  const visit = (path: number[], left: number[], sofar: number) => {
    if (sofar >= least) return
    if (!left.length) {
      best = path
      least = sofar
      return
    }
    const from = stops[path[path.length - 1]]
    for (const id of left)
      visit(
        [...path, id],
        left.filter((l) => l !== id),
        sofar + Math.hypot(stops[id].x - from.x, stops[id].y - from.y)
      )
  }
  visit([0], listed.slice(1), 0)
  return best
}

/** Drag the stops about, then put them in a sensible order. */
export function Route() {
  const map = useRef<HTMLDivElement>(null)
  const [stops, setStops] = useState(start)
  const [order, setOrder] = useState(listed)
  const [planned, setPlanned] = useState(false)

  const saved = Math.round((1 - length(stops, order) / length(stops, listed)) * 100)

  const place = (i: number, x: number, y: number) => {
    setStops((all) =>
      all.map((s, j) =>
        i === j ? { x: Math.min(W - 24, Math.max(24, x)), y: Math.min(H - 24, Math.max(24, y)) } : s
      )
    )
    setOrder(listed)
    setPlanned(false)
  }

  return (
    <div className="toy">
      <div className="map" ref={map}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <path className="park" d="M30 190H150L170 300H30ZM390 110L520 90V180L410 200Z" />
          <path className="river" d="M330 -30Q210 90 320 170T300 350" />
          <path
            className="streets"
            d="M0 60L560 20M0 130L560 90M0 205L560 165M0 280L560 240M90 0L130 320M210 0L250 320M400 0L440 320M510 0L550 320"
          />
          <path
            key={planned ? order.join() : "listed"}
            className={planned ? "line drawn" : "line"}
            pathLength={planned ? 1 : undefined}
            d={order.map((id, i) => `${i ? "L" : "M"}${stops[id].x} ${stops[id].y}`).join("")}
          />
        </svg>
        {stops.map((s, i) => (
          <button
            key={i}
            type="button"
            className="stop"
            style={{ left: `${(s.x / W) * 100}%`, top: `${(s.y / H) * 100}%` }}
            aria-label={`Stop ${order.indexOf(i) + 1}. Move with the arrow keys.`}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => {
              const box = map.current?.getBoundingClientRect()
              if (!box || !e.currentTarget.hasPointerCapture(e.pointerId)) return
              if (!e.movementX && !e.movementY) return
              place(i, ((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H)
            }}
            onKeyDown={(e) => {
              const by = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]
              if (!by) return
              e.preventDefault()
              place(i, s.x + by[0], s.y + by[1])
            }}
          >
            <span>{order.indexOf(i) + 1}</span>
          </button>
        ))}
      </div>
      <div className="toy-bar">
        <button
          type="button"
          className="button"
          onClick={() => {
            setOrder(shortest(stops))
            setPlanned(true)
          }}
        >
          Order the stops
        </button>
        <p role="status">
          {!planned ? "Seven stops, any old order" : saved > 0 ? `${saved}% less travel` : "Already the shortest"}
        </p>
      </div>
      <p className="toy-note">
        Drag the stops anywhere. This only compares distance; the real planner also weighs opening
        hours, weather, meals, and budget.
      </p>
    </div>
  )
}
