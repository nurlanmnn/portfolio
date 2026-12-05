"use client"

import { useEffect } from "react"
import { Moon, Sun } from "@/components/icons"

const systemTheme = () =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"

/** Match the browser chrome to a chosen theme. */
function paintChrome() {
  if (!document.documentElement.dataset.theme) return
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", bg))
}

/**
 * Follows the system until pressed. The layout's inline script restores a
 * saved choice before first paint; CSS picks the icon and label to show.
 */
export function ThemeToggle() {
  useEffect(paintChrome, [])

  const toggle = () => {
    const root = document.documentElement
    const next = (root.dataset.theme ?? systemTheme()) === "dark" ? "light" : "dark"
    const apply = () => {
      root.dataset.theme = next
      paintChrome()
    }
    try {
      // Choosing the system's own theme means following the system again.
      if (next === systemTheme()) localStorage.removeItem("theme")
      else localStorage.setItem("theme", next)
    } catch {
      // Storage blocked: the choice lasts for this visit.
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!document.startViewTransition || still) return apply()
    // Tag the switch so CSS gives it a crossfade, not the page-change animation.
    root.classList.add("theme-switch")
    document
      .startViewTransition(apply)
      .finished.finally(() => root.classList.remove("theme-switch"))
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <span className="to-dark">
        <Moon />
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="to-light">
        <Sun />
        <span className="sr-only">Switch to light mode</span>
      </span>
    </button>
  )
}
