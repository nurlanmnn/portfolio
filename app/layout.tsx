import type { Metadata, Viewport } from "next"
import { Roboto_Flex } from "next/font/google"
import "./globals.css"
import { personalInfo } from "@/lib/data"
import { siteUrl } from "@/lib/site"

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["wdth", "slnt", "opsz", "GRAD"],
  variable: "--font-flex",
  display: "swap",
})

const description = `${personalInfo.headline}. ${personalInfo.bio}`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: personalInfo.name,
  description,
  authors: [{ name: personalInfo.name }],
  creator: personalInfo.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: personalInfo.name,
    description: personalInfo.headline,
    siteName: personalInfo.name,
  },
  twitter: {
    card: "summary_large_image",
    title: personalInfo.name,
    description: personalInfo.headline,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0f" },
  ],
}

// Runs before first paint so a saved theme never flashes the other one.
const restoreTheme = `try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={robotoFlex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
