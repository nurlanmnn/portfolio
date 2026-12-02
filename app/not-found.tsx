import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "@/components/icons"
import { LivingName } from "@/components/living-name"
import { ThemeToggle } from "@/components/theme-toggle"
import { personalInfo } from "@/lib/data"

export const metadata: Metadata = {
  title: `Page not found · ${personalInfo.name}`,
}

export default function NotFound() {
  return (
    <div className="page">
      <header className="topbar">
        <Link className="back" href="/">
          <ArrowLeft />
          {personalInfo.name}
        </Link>
        <ThemeToggle />
      </header>
      <main id="main">
        <LivingName
          className="case-title"
          lines={["Page", "not found"]}
          rest={250}
          intro={false}
        />
        <p className="case-lede">
          This address doesn’t match anything here. See{" "}
          <Link href="/#index">all projects and experience</Link>.
        </p>
      </main>
    </div>
  )
}
