import type { Metadata, Viewport } from "next"
import { Roboto_Flex } from "next/font/google"
import "./globals.css"
import { personalInfo } from "@/lib/data"

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["wdth", "slnt", "opsz", "GRAD"],
  variable: "--font-flex",
  display: "swap",
})

const description = `${personalInfo.headline}. ${personalInfo.bio}`

export const metadata: Metadata = {
  metadataBase: new URL("https://nurlanmammadli.vercel.app"),
  title: personalInfo.name,
  description,
  authors: [{ name: personalInfo.name }],
  creator: personalInfo.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nurlanmammadli.vercel.app",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={robotoFlex.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
