"use client"

import { useEffect, useRef } from "react"

/**
 * Each card plays its little story once, when it scrolls into view, and again
 * when pointed at or focused. Without JavaScript, or with reduced motion, the
 * cards simply rest on their last frame. The animations are in plots.css.
 */
export function PlayList({ children }: { children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const cards = Array.from(list.current?.querySelectorAll<HTMLElement>("a") ?? [])
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          seen.unobserve(e.target)
          const card = e.target as HTMLElement
          if (card.dataset.play === "ready") card.dataset.play = "on"
        }),
      { threshold: 0.4 }
    )
    const replay = (e: Event) => {
      const card = e.currentTarget as HTMLElement
      if (calm.matches || card.dataset.play === "ready") return
      // A tap is about to open the page; leave the card be.
      if (e instanceof PointerEvent && e.pointerType !== "mouse") return
      if (e.type === "focus" && !card.matches(":focus-visible")) return
      if (card.getAnimations({ subtree: true }).some((a) => a.playState === "running")) return
      delete card.dataset.play
      void card.offsetWidth
      card.dataset.play = "on"
    }
    const reset = () =>
      cards.forEach((card) => {
        seen.unobserve(card)
        if (calm.matches) return delete card.dataset.play
        card.dataset.play = "ready"
        seen.observe(card)
      })
    reset()
    calm.addEventListener("change", reset)
    cards.forEach((card) => {
      card.addEventListener("pointerenter", replay)
      card.addEventListener("focus", replay)
    })
    return () => {
      seen.disconnect()
      calm.removeEventListener("change", reset)
      cards.forEach((card) => {
        card.removeEventListener("pointerenter", replay)
        card.removeEventListener("focus", replay)
      })
    }
  }, [])

  return (
    <ul className="plots" ref={list}>
      {children}
    </ul>
  )
}
