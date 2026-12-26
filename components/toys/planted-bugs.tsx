"use client"

import { useState } from "react"
import { Beetle } from "@/components/beetle"

/** Shortened from the demo project in the Plantbug repo. */
const source = [
  { code: 'if (code === "FREESHIP")' },
  {
    code: "  return total;",
    bug: "  return total * 0.9;",
    story: "FREESHIP would quietly take 10% off as well.",
  },
  { code: 'if (code !== "SAVE10")' },
  {
    code: "  throw new UnknownCode();",
    bug: "  return total;",
    story: "a mistyped code would be accepted without an error.",
  },
  {
    code: "if (total >= 50)",
    bug: "if (total > 50)",
    story: "an order of exactly $50 would lose its discount.",
  },
  {
    code: "  return total * 0.9;",
    bug: "  return total * 0.8;",
    story: "every SAVE10 order would get twice the discount.",
  },
  { code: "return total;" },
]

/** The same code, running, with the bug on one line (or none, at -1). */
function discount(total: number, code: string, bug: number) {
  if (code === "FREESHIP") return bug === 1 ? total * 0.9 : total
  if (code !== "SAVE10") {
    if (bug === 3) return total
    return "error"
  }
  if (bug === 4 ? total > 50 : total >= 50) return total * (bug === 5 ? 0.8 : 0.9)
  return total
}

const tests = [
  { name: "$120 with SAVE10 is $108", total: 120, code: "SAVE10", want: 108 },
  { name: "$20 with SAVE10 stays $20", total: 20, code: "SAVE10", want: 20 },
]
const missing = [
  { name: "$50 with SAVE10 is $45", total: 50, code: "SAVE10", want: 45 },
  { name: "$80 with FREESHIP stays $80", total: 80, code: "FREESHIP", want: 80 },
  { name: "An unknown code is an error", total: 80, code: "SAVE99", want: "error" },
]

/** Plant a bug in a line and see whether the tests notice. */
export function PlantedBugs() {
  const [bug, setBug] = useState(-1)
  const [more, setMore] = useState(false)
  const results = [...tests, ...(more ? missing : [])].map((t) => ({
    ...t,
    passed: discount(t.total, t.code, bug) === t.want,
  }))
  const caught = results.some((r) => !r.passed)
  const story = source[bug]?.story

  return (
    <div className="toy">
      <div className="planted">
        <div className="source" role="group" aria-label="Discount code. Press a line to plant a bug in it.">
          {source.map((line, i) =>
            line.bug ? (
              <button key={i} type="button" aria-pressed={bug === i} onClick={() => setBug(bug === i ? -1 : i)}>
                <code>{bug === i ? line.bug : line.code}</code>
                <Beetle />
              </button>
            ) : (
              <div key={i}>
                <code>{line.code}</code>
              </div>
            )
          )}
        </div>
        <ul className="checks" aria-label="Tests">
          {results.map((r) => (
            <li key={r.name} className={r.passed ? undefined : "failed"}>
              {r.name} <strong>{r.passed ? "Passed" : "Failed"}</strong>
            </li>
          ))}
        </ul>
      </div>
      <p className="verdict" role="status">
        {!story ? (
          "All tests pass. Press a line with a bug to plant it."
        ) : (
          <>
            <strong>{caught ? "Caught." : "Missed: every test still passes."}</strong>{" "}
            {caught ? "Without that test," : "In production,"} {story}
          </>
        )}
      </p>
      <div className="toy-bar">
        <button type="button" className="button" onClick={() => setMore(!more)}>
          {more ? "Remove the new tests" : "Add the missing tests"}
        </button>
      </div>
      <p className="toy-note">
        A shortened version of the demo in the repo. The tests really run here; the full tool has an LLM write
        the bugs.
      </p>
    </div>
  )
}
