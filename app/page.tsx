import Link from "next/link"
import { CopyEmail } from "@/components/copy-email"
import { LivingName } from "@/components/living-name"
import { LivingTitle } from "@/components/living-title"
import { ArrowUpRight, Plus } from "@/components/icons"
import { ProjectPreview } from "@/components/project-preview"
import { ThemeToggle } from "@/components/theme-toggle"
import { experiences, personalInfo, projects, skills } from "@/lib/data"

function shortYear(period: string) {
  const year = period.match(/\d{4}/)?.[0] ?? period
  return /present/i.test(period) ? `${year}–` : year
}

const timeline = [
  { year: "2027", org: "UCF", role: "B.S. Computer Science (expected May)" },
  { year: "2026", org: "Brown & Brown", role: "Software Engineering Intern" },
  { year: "2026", org: "Handshake AI", role: "AI Evaluator" },
]

const contact = [
  {
    label: "Email",
    value: personalInfo.email,
    href: `mailto:${personalInfo.email}`,
  },
  { label: "LinkedIn", value: "in/nurlan-mammadli", href: personalInfo.linkedin },
  { label: "GitHub", value: "nurlanmnn", href: personalInfo.github },
  { label: "Resume", value: "PDF, one page", href: personalInfo.resume },
]

export default function Home() {
  return (
    <div className="page">
      <header className="topbar">
        <nav aria-label="Primary">
          <ul>
            <li>
              <a href="#index">Work</a>
            </li>
            <li>
              <a href={personalInfo.resume}>Resume</a>
            </li>
            <li>
              <a href={`mailto:${personalInfo.email}`}>Email</a>
            </li>
          </ul>
        </nav>
        <ThemeToggle />
      </header>

      <main id="main">
        <section className="hero" aria-label="Introduction">
          <LivingName lines={["Nurlan", "Mammadli"]} />
          <p className="hint" aria-hidden="true">
            <span className="pointer">Move your cursor across my name, or click it.</span>
            <span className="touch">Drag a finger across my name, or tap it.</span>
          </p>

          <div className="intro">
            <div />
            <div className="intro-body">
              <p className="bio">{personalInfo.bio}</p>
              <ul className="timeline" aria-label="Timeline">
                {timeline.map((t) => (
                  <li key={t.org + t.role}>
                    <span className="year">{t.year}</span>
                    <span className="org">{t.org}</span>
                    <span className="role">{t.role}</span>
                  </li>
                ))}
              </ul>
              <p className="looking">
                Looking for new-grad software engineering roles starting 2027.{" "}
                <a href={`mailto:${personalInfo.email}`}>Email me</a>
              </p>
            </div>
          </div>
        </section>

        <section className="index" id="index" aria-labelledby="index-title">
          <div className="index-head">
            <h2 id="index-title">Index</h2>
            <span className="muted">Updated Dec 2026</span>
          </div>

          <div className="group">
            <h3>
              Experience<span className="count">[{experiences.length}]</span>
            </h3>
            <ul className="rows">
              {experiences.map((e) => (
                <li key={e.id}>
                  <details>
                    <summary className="row">
                      <LivingTitle className="title" text={e.company.split(",")[0]} />
                      <span className="desc">{e.title}</span>
                      <span className="meta">
                        {e.period.replace(/\s*–\s*/, "–")}
                        <Plus />
                      </span>
                    </summary>
                    <div className="detail">
                      <ul>
                        {e.description.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                      {e.skills && (
                        <p className="tags">
                          {e.location} · {e.skills.join(", ")}
                        </p>
                      )}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </div>

          <div className="group">
            <h3>
              Projects<span className="count">[{projects.length}]</span>
            </h3>
            <ul className="rows">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link
                    className="row"
                    href={`/projects/${p.slug}`}
                    data-preview={p.shots ? p.slug : undefined}
                  >
                    <LivingTitle
                      className="title"
                      text={p.title}
                      morph={`title-${p.slug}`}
                    />
                    <span className="desc">{p.shortDescription}</span>
                    <span className="meta">
                      {shortYear(p.year)}
                      <ArrowUpRight />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <ProjectPreview
            items={projects.flatMap((p) =>
              p.shots
                ? [
                    {
                      slug: p.slug,
                      kind: p.shots.kind,
                      src: p.shots.items[0].src,
                      width: p.shots.items[0].width,
                      height: p.shots.items[0].height,
                    },
                  ]
                : []
            )}
          />

          <div className="group">
            <h3>Stack</h3>
            <ul className="rows">
              {skills.map((s) => (
                <li key={s.name} className="stack-row">
                  <span className="title">{s.name}</span>
                  <span className="list">{s.skills.join(", ")}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="group">
            <h3>Contact</h3>
            <ul className="rows">
              {contact.map((c) => (
                <li key={c.label} className={c.label === "Email" ? "has-copy" : undefined}>
                  <a
                    className="row"
                    href={c.href}
                    {...(c.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <LivingTitle className="title" text={c.label} />
                    <span className="desc">{c.value}</span>
                    <span className="meta">
                      <ArrowUpRight />
                    </span>
                  </a>
                  {c.label === "Email" && <CopyEmail email={c.value} />}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© 2026 {personalInfo.name}</span>
        <span>Set in Roboto Flex. Built with Next.js.</span>
      </footer>
    </div>
  )
}
