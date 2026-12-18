import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffcf3f" }}>
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path
            d="M6.5 25V7h6.2l6.3 10.2V7h6.5v18h-6.2L13 14.8V25z"
            fill="#10223a"
          />
        </svg>
      </div>
    ),
    size
  )
}
