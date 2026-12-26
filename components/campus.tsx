"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { Close, Pause, Play, TurnLeft, TurnRight } from "@/components/icons"
import { places, projectContext } from "@/lib/places"
import type { Place } from "@/lib/places"
import type { LabelPoint, Town } from "@/lib/town"

const isNight = () => {
  const chosen = document.documentElement.dataset.theme
  return chosen ? chosen === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches
}

/**
 * The 3D town beside the introduction. A still picture shows first and stays
 * if WebGL is unavailable; the same content is listed in full further down
 * the page, so nothing here is required reading.
 */
export function Campus() {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const town = useRef<Town | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(-1)
  const [paused, setPaused] = useState(false)
  /** The building under the mouse. */
  const [near, setNear] = useState(-1)
  // The panel keeps its content while it slides away.
  const [shown, setShown] = useState<Place | null>(null)

  useEffect(() => {
    const el = canvas.current
    const host = labels.current
    if (!el || !host) return
    const connection = (navigator as { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return

    let gone = false
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const wide = window.matchMedia("(min-width: 960px)")
    const dark = window.matchMedia("(prefers-color-scheme: dark)")
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>("button"))
    if (calm.matches) setPaused(true)

    const syncNight = () => town.current?.setNight(isNight())
    const syncCalm = () => {
      town.current?.setStill(calm.matches)
      town.current?.setPaused(calm.matches)
      setPaused(calm.matches)
    }
    const theme = new MutationObserver(syncNight)
    const inView = new IntersectionObserver(([entry]) =>
      town.current?.setVisible(entry.isIntersecting)
    )
    const onLost = (e: Event) => {
      e.preventDefault()
      // The signs and panel are about to go; keep the visitor's place.
      if (root.current?.contains(document.activeElement)) root.current.focus({ preventScroll: true })
      town.current?.dispose()
      town.current = null
      setActive(-1)
      setReady(false)
    }

    const start = async () => {
      try {
        const { createTown } = await import("@/lib/town")
        if (gone) return
        const made = await createTown({
          canvas: el,
          spots: places,
          night: isNight(),
          still: calm.matches,
          isWide: () => wide.matches,
          onLabels: (points, width) => placeLabels(buttons, points, width),
        })
        if (gone) return made.dispose()
        town.current = made
        // Either setting may have changed while the town was being built.
        syncNight()
        syncCalm()
        calm.addEventListener("change", syncCalm)
        el.addEventListener("webglcontextlost", onLost)
        theme.observe(document.documentElement, { attributeFilter: ["data-theme"] })
        dark.addEventListener("change", syncNight)
        inView.observe(el)
        setReady(true)
      } catch {
        // No WebGL: the still picture stays.
      }
    }
    // Let the text paint and settle before spending time on the scene.
    const timer = window.setTimeout(start, 200)

    return () => {
      gone = true
      window.clearTimeout(timer)
      theme.disconnect()
      inView.disconnect()
      dark.removeEventListener("change", syncNight)
      calm.removeEventListener("change", syncCalm)
      el.removeEventListener("webglcontextlost", onLost)
      town.current?.dispose()
      town.current = null
    }
  }, [])

  const close = useCallback(() => {
    setActive(-1)
    // Signs are hidden while a building is open; wait for them to return.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
    )
  }, [])

  useEffect(() => {
    town.current?.focus(active)
    if (active < 0) return
    panel.current?.scrollTo(0, 0)
    // On small screens the panel is a sheet, so bring the building above it.
    if (!window.matchMedia("(min-width: 960px)").matches) canvas.current?.scrollIntoView()
    panel.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, close])

  const open = (i: number, from?: HTMLElement | null) => {
    if (from) opener.current = from
    setNear(-1)
    setShown(places[i])
    setActive(i)
  }

  const drag = useRef<{ id: number; x: number; moved: number } | null>(null)

  return (
    <div className="campus" ref={root} tabIndex={-1} data-ready={ready || undefined} data-open={active >= 0 || undefined}>
      <div className="stage">
        <div className="town-still" aria-hidden="true" />
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(e) => {
            if (drag.current) return
            drag.current = { id: e.pointerId, x: e.clientX, moved: 0 }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!drag.current && e.pointerType === "mouse") {
              const box = e.currentTarget.getBoundingClientRect()
              const i = town.current?.point({ x: e.clientX - box.left, y: e.clientY - box.top }) ?? -1
              setNear(active < 0 ? i : -1)
              return
            }
            if (drag.current?.id !== e.pointerId) return
            const dx = e.clientX - drag.current.x
            drag.current.x = e.clientX
            drag.current.moved += Math.abs(dx)
            town.current?.rotate(-dx * 0.005)
          }}
          onPointerLeave={() => {
            town.current?.point(null)
            setNear(-1)
          }}
          data-near={near >= 0 || undefined}
          onPointerCancel={(e) => {
            if (drag.current?.id === e.pointerId) drag.current = null
          }}
          onPointerUp={(e) => {
            if (drag.current?.id !== e.pointerId) return
            const tapped = drag.current.moved < 6
            drag.current = null
            if (!tapped || !town.current) return
            const box = e.currentTarget.getBoundingClientRect()
            const i = town.current.hit(e.clientX - box.left, e.clientY - box.top)
            if (i >= 0) open(i, labels.current?.querySelectorAll("button")[i])
            else if (active >= 0) close()
          }}
        />
        <div className="signs" ref={labels}>
          {places.map((p, i) => (
            <button
              key={p.label}
              type="button"
              aria-expanded={active === i}
              aria-controls="place"
              data-hidden={(active >= 0 && active !== i) || undefined}
              data-near={near === i || undefined}
              onPointerEnter={() => town.current?.point(i)}
              onPointerLeave={() => town.current?.point(null)}
              onFocus={() => town.current?.point(i)}
              onBlur={() => town.current?.point(null)}
              onClick={(e) => open(i, e.currentTarget)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="town-controls">
        <p>Pick a building and I’ll meet you there.</p>
        <button type="button" onClick={() => town.current?.rotate(0.3)}>
          <TurnLeft />
          <span className="sr-only">Turn the town left</span>
        </button>
        <button type="button" onClick={() => town.current?.rotate(-0.3)}>
          <TurnRight />
          <span className="sr-only">Turn the town right</span>
        </button>
        <button
          type="button"
          onClick={() => {
            town.current?.setPaused(!paused)
            setPaused(!paused)
          }}
        >
          {paused ? <Play /> : <Pause />}
          <span className="sr-only">{paused ? "Play the animation" : "Pause the animation"}</span>
        </button>
      </div>

      <section
        id="place"
        ref={panel}
        className="place"
        tabIndex={-1}
        aria-label={shown?.label ?? "Building"}
        inert={active < 0}
      >
        <button type="button" className="place-close" onClick={close}>
          <Close />
          <span className="sr-only">Close</span>
        </button>
        {shown && <PlaceDetails place={shown} />}
        <div className="place-next">
          <button type="button" onClick={() => open((active + 1) % places.length)}>
            Next building
          </button>
        </div>
      </section>
    </div>
  )
}

function PlaceDetails({ place }: { place: Place }) {
  if (place.kind === "job") {
    const { job } = place
    return (
      <div className="place-body">
        <h2>{job.company}</h2>
        <p className="quiet">
          {job.title}, {job.period}
        </p>
        <ul>
          {job.description.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </div>
    )
  }
  const { project } = place
  const phone = project.shots?.kind === "phone"
  return (
    <>
      {project.shots && (
        <div className={`place-shots on-${project.slug}`}>
          {project.shots.items.slice(0, phone ? 2 : 1).map((s) => (
            <Image
              key={s.src}
              className={phone ? "phone" : undefined}
              src={s.src}
              alt={s.alt}
              width={s.width}
              height={s.height}
              sizes={phone ? "180px" : "420px"}
            />
          ))}
        </div>
      )}
      <div className="place-body">
        <h2>{project.title}</h2>
        <p className="quiet">{projectContext(project)}</p>
        <p>{project.description}</p>
        <div className="actions">
          <Link className="button" href={`/projects/${project.slug}`}>
            See the project
          </Link>
          {project.demo && (
            <a href={project.demo} target="_blank" rel="noopener noreferrer">
              App Store
            </a>
          )}
          {project.npm && (
            <a href={project.npm} target="_blank" rel="noopener noreferrer">
              npm
            </a>
          )}
          {project.devpost && (
            <a href={project.devpost} target="_blank" rel="noopener noreferrer">
              Devpost
            </a>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
        </div>
        <ul>
          {project.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>
    </>
  )
}

/**
 * Hang each sign over its building. Where two would overlap (phones), the one
 * further back moves up and its stem grows to reach the roof.
 */
function placeLabels(buttons: HTMLButtonElement[], points: LabelPoint[], width: number) {
  const signs = buttons
    .map((el, i) => ({ el, at: points[i], w: el.offsetWidth, h: el.offsetHeight }))
    .filter((s) => !s.el.dataset.hidden)
    .sort((a, b) => b.at.y - a.at.y)
  const placed: { x: number; y: number; w: number; h: number }[] = []
  for (const { el, at, w, h } of signs) {
    const x = Math.max(6, Math.min(width - w - 6, at.x - w / 2))
    let y = at.y - h - 8
    const clash = () =>
      placed.find((p) => x < p.x + p.w + 4 && x + w + 4 > p.x && y < p.y + p.h + 3 && y + h + 3 > p.y)
    for (let p = clash(); p; p = clash()) y = p.y - h - 4
    placed.push({ x, y, w, h })
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    el.style.setProperty("--stem", `${Math.max(8, at.y - y - h).toFixed(1)}px`)
    el.style.setProperty("--stem-x", `${Math.max(8, Math.min(w - 8, at.x - x)).toFixed(1)}px`)
  }
}
