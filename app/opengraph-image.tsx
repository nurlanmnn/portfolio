import { ImageResponse } from "next/og"
import { personalInfo } from "@/lib/data"

export const alt = `${personalInfo.name}: ${personalInfo.headline}`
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
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#fafafa",
          color: "#121212",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, color: "#666666" }}>
          Orlando, Florida
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 168, lineHeight: 0.9, letterSpacing: -6, fontWeight: 300 }}>
            Nurlan
          </div>
          <div style={{ fontSize: 168, lineHeight: 0.9, letterSpacing: -6, fontWeight: 800 }}>
            Mammadli
          </div>
          <div style={{ marginTop: 36, fontSize: 30, color: "#666666" }}>
            {personalInfo.headline}
          </div>
        </div>
      </div>
    ),
    size
  )
}
