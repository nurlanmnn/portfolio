import { experiences, projects } from "@/lib/data"
import type { ExperienceItem, Project } from "@/lib/data"

export type Place = {
  /** Sign above the building. */
  label: string
  /** Centre of the plot, and how high the sign floats. */
  x: number
  z: number
  height: number
} & (
  | { kind: "project"; project: Project }
  | { kind: "job"; job: ExperienceItem }
)

type Plot = { x: number; z: number; height: number }

const projectPlots: Record<string, Plot> = {
  "pickup-ucf": { x: 0, z: 0, height: 3.2 },
  roomate: { x: -8, z: 0, height: 7.6 },
  "schema-sentinel": { x: 0, z: -8, height: 10.4 },
  "lenny-roasts": { x: -8, z: 8, height: 4.6 },
  flashplanner: { x: 8, z: 0, height: 5.2 },
}

/** Keyed by experience id. */
const jobPlots: Record<string, Plot & { label: string }> = {
  "1": { x: -8, z: -8, height: 10.2, label: "Brown & Brown" },
  "2": { x: 0, z: 8, height: 3.9, label: "Handshake AI" },
  "3": { x: 8, z: -8, height: 5.8, label: "UCF math lab" },
}

/** Every building in the town. The shapes themselves are in lib/town.ts. */
export const places: Place[] = [
  ...projects.flatMap((project): Place[] => {
    const plot = projectPlots[project.slug]
    return plot ? [{ ...plot, label: project.title, kind: "project", project }] : []
  }),
  ...experiences.flatMap((job): Place[] => {
    const plot = jobPlots[job.id]
    return plot ? [{ ...plot, kind: "job", job }] : []
  }),
]

/** "Knight Hacks 2026 · Team of three" + "Knight Hacks 2026" without the repeat. */
export function projectContext(p: Project) {
  return [...new Set([...(p.role?.split(" · ") ?? []), p.year])].join(", ")
}
