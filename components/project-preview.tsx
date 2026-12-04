"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

export interface PreviewItem {
  slug: string
  src: string
  width: number
  height: number
  kind: "phone" | "wide"
}

const WIDE_W = 340
const PHONE_W = 150

/**
 * A real screenshot trails the cursor while it is over a project row in the
 * index. Pointer devices only and purely decorative: every project is a link
 * with its own page, and touch visitors never needed this to read anything.
 */
export function ProjectPreview({ items }: { items: PreviewItem[] }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-preview]"))
    const known = new Set(items.map((i) => i.slug))

    let x = 0
    let y = 0
    let px = 0
    let py = 0
    let tilt = 0
    let raf = 0
    let shown = false

    const place = () => {
      frame.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`
    }

    const tick = () => {
      raf = 0
      const k = reduced.matches ? 1 : 0.14
      const dx = x - px
      px += dx * k
      py += (y - py) * k
      // Lean into the direction of travel, a little.
      const goal = reduced.matches ? 0 : Math.max(-6, Math.min(6, dx * 0.06))
      tilt += (goal - tilt) * 0.12
      place()
      if (Math.abs(x - px) > 0.3 || Math.abs(y - py) > 0.3 || Math.abs(tilt) > 0.02) {
        raf = requestAnimationFrame(tick)
      }
    }

    const bySlug = new Map(items.map((i) => [i.slug, i]))
    let currentSlug: string | null = null

    // Size comes from the entering item, not the frame, which React may not
    // have resized yet.
    const follow = (slug: string, e: PointerEvent) => {
      const item = bySlug.get(slug)
      if (!item) return
      const w = item.kind === "phone" ? PHONE_W : WIDE_W
      const h = (w * item.height) / item.width
      const right = e.clientX + 28 + w < window.innerWidth - 16
      x = right ? e.clientX + 28 : e.clientX - 28 - w
      y = Math.min(window.innerHeight - h - 16, Math.max(16, e.clientY - h * 0.55))
      if (!shown) {
        px = x
        py = y
        shown = true
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }

    // Enter and move both (re)show, so the preview returns after a scroll
    // without the cursor having to leave the row first.
    const show = (slug: string) => (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches || !known.has(slug)) return
      // React skips the render when nothing changed, so setting every move
      // keeps the picture and the cursor from ever disagreeing.
      currentSlug = slug
      setArmed(true)
      setActive(slug)
      follow(slug, e)
    }
    const leave = (e: PointerEvent) => {
      const to = e.relatedTarget as HTMLElement | null
      if (to?.closest?.("[data-preview]")) return
      currentSlug = null
      setActive(null)
      shown = false
    }

    const handlers = rows.map((row) => {
      const onShow = show(row.dataset.preview ?? "")
      row.addEventListener("pointerenter", onShow)
      row.addEventListener("pointermove", onShow, { passive: true })
      row.addEventListener("pointerleave", leave)
      return { row, onShow }
    })
    // Scrolling under a still cursor moves the row away; hide rather than lie.
    const onScroll = () => {
      if (!currentSlug) return
      currentSlug = null
      setActive(null)
      shown = false
    }
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      handlers.forEach(({ row, onShow }) => {
        row.removeEventListener("pointerenter", onShow)
        row.removeEventListener("pointermove", onShow)
        row.removeEventListener("pointerleave", leave)
      })
    }
  }, [items])

  const current = items.find((i) => i.slug === active)
  // Keep the last shape while it fades out, so the frame never collapses.
  const lastRef = useRef<PreviewItem | undefined>(undefined)
  if (current) lastRef.current = current
  const shape = current ?? lastRef.current

  return (
    <div
      ref={frameRef}
      className="preview"
      data-open={current ? "" : undefined}
      data-kind={shape?.kind}
      style={shape ? { aspectRatio: `${shape.width} / ${shape.height}` } : undefined}
      aria-hidden="true"
    >
      {armed &&
        items.map((item) => (
          <Image
            key={item.slug}
            src={item.src}
            alt=""
            width={item.width}
            height={item.height}
            sizes={`${item.kind === "phone" ? PHONE_W : WIDE_W}px`}
            data-on={item.slug === active ? "" : undefined}
            data-kind={item.kind}
            loading="eager"
          />
        ))}
    </div>
  )
}
