import { ImageResponse } from "next/og"
import { personalInfo, projects } from "@/lib/data"

export const alt = `A project by ${personalInfo.name}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = projects.find((p) => p.slug === slug)
  if (!project) return new Response("Not found", { status: 404 })

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#fafafa",
          color: "#121212",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30 }}>{personalInfo.name}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {project.title.split(" ").map((word) => (
            <div key={word} style={{ fontSize: 150, lineHeight: 0.95, letterSpacing: -5 }}>
              {word}
            </div>
          ))}
          <div style={{ display: "flex", marginTop: 36, fontSize: 27, color: "#666666" }}>
            {project.shortDescription}
          </div>
        </div>
      </div>
    ),
    size
  )
}
