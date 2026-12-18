"use client"

import { useRef, useState } from "react"
import { MAP_H as H, MAP_W as W, firstStops as start, length, listed, park, river, shortest, streets } from "@/lib/figures"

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
          <path className="park" d={park} />
          <path className="river" d={river} />
          <path
            className="streets"
            d={streets}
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
