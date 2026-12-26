import type { CSSProperties } from "react"
import { Anybody } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import "./plots.css"
import { Beetle } from "@/components/beetle"
import { PlayList } from "@/components/play-list"
import { Title } from "@/components/title"
import { projects } from "@/lib/data"
import type { Project } from "@/lib/data"
import {
  MAP_H,
  MAP_W,
  SITES_H,
  SITES_W,
  counted,
  firstStops,
  listed,
  loose,
  park,
  river,
  shortest,
  streets,
} from "@/lib/figures"

/** The titles' lettering. Not preloaded here: it is far below the first screen. */
const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-poster",
  display: "swap",
  preload: false,
})

/** Custom properties, which React's style type does not know about. */
const vars = (v: Record<string, string | number>) => v as CSSProperties

/** The work section: one poster per project, each with a scene that plays. */
export function Plots() {
  return (
    <PlayList>
      {projects.map((p) => (
        <li key={p.slug} className={anybody.variable}>
          <Link className={`on-${p.slug}`} href={`/projects/${p.slug}`}>
            <span className="intro">
              <Title project={p} as="span" />
              <span className="line">{p.shortDescription}</span>
            </span>
            <span className={`act act-${p.slug}`} aria-hidden="true">
              <Scene project={p} />
            </span>
          </Link>
        </li>
      ))}
    </PlayList>
  )
}

function Scene({ project }: { project: Project }) {
  const shot = project.shots?.items[0]
  const app = shot && (
    <Image
      className="app"
      src={shot.src}
      alt=""
      width={shot.width}
      height={shot.height}
      sizes={project.shots?.kind === "phone" ? "240px" : "(max-width: 760px) 80vw, 560px"}
    />
  )
  switch (project.slug) {
    case "plantbug":
      return <Planted />
    case "schema-sentinel":
      return <Scan />
    case "pickup-ucf":
      return <Shot>{app}</Shot>
    case "roomate":
      return <Split>{app}</Split>
    case "lenny-roasts":
      return <Crowd>{app}</Crowd>
    case "flashplanner":
      return <Trip>{app}</Trip>
    default:
      return app
  }
}

/** The toy's code with all four bugs in it. The tests notice just one. */
const planted: { code: string; bug?: "missed" | "caught" }[] = [
  { code: 'if (code === "FREESHIP")' },
  { code: "  return total * 0.9;", bug: "missed" },
  { code: 'if (code !== "SAVE10")' },
  { code: "  return total;", bug: "missed" },
  { code: "if (total > 50)", bug: "missed" },
  { code: "  return total * 0.8;", bug: "caught" },
  { code: "return total;" },
]

function Planted() {
  const bugs = planted.filter((l) => l.bug)
  return (
    <svg viewBox="0 0 560 316">
      <path className="sheet" d="M0 316V14Q0 0 14 0H546Q560 0 560 14V316Z" />
      {planted.map((line, i) => {
        const n = bugs.indexOf(line)
        return (
          <g key={i} transform={`translate(0 ${16 + i * 42})`}>
            {line.bug === "missed" && (
              <rect className="hit" x="14" width="532" height="38" rx="6" style={vars({ "--i": n })} />
            )}
            <text x="28" y="26">
              {line.code}
            </text>
            {line.bug && (
              <g className="crawl" style={vars({ "--i": n })}>
                <g className={line.bug === "caught" ? "caught" : undefined}>
                  <Beetle x="484" y="-1" width="52" height="40" />
                </g>
              </g>
            )}
          </g>
        )
      })}
      <g transform="translate(392 40) rotate(-5)">
        <g className="passed">
          <rect x="-82" y="-20" width="164" height="40" rx="8" />
          <text y="8" textAnchor="middle">
            2 tests passed
          </text>
        </g>
      </g>
    </svg>
  )
}

/** 137 loose dots, found by a scan, gather into the number. */
function Scan() {
  return (
    <svg viewBox={`0 0 ${SITES_W} ${SITES_H}`}>
      {loose.map((d, i) => (
        <circle
          key={i}
          r="4.8"
          style={vars({
            transform: `translate(${counted[i].x}px, ${counted[i].y}px)`,
            "--from": `translate(${d.x}px, ${d.y}px)`,
            "--at": `${Math.round((d.x / SITES_W) * 1300)}ms`,
            "--then": `${1500 + (i % 23) * 12}ms`,
          })}
        />
      ))}
      <path className="scan" d={`M0 0V${SITES_H}`} />
    </svg>
  )
}

/** Nothing but net, right past the app. */
function Shot({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <span className="ball-x">
        <svg className="ball-y" viewBox="0 0 50 50">
          <circle cx="25" cy="25" r="23.5" />
          <path d="M25 1.5V48.5M1.5 25H48.5M9 8Q24 25 9 42M41 8Q26 25 41 42" />
        </svg>
      </span>
      <svg className="basket" viewBox="0 0 130 200">
        <path className="board" d="M86 0V98" />
        <path className="post" d="M92 50H130" />
        <path
          className="net"
          d="M10 86L24 136H66L80 86M27 86L34 136M45 86V136M63 86L56 136M16 106H74M20 122H70"
        />
        <path className="rim" d="M8 84H84" />
      </svg>
    </>
  )
}

/** One bill tears into three shares, and each gets settled. */
function Split({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <span className="bill">
        <span className="slip total">
          <span>Groceries</span>
          <strong>€120</strong>
        </span>
        {[1, 2, 3].map((n) => (
          <span className="slip" key={n} style={vars({ "--n": n })}>
            <span>Roommate {n}</span>
            <strong>€40</strong>
            <span className="stamp">Settled</span>
          </span>
        ))}
      </span>
    </>
  )
}

/** Heads in front of the app's stage; the light finds one of them. */
const rows = [13, 14, 13].map((count, row) =>
  Array.from({ length: count }, (_, i) => ({ x: 280 + (i - (count - 1) / 2) * 44, y: 34 + row * 34 }))
)

function Crowd({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <svg className="crowd" viewBox="0 0 560 330">
        <path className="light" d="M272 -20H288L336 262H224Z" />
        {rows.map((row, r) => (
          <g key={r} transform="translate(0 200)">
            {row.map((s, i) => (
              <g key={i} transform={`translate(${s.x} ${s.y})`}>
                <g className={r === 1 && i === 9 ? "fan you" : "fan"}>
                  <circle cy="-9" r="9.5" />
                  <path d="M-17 96V20Q-17 4 0 4T17 20V96Z" />
                </g>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </>
  )
}

const order = shortest(firstStops)
const path = (ids: number[]) =>
  ids.map((id, i) => `${i ? "L" : "M"}${firstStops[id].x} ${firstStops[id].y}`).join("")

/** The same seven stops, first as listed, then in the shortest order. */
function Trip({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span className="day">{children}</span>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice">
        <path className="park" d={park} />
        <path className="river" d={river} />
        <path className="streets" d={streets} />
        <path className="tangle" d={path(listed)} />
        <path className="best" pathLength="1" d={path(order)} />
        {order.map((id, i) => (
          <g key={id} transform={`translate(${firstStops[id].x} ${firstStops[id].y})`}>
            <circle className="pin" r="8" />
            <g className="number" style={vars({ "--i": i })}>
              <circle r="17" />
              <text y="6">{i + 1}</text>
            </g>
          </g>
        ))}
      </svg>
    </>
  )
}
