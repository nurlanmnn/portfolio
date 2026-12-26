import { experiences, projects } from "@/lib/data"
import type { ExperienceItem, Project } from "@/lib/data"

export type Place = {
  /** Sign above the building. */
  label: string
  /** Centre of the plot, and how high the sign floats. */
  x: number
  z: number
  height: number
  /** Where the walking figure stops: on the road, in view of the camera. */
  door: [number, number]
} & (
  | { kind: "project"; project: Project }
  | { kind: "job"; job: ExperienceItem }
)

type Plot = Pick<Place, "x" | "z" | "height" | "door">

const projectPlots: Record<string, Plot> = {
  "pickup-ucf": { x: 0, z: 0, height: 3.2, door: [4.5, 0] },
  roomate: { x: -8, z: 0, height: 7.6, door: [-4.5, 0] },
  "schema-sentinel": { x: 0, z: -8, height: 10.4, door: [0, -4.5] },
  "lenny-roasts": { x: -8, z: 8, height: 4.6, door: [-4.5, 8] },
  plantbug: { x: 7, z: 9.7, height: 3.5, door: [4.5, 9.7] },
  flashplanner: { x: 8, z: 0, height: 5.2, door: [8, 4.5] },
}

/** Keyed by experience id. */
const jobPlots: Record<string, Plot & { label: string }> = {
  "1": { x: -8, z: -8, height: 10.2, door: [-4.5, -8], label: "Brown & Brown" },
  "2": { x: 0, z: 8, height: 5.3, door: [4.5, 8], label: "Handshake AI" },
  "3": { x: 8, z: -8, height: 6.1, door: [8, -4.5], label: "UCF math lab" },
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
