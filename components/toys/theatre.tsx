"use client"

import { useState } from "react"

const round = (n: number) => Math.round(n * 10) / 10

/** 107 seats, best at the front: 106 rivals and you. */
const seats = [12, 14, 16, 19, 22, 24].flatMap((count, row) =>
  Array.from({ length: count }, (_, col) => {
    const off = col - (count - 1) / 2
    return { x: round(280 + off * 22), y: round(64 + row * 34 - off * off * 0.12) }
  })
)

/** Made-up rival scores: most land near the middle, few at either end. */
const rivals = Array.from({ length: 106 }, (_, i) => {
  const p = (i + 0.5) / 106
  return Math.min(10, Math.max(0, round(5.8 + 0.95 * Math.log(p / (1 - p)))))
})

/** Slide your score and watch your seat move through the room. */
export function Theatre() {
  const [score, setScore] = useState(7)
  const rank = 1 + rivals.filter((r) => r > score).length
  const you = seats[rank - 1]

  return (
    <div className="toy">
      <svg
        className="theatre"
        viewBox="0 0 560 270"
        role="img"
        aria-label={`A theatre of 107 seats, best scores at the front. Yours is seat ${rank}.`}
      >
        <path className="stage-floor" d="M150 8H410L430 34Q280 50 130 34Z" />
        <path className="beam" d={`M272 8H288L${you.x + 17} ${you.y + 12}H${you.x - 17}Z`} />
        {seats.map((s, i) => (
          <g
            key={i}
            className={i === rank - 1 ? "you" : undefined}
            style={{ transform: `translate(${s.x}px, ${s.y}px)` }}
          >
            <circle cy="-6" r="4.6" />
            <path d="M-8 9Q-8 0 0 0T8 9Z" />
          </g>
        ))}
      </svg>
      <div className="score">
        <label htmlFor="score">Your pitch scores {score.toFixed(1)} out of 10</label>
        <input
          id="score"
          type="range"
          min="0"
          max="10"
          step="0.1"
          value={score}
          aria-valuetext={`${score.toFixed(1)} out of 10, place ${rank} of 107`}
          onChange={(e) => setScore(Number(e.target.value))}
        />
        <output htmlFor="score">
          {rank}
          <span> of 107</span>
        </output>
      </div>
      <p className="toy-note">
        An illustration with made-up rival scores. In the app, code computes the ranking, not the model.
      </p>
    </div>
  )
}
