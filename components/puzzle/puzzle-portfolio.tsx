"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { DossierPanel, type PanelId } from "./dossier-panel"
import { RecruiterActions } from "@/components/recruiter-actions"
import { personalInfo } from "@/lib/data"
import {
  loadPuzzleProgress,
  savePuzzleProgress,
  clearPuzzleProgress,
} from "@/lib/puzzle-progress"
import {
  clearanceLabel,
  clearGagState,
  SECRET_TERMINAL,
  KONAMI_TOAST,
  DECOY_SPAM_TOAST,
  FOOTER_TOAST,
  HIRE_COMPLETE_TOAST,
} from "@/lib/dossier-gags"
import { useDossierGags } from "@/hooks/use-dossier-gags"

export interface PuzzlePieceDef {
  id: PanelId
  label: string
  hint: string
  rotation: number
  scatter: { x: number; y: number }
  slot: { row: number; col: number }
  color: string
}

// Scatter positions (percent of the play zone) keep pieces in the side
// gutters next to the board; they are only used at the `lg` breakpoint and up.
const PIECES: PuzzlePieceDef[] = [
  {
    id: "about",
    label: "WHO???",
    hint: "identity unknown",
    rotation: -7,
    scatter: { x: 2, y: 16 },
    slot: { row: 0, col: 0 },
    color: "#fde047",
  },
  {
    id: "skills",
    label: "TOOLS",
    hint: "the stack",
    rotation: 5,
    scatter: { x: 86, y: 12 },
    slot: { row: 0, col: 1 },
    color: "#86efac",
  },
  {
    id: "experience",
    label: "JOBS",
    hint: "work history",
    rotation: -4,
    scatter: { x: 3, y: 62 },
    slot: { row: 0, col: 2 },
    color: "#fda4af",
  },
  {
    id: "projects",
    label: "SHIPPED",
    hint: "proof of work",
    rotation: 8,
    scatter: { x: 87, y: 66 },
    slot: { row: 1, col: 0 },
    color: "#93c5fd",
  },
  {
    id: "contact",
    label: "HIRE ME",
    hint: "open channel",
    rotation: -6,
    scatter: { x: 85, y: 40 },
    slot: { row: 1, col: 1 },
    color: "#c41e3a",
  },
  {
    id: "resume",
    label: "PDF",
    hint: "paper trail",
    rotation: 3,
    scatter: { x: 1, y: 40 },
    slot: { row: 1, col: 2 },
    color: "#d4d4d8",
  },
]

const DECOYS = [
  { id: "d1", label: "DELETE SYSTEM32", msg: "Access denied. System32 lives to see another day." },
  { id: "d2", label: "ACCEPT ALL COOKIES", msg: "No cookies here. This site doesn't track you." },
  { id: "d3", label: "I AM A ROBOT", msg: "CAPTCHA failed. You seem human. Suspicious." },
]

const MISS_LINES = [
  "Not that slot. Match the label on the board.",
  "Close, but no. Each tab has its own slot.",
  "That file belongs somewhere else on the board.",
]

const COMPLETE_MSG =
  "Dossier complete. Every file is open — click any tab to read it."

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
]

function randomMiss() {
  return MISS_LINES[Math.floor(Math.random() * MISS_LINES.length)]
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const update = () => setMatches(mql.matches)
    update()
    mql.addEventListener("change", update)
    return () => mql.removeEventListener("change", update)
  }, [query])
  return matches
}

function useSnackbar() {
  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const dismiss = useCallback(() => {
    setMsg(null)
    window.clearTimeout(timer.current)
  }, [])

  const show = useCallback((text: string) => {
    setMsg(text)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(null), 3200)
  }, [])

  return { msg, show, dismiss }
}

function IntroOverlay({ onEnter }: { onEnter: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ y: 30, rotate: -2 }}
        animate={{ y: 0, rotate: 0 }}
        className="max-w-md border-4 border-ink bg-manilla p-6 shadow-[12px_12px_0_#c41e3a] sm:p-8"
      >
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-stamp">
          Case file · {personalInfo.name}
        </p>
        <h1 className="mt-3 font-display text-3xl uppercase leading-[0.95] text-ink sm:text-4xl">
          The Mammadli Box
        </h1>
        <p className="mt-3 font-mono text-sm font-semibold text-ink">
          {personalInfo.headline}
        </p>
        <p className="mt-4 font-mono text-sm leading-relaxed text-ink/75">
          This portfolio is a puzzle. Put the six files on the evidence board
          to open them — or skip straight to the quick view.
        </p>
        <ul className="mt-4 space-y-1 font-mono text-xs text-ink/70">
          <li>→ Drag a tab onto its slot, or tap the tab and then the slot</li>
          <li>→ Click a placed tab to read the file</li>
          <li>→ Type <span className="bg-highlighter px-1">help</span> in the terminal</li>
        </ul>
        <button
          onClick={onEnter}
          className="mt-6 w-full border-2 border-ink bg-stamp py-3 font-mono text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0_#1c1917] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#1c1917]"
        >
          Open the dossier
        </button>
        <Link
          href="/overview"
          className="mt-3 block w-full border-2 border-ink bg-white/70 py-3 text-center font-mono text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-highlighter"
        >
          Skip the puzzle → quick view
        </Link>
      </motion.div>
    </motion.div>
  )
}

function PlacedPiece({ piece }: { piece: PuzzlePieceDef }) {
  return (
    <div
      className="puzzle-piece-placed group pointer-events-none flex h-full w-full flex-col items-center justify-center border-2 border-ink p-2 transition-transform group-hover:scale-[1.03]"
      style={{ backgroundColor: piece.color }}
    >
      <span
        className={`font-display text-sm uppercase leading-none sm:text-base ${piece.id === "contact" ? "text-white" : ""}`}
      >
        {piece.label}
      </span>
      <span
        className={`mt-1 font-mono text-xs uppercase ${piece.id === "contact" ? "text-white/85" : "text-ink/70"}`}
      >
        open file →
      </span>
    </div>
  )
}

function PuzzlePiece({
  piece,
  layout,
  canDrag,
  selected,
  onSelect,
  onPlace,
  onMiss,
}: {
  piece: PuzzlePieceDef
  layout: "scatter" | "tray"
  canDrag: boolean
  selected: boolean
  onSelect: (id: PanelId) => void
  onPlace: (id: PanelId) => void
  onMiss: () => void
}) {
  const [dragging, setDragging] = useState(false)
  const isContact = piece.id === "contact"
  const scattered = layout === "scatter"

  return (
    <motion.div
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0.08}
      dragSnapToOrigin={!scattered}
      onDragStart={() => setDragging(true)}
      whileHover={{ scale: 1.04 }}
      whileDrag={{ scale: 1.08, rotate: 0, zIndex: 100 }}
      onTap={() => onSelect(piece.id)}
      onDragEnd={(_, info) => {
        setDragging(false)
        const slot = document.getElementById(`slot-${piece.id}`)
        if (!slot) return
        const rect = slot.getBoundingClientRect()
        const x = info.point.x - window.scrollX
        const y = info.point.y - window.scrollY
        const inSlot =
          x > rect.left && x < rect.right && y > rect.top && y < rect.bottom
        if (inSlot) onPlace(piece.id)
        else onMiss()
      }}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${piece.label} tab: ${piece.hint}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(piece.id)
        }
      }}
      className={`puzzle-piece-scatter pointer-events-auto ${scattered ? "absolute" : "relative"} ${canDrag ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer"} ${selected ? "ring-2 ring-stamp ring-offset-2 ring-offset-manilla" : ""}`}
      style={{
        ...(scattered
          ? { left: `${piece.scatter.x}%`, top: `${piece.scatter.y}%` }
          : {}),
        rotate: dragging || selected ? 0 : piece.rotation,
        zIndex: dragging ? 100 : selected ? 60 : 50,
      }}
    >
      <div
        className={`flex w-[100px] flex-col items-center border-2 px-2 py-3 shadow-[5px_5px_0_#1c1917] ${selected ? "border-stamp" : "border-ink"}`}
        style={{ backgroundColor: piece.color }}
      >
        <span
          className={`font-display text-sm uppercase ${isContact ? "text-white" : ""}`}
        >
          {piece.label}
        </span>
        <span
          className={`mt-1 text-center font-mono text-xs leading-tight ${isContact ? "text-white/85" : "text-ink/70"}`}
        >
          {piece.hint}
        </span>
      </div>
    </motion.div>
  )
}

function FakeTerminal({
  onCommand,
}: {
  onCommand: (cmd: string) => string | null
}) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [history, setHistory] = useState<string[]>([
    "> welcome to dossier-os v0.0.1",
    "> type 'help' for commands.",
  ])
  const historyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = historyRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [history, open])

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    const response = onCommand(cmd)
    setHistory((h) => [
      ...h,
      `> ${raw}`,
      response ?? "> command not found. try 'help'",
    ])
    setInput("")
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 font-mono text-xs">
      <button
        onClick={() => setOpen(!open)}
        className="border-t-2 border-r-2 border-ink bg-ink px-4 py-2 text-highlighter hover:bg-stamp"
      >
        {open ? "▼ terminal" : "▲ terminal"}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 160 }}
            exit={{ height: 0 }}
            className="overflow-hidden border-t-2 border-ink bg-[#0a0a0a] text-green-400"
          >
            <div ref={historyRef} className="h-[128px] overflow-y-auto p-3 scroll-smooth">
              {history.map((line, i) => (
                <div key={i} className="leading-relaxed opacity-90">
                  {line}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                run(input)
              }}
              className="flex border-t border-green-900/50"
            >
              <span className="px-2 py-2 text-green-600">$</span>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-transparent py-2 pr-3 outline-none placeholder:text-green-900"
                placeholder="help"
                aria-label="Terminal command"
                spellCheck={false}
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function PuzzlePortfolio() {
  const [hydrated, setHydrated] = useState(false)
  const [started, setStarted] = useState(false)
  const [placed, setPlaced] = useState<Set<PanelId>>(new Set())
  const [selected, setSelected] = useState<PanelId | null>(null)
  const [activePanel, setActivePanel] = useState<PanelId | null>(null)
  const [complete, setComplete] = useState(false)
  const { msg, show, dismiss } = useSnackbar()
  const { noteDecoyClick, unlockSecret, hasSecret, resetGags } =
    useDossierGags()
  const isWide = useMediaQuery("(min-width: 1024px)")
  const isTouch = useMediaQuery("(pointer: coarse)")

  useEffect(() => {
    if (!hydrated) return
    let index = 0

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== KONAMI[index]) {
        index = event.key === KONAMI[0] ? 1 : 0
        return
      }
      index += 1
      if (index === KONAMI.length) {
        index = 0
        if (!hasSecret("konami")) {
          unlockSecret("konami")
          document.documentElement.classList.add("dossier-cursor-golden")
          show(KONAMI_TOAST)
        } else {
          show("Konami code already active. Enjoy the golden pin.")
        }
      }
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [hydrated, hasSecret, unlockSecret, show])

  useEffect(() => {
    if (hasSecret("konami")) {
      document.documentElement.classList.add("dossier-cursor-golden")
    }
  }, [hasSecret])

  useEffect(() => {
    const saved = loadPuzzleProgress()
    if (saved) {
      if (saved.started) setStarted(true)
      if (saved.placed.length > 0) {
        setPlaced(new Set(saved.placed))
        if (saved.placed.length === PIECES.length) setComplete(true)
      }
      if (saved.openPanel) setActivePanel(saved.openPanel)

      requestAnimationFrame(() => {
        if (saved.scrollY > 0) {
          window.scrollTo({ top: saved.scrollY, behavior: "auto" })
        }
      })
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    savePuzzleProgress({
      started,
      placed: [...placed],
      scrollY: window.scrollY,
      openPanel: activePanel,
    })
  }, [hydrated, started, placed, activePanel])

  useEffect(() => {
    if (!hydrated) return
    let timer: number
    const onScroll = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const saved = loadPuzzleProgress()
        if (!saved) return
        savePuzzleProgress({ ...saved, scrollY: window.scrollY })
      }, 120)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.clearTimeout(timer)
    }
  }, [hydrated])

  useEffect(() => {
    if (placed.size === PIECES.length && placed.size > 0) {
      setComplete(true)
      show(COMPLETE_MSG)
    }
  }, [placed, show])

  const handlePlace = (id: PanelId) => {
    setPlaced((prev) => new Set([...prev, id]))
    setSelected(null)
    show(`File "${id}" placed. Click it to read.`)
  }

  const handleSelect = (id: PanelId) => {
    setSelected((current) => (current === id ? null : id))
  }

  const handleSlotTap = (slotId: PanelId) => {
    if (placed.has(slotId)) {
      setActivePanel(slotId)
      return
    }
    if (selected === slotId) {
      handlePlace(slotId)
      return
    }
    if (selected) {
      show(randomMiss())
      return
    }
    show("Pick up a tab first, then tap its slot.")
  }

  const handleRestart = (): boolean => {
    const ok = window.confirm(
      "Start the puzzle over? Placed files will be cleared."
    )
    if (!ok) return false

    clearPuzzleProgress()
    clearGagState()
    resetGags()
    document.documentElement.classList.remove("dossier-cursor-golden")
    setStarted(false)
    setPlaced(new Set())
    setSelected(null)
    setActivePanel(null)
    setComplete(false)
    dismiss()
    window.scrollTo({ top: 0, behavior: "smooth" })
    return true
  }

  const handleCommand = (cmd: string): string | null => {
    if (cmd === "help") {
      return "> commands: help, ls, whoami, projects, resume, hire, status, reset, secrets"
    }
    if (cmd === "secrets") {
      return "> five decoy clicks · the footer is clickable · try rm -rf / · the konami code works"
    }
    if (cmd === "ls") {
      return "> who???  tools  jobs  shipped  hire_me  resume.pdf"
    }
    if (cmd === "whoami") {
      return `> ${personalInfo.name} — ${personalInfo.headline}`
    }
    if (cmd === "resume") {
      setActivePanel("resume")
      return "> opening resume."
    }
    if (cmd === "hire" || cmd === "hire me") {
      setActivePanel("contact")
      if (complete && !hasSecret("hire-complete")) {
        unlockSecret("hire-complete")
        show(HIRE_COMPLETE_TOAST)
      }
      return "> opening contact info."
    }
    if (cmd === "sudo hire me") {
      setActivePanel("contact")
      return "> permission granted. opening contact info."
    }
    if (cmd === "clear") {
      return "> nice try. this terminal keeps its history."
    }
    if (cmd === "status") {
      return `> dossier ${placed.size}/${PIECES.length} complete.`
    }
    if (cmd === "projects") {
      setActivePanel("projects")
      return "> opening the evidence locker."
    }
    if (cmd === "reset" || cmd === "restart") {
      return handleRestart()
        ? "> dossier cleared. begin again."
        : "> reset cancelled."
    }
    if (SECRET_TERMINAL[cmd]) {
      return SECRET_TERMINAL[cmd]
    }
    return null
  }

  const handleDecoyClick = (message: string) => {
    show(message)
    const unlocked = noteDecoyClick()
    if (unlocked === "decoy-spam") {
      window.setTimeout(() => show(DECOY_SPAM_TOAST), 400)
    }
  }

  const handleFooterClick = () => {
    if (hasSecret("footer")) return
    unlockSecret("footer")
    show(FOOTER_TOAST)
  }

  const pct = Math.round((placed.size / PIECES.length) * 100)
  const remaining = PIECES.filter((p) => !placed.has(p.id))
  const layout = isWide ? "scatter" : "tray"
  const pieceProps = {
    layout,
    canDrag: !isTouch,
    onSelect: handleSelect,
    onPlace: handlePlace,
    onMiss: () => show(randomMiss()),
  } as const

  return (
    <div
      className="puzzle-scene relative min-h-screen overflow-x-hidden pb-20"
      style={{ backgroundColor: "#e8dcc4", color: "#1c1917" }}
    >
      <AnimatePresence>
        {hydrated && !started && (
          <IntroOverlay onEnter={() => setStarted(true)} />
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-grid-paper opacity-40" />
      <div className="pointer-events-none absolute inset-0 grain opacity-20" />

      <header className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b-2 border-ink/10 bg-[#e8dcc4]/95 px-4 py-3 backdrop-blur-sm sm:px-8 sm:py-4">
        <div className="min-w-0">
          <p className="hidden font-mono text-xs uppercase tracking-[0.3em] text-ink/60 sm:block">
            Case #NM-2026-404
          </p>
          <h1 className="font-display text-xl uppercase leading-none text-ink sm:text-4xl">
            {personalInfo.name}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="-rotate-1 border-2 border-ink bg-white/80 px-2 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_#1c1917] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_#1c1917] sm:px-3 sm:py-2"
            title="Start the puzzle over"
          >
            ↺<span className="hidden sm:inline"> Start over</span>
          </button>
          <div
            className="rotate-2 border-4 border-stamp px-2 py-1 text-center sm:px-4 sm:py-2"
            aria-label={`Clearance ${pct}%`}
          >
            <p className="hidden font-mono text-xs font-bold uppercase text-stamp sm:block">
              Clearance
            </p>
            <p className="font-display text-lg leading-none text-stamp sm:text-2xl">
              {pct}%
            </p>
            <p className="hidden font-mono text-xs font-bold uppercase tracking-wider text-stamp/80 sm:block">
              {clearanceLabel(pct)}
            </p>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-2xl px-4 pt-6">
        <p className="font-mono text-sm font-semibold text-ink">
          {personalInfo.headline}
        </p>
        <p className="mt-1 font-mono text-sm text-ink/70">
          {personalInfo.role} · {personalInfo.quickFacts.location}
        </p>
        <div className="mt-4">
          <RecruiterActions />
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 lg:min-h-[640px]">
        <div className="relative z-10 mx-auto max-w-2xl">
          <div
            id="puzzle-board"
            className="relative rotate-1 border-4 border-ink p-3 shadow-[8px_8px_0_#1c1917] sm:p-4"
            style={{ backgroundColor: "#ddd0b4" }}
          >
            <p className="mb-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-ink/60">
              — evidence board —
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {PIECES.map((piece) => {
                const isPlaced = placed.has(piece.id)
                return (
                  <button
                    key={piece.id}
                    id={`slot-${piece.id}`}
                    type="button"
                    onClick={() => handleSlotTap(piece.id)}
                    aria-label={
                      isPlaced
                        ? `Open ${piece.label} file`
                        : `Empty slot: ${piece.hint}`
                    }
                    className={`relative aspect-square border-2 border-dashed bg-white/30 text-left transition-colors ${
                      selected && !isPlaced
                        ? selected === piece.id
                          ? "border-stamp bg-stamp/10 ring-2 ring-stamp ring-offset-1"
                          : "border-ink/50"
                        : isPlaced
                          ? "cursor-pointer border-ink/40 hover:border-stamp"
                          : "border-ink/40"
                    }`}
                  >
                    {isPlaced ? (
                      <PlacedPiece piece={piece} />
                    ) : (
                      <div className="flex h-full items-center justify-center p-2">
                        <span className="text-center font-mono text-xs uppercase text-ink/55">
                          {piece.hint}
                        </span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
            {complete && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-center font-mono text-xs font-bold uppercase text-stamp"
              >
                ★ dossier complete — every file is open ★
              </motion.p>
            )}
          </div>

          {started && !isWide && remaining.length > 0 && (
            <div className="mt-8">
              <p className="mb-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-ink/60">
                {isTouch
                  ? "tap a tab, then tap its slot"
                  : "drag a tab onto its slot"}
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                {remaining.map((piece) => (
                  <PuzzlePiece
                    key={piece.id}
                    piece={piece}
                    selected={selected === piece.id}
                    {...pieceProps}
                  />
                ))}
              </div>
            </div>
          )}

          {started && (
            <div className="mt-10 hidden flex-wrap justify-center gap-3 sm:flex">
              {DECOYS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className="-rotate-2 border border-ink/30 bg-white/80 px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink/60 transition-colors hover:border-stamp hover:text-stamp"
                  onClick={() => handleDecoyClick(d.msg)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {started && isWide && (
          <div className="pointer-events-none absolute inset-0 z-50">
            {remaining.map((piece) => (
              <PuzzlePiece
                key={piece.id}
                piece={piece}
                selected={selected === piece.id}
                {...pieceProps}
              />
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 10, x: "-50%" }}
            role="status"
            className="fixed bottom-20 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 border-2 border-ink bg-highlighter py-3 pl-4 pr-2 font-mono text-xs shadow-[4px_4px_0_#1c1917]"
          >
            <p className="flex-1 leading-relaxed">{msg}</p>
            <button
              type="button"
              onClick={dismiss}
              className="shrink-0 border border-ink/40 p-1 text-ink/60 transition-colors hover:bg-ink hover:text-highlighter"
              aria-label="Dismiss message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <DossierPanel panel={activePanel} onClose={() => setActivePanel(null)} />
      <FakeTerminal onCommand={handleCommand} />

      <footer
        className="relative z-10 mt-16 px-4 pb-8 text-center font-mono text-xs uppercase tracking-widest text-ink/55"
        onClick={handleFooterClick}
      >
        © {new Date().getFullYear()} {personalInfo.name} · yes, this is a real
        portfolio
      </footer>
    </div>
  )
}
