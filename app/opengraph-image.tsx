import { ImageResponse } from "next/og"
import { personalInfo } from "@/lib/data"

export const alt = `${personalInfo.name} — ${personalInfo.headline}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#e8dcc4",
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 1000,
            padding: "56px 64px",
            border: "8px solid #1c1917",
            backgroundColor: "#f4ecd9",
            boxShadow: "18px 18px 0 #c41e3a",
            transform: "rotate(-1deg)",
          }}
        >
          <div
            style={{
              fontSize: 26,
              letterSpacing: 8,
              color: "#c41e3a",
              textTransform: "uppercase",
            }}
          >
            Case file · The Mammadli Box
          </div>
          <div
            style={{
              marginTop: 20,
              fontSize: 92,
              fontWeight: 800,
              lineHeight: 1,
              color: "#1c1917",
              textTransform: "uppercase",
            }}
          >
            {personalInfo.name}
          </div>
          <div style={{ marginTop: 28, fontSize: 32, color: "#1c1917" }}>
            {personalInfo.headline}
          </div>
          <div style={{ marginTop: 14, fontSize: 26, color: "#57534e" }}>
            Native iOS · full-stack web · AI developer tooling
          </div>
        </div>
      </div>
    ),
    size
  )
}
