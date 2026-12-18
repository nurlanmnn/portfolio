"use client"

import { useEffect, useRef, useState } from "react"
import { prefersStill } from "./still"

const G = 1600
const R = 25
/** Rim and board, measured from the stage's right edge; the CSS matches. */
const RIM_LEFT = 122
const RIM_RIGHT = 50
const BOARD = 44

/** Fling the ball at the hoop, or let the button take the shot. */
export function Court({ children }: { children?: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const ball = useRef<HTMLDivElement>(null)
  const game = useRef<{ shoot(): void } | null>(null)
  const [made, setMade] = useState(0)

  useEffect(() => {
    const box = stage.current
    const el = ball.current
    if (!box || !el) return
    let w = box.clientWidth
    let h = box.clientHeight
    let x = 0
    let y = 0
    let vx = 0
    let vy = 0
    let spin = 0
    let frame = 0
    let last = 0
    let guided = false
    let hand: { id: number; x: number; y: number; t: number } | null = null

    const rimY = () => h * 0.36
    const draw = () => {
      el.style.transform = `translate(${x - R}px, ${y - R}px) rotate(${spin}rad)`
    }
    const rest = () => {
      cancelAnimationFrame(frame)
      frame = 0
      x = w * 0.5
      y = h - R
      vx = vy = 0
      draw()
    }

    const step = (dt: number) => {
      const before = y
      x += vx * dt
      y += vy * dt + 0.5 * G * dt * dt
      vy += G * dt
      spin += (vx / R) * dt * 0.6
      const rim = rimY()
      const board = w - BOARD
      if (!guided) {
        // Board
        if (y > rim - 84 && y < rim + 14 && x + R > board && x < board && vx > 0) {
          x = board - R
          vx *= -0.55
        }
        // Front of the rim
        const dx = x - (w - RIM_LEFT)
        const dy = y - rim
        const d = Math.hypot(dx, dy)
        if (d < R && d > 0) {
          const nx = dx / d
          const ny = dy / d
          const into = vx * nx + vy * ny
          x = w - RIM_LEFT + nx * R
          y = rim + ny * R
          if (into < 0) {
            vx -= 1.6 * into * nx
            vy -= 1.6 * into * ny
          }
        }
      }
      if (vy > 0 && before < rim && y >= rim && x > w - RIM_LEFT && x < w - RIM_RIGHT) {
        guided = false
        setMade((n) => n + 1)
        // Drop through the net, then roll back out to be shot again.
        x = w - (RIM_LEFT + RIM_RIGHT) / 2
        vx = -70
        vy *= 0.4
      }
      if (x < R) {
        x = R
        vx = Math.abs(vx) * 0.7
      }
      if (x > w - R) {
        x = w - R
        vx = -Math.abs(vx) * 0.7
      }
      if (y > h - R) {
        y = h - R
        vy = vy > 90 ? -vy * 0.68 : 0
        vx *= vy ? 0.96 : 1 - dt * 0.9
      }
    }
    const loop = (now: number) => {
      let left = Math.min(0.05, (now - last) / 1000)
      last = now
      for (; left > 0; left -= 1 / 240) step(Math.min(left, 1 / 240))
      draw()
      const asleep = y >= h - R - 0.5 && vy === 0 && Math.abs(vx) < 6
      frame = asleep ? 0 : requestAnimationFrame(loop)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }

    const down = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      guided = false
      hand = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }
      vx = vy = 0
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (hand?.id !== e.pointerId) return
      const dt = Math.max(0.008, (e.timeStamp - hand.t) / 1000)
      const dx = e.clientX - hand.x
      const dy = e.clientY - hand.y
      vx = vx * 0.5 + (dx / dt) * 0.5
      vy = vy * 0.5 + (dy / dt) * 0.5
      x = Math.min(w - R, Math.max(R, x + dx))
      y = Math.min(h - R, Math.max(R, y + dy))
      hand = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }
      draw()
    }
    const up = (e: PointerEvent) => {
      if (hand?.id !== e.pointerId) return
      // Held still before letting go: drop it, don't throw it.
      if (e.timeStamp - hand.t > 90) vx = vy = 0
      hand = null
      const top = 1900
      vx = Math.max(-top, Math.min(top, vx))
      // However hard the throw, it peaks just above the stage and comes back.
      vy = Math.max(-Math.sqrt(2 * G * (y + 60)), Math.min(top, vy))
      if (prefersStill()) {
        y = h - R
        draw()
      } else run()
    }

    game.current = {
      shoot() {
        if (guided) return
        if (prefersStill()) return setMade((n) => n + 1)
        const t = 0.95
        guided = true
        vx = (w - (RIM_LEFT + RIM_RIGHT) / 2 - x) / t
        vy = (rimY() - y - 0.5 * G * t * t) / t
        run()
      },
    }
    rest()
    const size = new ResizeObserver(() => {
      if (box.clientWidth === w && box.clientHeight === h) return
      w = box.clientWidth
      h = box.clientHeight
      rest()
      guided = false
    })
    size.observe(box)
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
  }, [])

  return (
    <div className="toy">
      <div className="court" ref={stage}>
        {children}
        <svg className="hoop" viewBox="0 0 130 200" aria-hidden="true">
          <path className="board" d="M86 0V98" />
          <path className="post" d="M92 50H130" />
          <path className="net" d="M10 86L24 136H66L80 86M27 86L34 136M45 86V136M63 86L56 136M16 106H74M20 122H70" />
          <path className="rim" d="M8 84H84" />
        </svg>
        <div className="ball" ref={ball} aria-hidden="true">
          <svg viewBox="0 0 50 50">
            <circle cx="25" cy="25" r="23.5" />
            <path d="M25 1.5V48.5M1.5 25H48.5M9 8Q24 25 9 42M41 8Q26 25 41 42" />
          </svg>
        </div>
      </div>
      <div className="toy-bar">
        <button type="button" className="button" onClick={() => game.current?.shoot()}>
          Shoot
        </button>
        <p role="status">
          {made === 0 ? "No baskets yet" : `${made} ${made === 1 ? "basket" : "baskets"}`}
        </p>
      </div>
      <p className="toy-note">Drag the ball and fling it at the hoop, or press Shoot.</p>
    </div>
  )
}
