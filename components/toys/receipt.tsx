"use client"

import { useState } from "react"

const TOTAL = 12000
const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`

/** One shared bill, split to the cent and settled a share at a time. */
export function Receipt({ children }: { children?: React.ReactNode }) {
  const [paid, setPaid] = useState([false, false, false])
  const n = paid.length
  // A new split means new amounts, so nobody has settled theirs yet.
  const split = (people: number) => setPaid(Array(people).fill(false))
  // Whole cents, with the odd ones handed out, so the shares always add up.
  const shares = paid.map((_, i) => Math.floor(TOTAL / n) + (i < TOTAL % n ? 1 : 0))
  const owed = shares.reduce((sum, s, i) => sum + (paid[i] ? 0 : s), 0)

  return (
    <div className="toy">
      <div className="household">
        {children}
        <div className="receipt">
          <p className="receipt-total">
            <span>Shared groceries</span>
            <strong>{euros(TOTAL)}</strong>
          </p>
          <div className="shares">
            {shares.map((share, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={paid[i]}
                onClick={() => setPaid(paid.map((p, j) => (i === j ? !p : p)))}
              >
                <span>Roommate {i + 1}</span>
                <strong>{euros(share)}</strong>
                <span className="stamp">{paid[i] ? "Settled" : "Settle"}</span>
              </button>
            ))}
          </div>
          <p className="owed" role="status">
            {owed ? `${euros(owed)} still owed` : "All settled up"}
          </p>
        </div>
      </div>
      <div className="toy-bar stepper">
        <button
          type="button"
          className="button"
          aria-label="One roommate fewer"
          disabled={n === 2}
          onClick={() => split(n - 1)}
        >
          −
        </button>
        <p role="status">{n} roommates</p>
        <button
          type="button"
          className="button"
          aria-label="One roommate more"
          disabled={n === 6}
          onClick={() => split(n + 1)}
        >
          +
        </button>
      </div>
      <p className="toy-note">A sample bill. Change how many people share it, then settle each share.</p>
    </div>
  )
}
