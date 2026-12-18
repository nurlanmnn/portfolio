import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "@/components/icons"
import { ThemeToggle } from "@/components/theme-toggle"
import { personalInfo } from "@/lib/data"

export const metadata: Metadata = {
  title: `Page not found · ${personalInfo.name}`,
}

export default function NotFound() {
  return (
    <div className="lost">
      <header>
        <Link href="/">
          <ArrowLeft />
          {personalInfo.name}
        </Link>
        <ThemeToggle />
      </header>
      <main id="main">
        <h1>
          Nothing on
          <br />
          this street
        </h1>
        <p>
          This address doesn’t exist. Go back to <Link href="/">the town</Link>, or see{" "}
          <Link href="/#work">all my projects</Link>.
        </p>
      </main>
    </div>
  )
}
