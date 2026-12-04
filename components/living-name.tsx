"use client"

import { useEffect, useRef } from "react"
import { ViewTransition } from "@/components/view-transition"

const REST = { wdth: 100, slnt: 0 }
const PEAK = { wght: 1000, wdth: 72, slnt: -10 }

/**
 * t is the pointer's pull on a letter (0–1); lean is the scroll's (0–1).
 * Scrolling leans the letters fully but only partly thickens them, so it
 * reads as motion rather than a second hover.
 */
function settings(t: number, lean: number, rest: number) {
  const w = Math.max(t, lean * 0.35)
  const d = Math.max(t, lean * 0.45)
  const s = Math.max(t, lean)
  return `"wght" ${(rest + (PEAK.wght - rest) * w).toFixed(0)}, "wdth" ${(REST.wdth + (PEAK.wdth - REST.wdth) * d).toFixed(1)}, "slnt" ${(REST.slnt + (PEAK.slnt - REST.slnt) * s).toFixed(2)}, "opsz" 144`
}

/**
 * The name as a living object: each letter swells, narrows and leans toward
 * the pointer (or a dragging finger) and relaxes when it leaves. A click or
 * tap sends a ripple out from that point, and scrolling leans the letters in
 * a trailing wave that settles when the page stops. Purely decorative; the
 * accessible name is plain text.
 */
export function LivingName({
  lines,
  className = "living-name",
  rest = 200,
  intro = true,
  morph,
}: {
  lines: string[]
  className?: string
  rest?: number
  intro?: boolean
  /** Shared name for the page-to-page title morph. */
  morph?: string
}) {
  const rootRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const letters = Array.from(root.querySelectorAll<HTMLSpanElement>(".l"))
    const n = letters.length
    const current = new Float32Array(n)
    const lean = new Float32Array(n)
    const writtenT = new Float32Array(n).fill(-1)
    const writtenL = new Float32Array(n).fill(-1)
    let centers: { x: number; y: number }[] = []
    let radius = 200
    let pointer: { x: number; y: number } | null = null
    let raf = 0
    let introStart = 0
    let ripple: { x: number; y: number; start: number; reach: number } | null = null
    let disposed = false
    let leanTarget = 0
    let lastScroll = { y: window.scrollY, t: performance.now() }
    let visible = true

    const measure = () => {
      letters.forEach((el) => (el.style.fontVariationSettings = settings(0, 0, rest)))
      writtenT.fill(-1)
      writtenL.fill(-1)
      const size = parseFloat(getComputedStyle(root).fontSize)
      radius = size * 1.35
      centers = letters.map((el) => {
        const r = el.getBoundingClientRect()
        return {
          x: r.left + r.width / 2 + window.scrollX,
          y: r.top + r.height / 2 + window.scrollY,
        }
      })
      kick()
    }

    const rippleAt = (i: number, now: number) => {
      if (!ripple) return 0
      const front = ((now - ripple.start) / 900) * ripple.reach
      const d = Math.hypot(centers[i].x - ripple.x, centers[i].y - ripple.y)
      const k = Math.max(0, 1 - Math.abs(d - front) / (radius * 0.7))
      return k * k * (3 - 2 * k)
    }

    const target = (i: number, now: number) => {
      if (pointer) {
        const c = centers[i]
        const dx = pointer.x - c.x
        const dy = (pointer.y - c.y) * 1.4
        const d = Math.hypot(dx, dy)
        const k = Math.max(0, 1 - d / radius)
        return k * k * (3 - 2 * k)
      }
      // One sweep on arrival so the effect announces itself, then rest.
      if (introStart) {
        const p = (now - introStart) / 1700
        if (p >= 0 && p <= 1) {
          const head = -0.2 + p * 1.4
          const pos = i / (n - 1)
          const k = Math.max(0, 1 - Math.abs(pos - head) / 0.16)
          return k * k * (3 - 2 * k) * 0.85
        }
        if (p > 1) introStart = 0
      }
      return 0
    }

    let lastFrame = 0

    const frame = (now: number) => {
      raf = 0
      let moving = false
      if (ripple && now - ripple.start > 900) ripple = null
      // Scroll stops sending events, so the impulse fades on its own; scaled
      // by elapsed time so 60 Hz and 120 Hz screens feel the same.
      const steps = Math.min(4, lastFrame ? (now - lastFrame) / 16.7 : 1)
      lastFrame = now
      leanTarget = leanTarget < 0.002 ? 0 : leanTarget * Math.pow(0.9, steps)
      for (let i = 0; i < n; i++) {
        // While a ripple runs it owns the letters, so its ring stays visible.
        const t = ripple ? rippleAt(i, now) : target(i, now)
        const next = current[i] + (t - current[i]) * 0.16
        current[i] = Math.abs(next - t) < 0.001 ? t : next
        if (current[i] !== t) moving = true

        // Earlier letters answer the scroll first, so the lean travels.
        const follow = 1 - Math.pow(1 - (0.2 - 0.13 * (i / Math.max(1, n - 1))), steps)
        const nextL = lean[i] + (leanTarget - lean[i]) * follow
        lean[i] = Math.abs(nextL - leanTarget) < 0.001 ? leanTarget : nextL
        if (lean[i] !== leanTarget) moving = true

        if (
          Math.abs(current[i] - writtenT[i]) > 0.002 ||
          Math.abs(lean[i] - writtenL[i]) > 0.002
        ) {
          letters[i].style.fontVariationSettings = settings(current[i], lean[i], rest)
          writtenT[i] = current[i]
          writtenL[i] = lean[i]
        }
      }
      if (moving || ripple || introStart || leanTarget) kick()
      else lastFrame = 0
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      pointer = { x: e.pageX, y: e.pageY }
      kick()
    }
    const onLeave = () => {
      pointer = null
      kick()
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave()
    }

    const onScroll = () => {
      const now = performance.now()
      const dt = Math.max(16, now - lastScroll.t)
      const v = Math.abs(window.scrollY - lastScroll.y) / dt
      lastScroll = { y: window.scrollY, t: now }
      if (!visible) return
      leanTarget = Math.min(1, Math.max(leanTarget, v / 2.2))
      kick()
    }

    const onClick = (e: MouseEvent) => {
      if (!centers.length) return
      introStart = 0
      const far = Math.max(
        ...centers.map((c) => Math.hypot(c.x - e.pageX, c.y - e.pageY))
      )
      ripple = {
        x: e.pageX,
        y: e.pageY,
        start: performance.now(),
        reach: far + radius * 0.7,
      }
      kick()
    }

    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(measure, 120)
    }

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    seen.observe(root)

    document.fonts.ready.then(() => {
      if (disposed) return
      measure()
      if (!intro) return
      introStart = performance.now() + 450
      kick()
    })

    root.addEventListener("click", onClick)
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onMove, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointercancel", onLeave, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    window.addEventListener("blur", onLeave)
    window.addEventListener("resize", onResize)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      seen.disconnect()
      root.removeEventListener("click", onClick)
      window.clearTimeout(resizeTimer)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onLeave)
      window.removeEventListener("scroll", onScroll)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("blur", onLeave)
      window.removeEventListener("resize", onResize)
    }
  }, [rest, intro])

  const glyphs = (
    <span aria-hidden="true" className="glyphs">
      {lines.map((line) => (
        <span key={line} className="line">
          {Array.from(line).map((ch, i) => (
            <span key={i} className="l">
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
      ))}
    </span>
  )

  return (
    <h1 ref={rootRef} className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      {morph ? (
        <ViewTransition name={morph} share="title-morph" default="none">
          {glyphs}
        </ViewTransition>
      ) : (
        glyphs
      )}
    </h1>
  )
}
