"use client"

import { useEffect, useRef } from "react"

const REST = { wght: 200, wdth: 100, slnt: 0 }
const PEAK = { wght: 1000, wdth: 72, slnt: -10 }

function settings(t: number) {
  const w = REST.wght + (PEAK.wght - REST.wght) * t
  const d = REST.wdth + (PEAK.wdth - REST.wdth) * t
  const s = REST.slnt + (PEAK.slnt - REST.slnt) * t
  return `"wght" ${w.toFixed(0)}, "wdth" ${d.toFixed(1)}, "slnt" ${s.toFixed(2)}, "opsz" 144`
}

/**
 * The name as a living object: each letter swells, narrows and leans toward
 * the pointer (or a dragging finger) and relaxes when it leaves. Purely
 * decorative; the accessible name is plain text.
 */
export function LivingName({ lines }: { lines: string[] }) {
  const rootRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const letters = Array.from(root.querySelectorAll<HTMLSpanElement>(".l"))
    const n = letters.length
    const current = new Float32Array(n)
    const written = new Float32Array(n).fill(-1)
    let centers: { x: number; y: number }[] = []
    let radius = 200
    let pointer: { x: number; y: number } | null = null
    let raf = 0
    let introStart = 0

    const measure = () => {
      letters.forEach((el) => (el.style.fontVariationSettings = settings(0)))
      written.fill(-1)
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

    const frame = (now: number) => {
      raf = 0
      let moving = false
      for (let i = 0; i < n; i++) {
        const t = target(i, now)
        const next = current[i] + (t - current[i]) * 0.16
        current[i] = Math.abs(next - t) < 0.001 ? t : next
        if (current[i] !== t) moving = true
        if (Math.abs(current[i] - written[i]) > 0.002) {
          letters[i].style.fontVariationSettings = settings(current[i])
          written[i] = current[i]
        }
      }
      if (moving || pointer || introStart) kick()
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

    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(measure, 120)
    }

    document.fonts.ready.then(() => {
      measure()
      introStart = performance.now() + 450
      kick()
    })

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onMove, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointercancel", onLeave, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    window.addEventListener("blur", onLeave)
    window.addEventListener("resize", onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onLeave)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("blur", onLeave)
      window.removeEventListener("resize", onResize)
    }
  }, [])

  return (
    <h1 ref={rootRef} className="living-name">
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden="true">
        {lines.map((line) => (
          <span key={line} className="line">
            {Array.from(line).map((ch, i) => (
              <span key={i} className="l">
                {ch}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  )
}
