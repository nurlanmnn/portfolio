"use client"

import { useEffect, useRef, useState } from "react"

/** Copies the address, for visitors whose mailto: opens nothing useful. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    let result: "copied" | "failed" = "copied"
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      result = "failed"
    }
    setState(result)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState("idle"), 2000)
  }

  return (
    <>
      <button
        type="button"
        className="copy"
        data-state={state}
        onClick={copy}
        aria-label="Copy email address"
      >
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy"}
      </button>
      <span className="sr-only" role="status">
        {state === "copied"
          ? "Email address copied"
          : state === "failed"
            ? "Couldn’t copy the email address"
            : ""}
      </span>
    </>
  )
}
