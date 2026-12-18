/** Drawings shared by the project toys and the homepage cards. */

export const SITES = 137
export const SITES_W = 560
export const SITES_H = 300
const round = (n: number) => Math.round(n * 10) / 10

/** Loose in the code: an even scatter, the same on the server and the client. */
export const loose = Array.from({ length: SITES }, (_, i) => ({
  x: round(14 + ((i * 0.61803) % 1) * (SITES_W - 28)),
  y: round(14 + ((i + 0.5) / SITES) * (SITES_H - 28)),
}))

/** The same 137 dots, two abreast along the strokes of "137". */
export const counted = (() => {
  const arc = (cx: number, cy: number, r: number, from: number, to: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = from + ((to - from) * i) / 12
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    })
  const strokes = [
    [[42, 90], [76, 59]],
    [[92, 44], [92, 256]],
    arc(250, 98, 52, -2.7, 1.5),
    arc(250, 202, 54, -0.95, 2.7),
    [[378, 48], [500, 48], [424, 256]],
  ]
  const lengths = strokes.map((s) =>
    s.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0)
  )
  const pairs = Math.ceil(SITES / 2)
  const gap = lengths.reduce((a, b) => a + b) / (pairs - 1)
  const dots: { x: number; y: number }[] = []
  let along = 0
  for (const s of strokes)
    for (let i = 1; i < s.length; i++) {
      const [ax, ay] = s[i - 1]
      const d = Math.hypot(s[i][0] - ax, s[i][1] - ay)
      const ux = (s[i][0] - ax) / d
      const uy = (s[i][1] - ay) / d
      for (; along <= d + 0.001; along += gap)
        for (const side of [-6, 6])
          dots.push({ x: round(ax + ux * along - uy * side), y: round(ay + uy * along + ux * side) })
      along -= d
    }
  while (dots.length < SITES) dots.push(dots[dots.length - 1])
  return dots.slice(0, SITES)
})()

export const MAP_W = 560
export const MAP_H = 320
export type Stop = { x: number; y: number }

/** Seven stops in no sensible order. */
export const firstStops: Stop[] = [
  { x: 72, y: 70 },
  { x: 440, y: 232 },
  { x: 170, y: 250 },
  { x: 478, y: 62 },
  { x: 270, y: 112 },
  { x: 352, y: 276 },
  { x: 112, y: 160 },
]
export const listed = firstStops.map((_, i) => i)

export const length = (stops: Stop[], order: number[]) =>
  order
    .slice(1)
    .reduce((sum, id, i) => sum + Math.hypot(stops[id].x - stops[order[i]].x, stops[id].y - stops[order[i]].y), 0)

/** Seven stops, so trying every order (from the first stop) is quick and exact. */
export function shortest(stops: Stop[]) {
  let best = listed
  let least = length(stops, listed)
  const visit = (path: number[], left: number[], sofar: number) => {
    if (sofar >= least) return
    if (!left.length) {
      best = path
      least = sofar
      return
    }
    const from = stops[path[path.length - 1]]
    for (const id of left)
      visit(
        [...path, id],
        left.filter((l) => l !== id),
        sofar + Math.hypot(stops[id].x - from.x, stops[id].y - from.y)
      )
  }
  visit([0], listed.slice(1), 0)
  return best
}
export const park =
  "M30 190H150L170 300H30ZM390 110L520 90V180L410 200Z"
export const river =
  "M330 -30Q210 90 320 170T300 350"
export const streets =
  "M0 60L560 20M0 130L560 90M0 205L560 165M0 280L560 240M90 0L130 320M210 0L250 320M400 0L440 320M510 0L550 320"
