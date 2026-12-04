"use client"

import { useEffect, useRef } from "react"
import { ViewTransition } from "@/components/view-transition"

const SWEEP_MS = 520
const ease = (k: number) => k * k * (3 - 2 * k)

/**
 * The quiet cousin of the living name, for links and summaries: one wave of
 * weight crosses the title when its row is hovered or focused by keyboard,
 * and letters near the cursor stay heavy. Rests on plain CSS.
 */
export function LivingTitle({
  text,
  rest = 600,
  className,
  morph,
}: {
  text: string
  rest?: number
  className?: string
  /** Shared name for the page-to-page title morph. */
  morph?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = ref.current
    const host = root?.closest<HTMLElement>("a, summary")
    if (!root || !host) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")

    const letters = Array.from(root.querySelectorAll<HTMLSpanElement>(".t"))
    const n = letters.length
    const current = new Float32Array(n)
    let pointer: { x: number; y: number } | null = null
    let sweepStart = 0
    let raf = 0

    const frame = (now: number) => {
      raf = 0
      const box = root.getBoundingClientRect()
      const size = parseFloat(getComputedStyle(root).fontSize)
      const p = sweepStart ? (now - sweepStart) / SWEEP_MS : 2
      if (p > 1) sweepStart = 0

      // Read every position before writing any style.
      const targets = letters.map((el, i) => {
        let t = 0
        if (p <= 1) {
          const head = -0.25 + p * 1.5
          t = ease(Math.max(0, 1 - Math.abs(i / Math.max(1, n - 1) - head) / 0.25))
        }
        if (pointer) {
          const x = box.left + el.offsetLeft - letters[0].offsetLeft + el.offsetWidth / 2
          const d = Math.hypot(pointer.x - x, pointer.y - (box.top + box.height / 2))
          t = Math.max(t, ease(Math.max(0, 1 - d / (size * 2.6))))
        }
        return t
      })

      let moving = false
      targets.forEach((t, i) => {
        const next = current[i] + (t - current[i]) * 0.22
        current[i] = Math.abs(next - t) < 0.004 ? t : next
        if (current[i] !== t) moving = true
        const c = current[i]
        letters[i].style.fontVariationSettings = c
          ? `"wght" ${(rest + (1000 - rest) * c).toFixed(0)}, "wdth" ${(100 - 14 * c).toFixed(1)}, "slnt" ${(-10 * c).toFixed(2)}, "opsz" 14`
          : ""
      })
      if (moving || sweepStart) kick()
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const sweep = () => {
      if (reduced.matches) return
      sweepStart = performance.now()
      kick()
    }

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") sweep()
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced.matches) return
      pointer = { x: e.clientX, y: e.clientY }
      kick()
    }
    const onLeave = () => {
      pointer = null
      kick()
    }
    const onFocus = () => {
      if (host.matches(":focus-visible")) sweep()
    }

    host.addEventListener("pointerenter", onEnter)
    host.addEventListener("pointermove", onMove, { passive: true })
    host.addEventListener("pointerleave", onLeave)
    host.addEventListener("focus", onFocus)
    return () => {
      cancelAnimationFrame(raf)
      host.removeEventListener("pointerenter", onEnter)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerleave", onLeave)
      host.removeEventListener("focus", onFocus)
    }
  }, [text, rest])

  const glyphs = (
    <span aria-hidden="true" className="glyphs">
      {Array.from(text).map((ch, i) => (
        <span key={i} className="t">
          {ch}
        </span>
      ))}
    </span>
  )

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {morph ? (
        <ViewTransition name={morph} share="title-morph" default="none">
          {glyphs}
        </ViewTransition>
      ) : (
        glyphs
      )}
    </span>
  )
}
