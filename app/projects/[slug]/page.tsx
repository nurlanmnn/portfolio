import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight } from "@/components/icons"
import { LivingName } from "@/components/living-name"
import { LivingTitle } from "@/components/living-title"
import { ThemeToggle } from "@/components/theme-toggle"
import { personalInfo, projects } from "@/lib/data"

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((p) => p.slug === slug)
  if (!project) return { title: "Project not found" }
  return {
    title: `${project.title} · ${personalInfo.name}`,
    description: project.description,
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: project.title,
      description: project.shortDescription,
      siteName: personalInfo.name,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.shortDescription,
    },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const index = projects.findIndex((p) => p.slug === slug)
  if (index === -1) notFound()
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  return (
    <div className="page">
      <header className="topbar">
        <Link className="back" href="/#index">
          <ArrowLeft />
          {personalInfo.name}
        </Link>
        <nav aria-label="Primary">
          <ul>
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
        <LivingName
          key={project.slug}
          className="case-title"
          lines={project.title.split(" ")}
          rest={250}
          intro={false}
          morph={`title-${project.slug}`}
        />
        <p className="case-lede">{project.description}</p>

        <dl className="facts">
          <div>
            <dt>When</dt>
            <dd>{project.year}</dd>
          </div>
          {project.role && (
            <div>
              <dt>Context</dt>
              <dd>{project.role}</dd>
            </div>
          )}
          <div>
            <dt>Stack</dt>
            <dd>{project.tech.join(", ")}</dd>
          </div>
          {(project.github || project.demo || project.devpost) && (
            <div>
              <dt>Links</dt>
              <dd>
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noopener noreferrer">
                    {project.demo.includes("apps.apple.com")
                      ? "App Store"
                      : "Live demo"}
                  </a>
                )}
                {project.devpost && (
                  <a href={project.devpost} target="_blank" rel="noopener noreferrer">
                    Devpost
                  </a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer">
                    Source on GitHub
                  </a>
                )}
              </dd>
            </div>
          )}
        </dl>

        {project.shots && (
          <section
            className={`shots shots-${project.shots.kind}`}
            aria-label="Screenshots"
          >
            {project.shots.items.map((s, i) => {
              const phone = project.shots?.kind === "phone"
              return (
                <figure key={s.src} className={s.full ? "shot-full" : undefined}>
                  <Image
                    src={s.src}
                    alt={s.alt}
                    width={s.width}
                    height={s.height}
                    sizes={
                      phone
                        ? "(max-width: 760px) 45vw, 250px"
                        : i === 0 || s.full
                          ? "(max-width: 1180px) 92vw, 1070px"
                          : "(max-width: 760px) 92vw, 525px"
                    }
                  />
                  <figcaption>{s.caption}</figcaption>
                </figure>
              )
            })}
          </section>
        )}

        {project.problem && (
          <section className="case-section">
            <h2>Problem</h2>
            <p>{project.problem}</p>
          </section>
        )}

        {project.contributions && (
          <section className="case-section">
            <h2>What I built</h2>
            <p>{project.contributions}</p>
          </section>
        )}

        <section className="case-section">
          <h2>Highlights</h2>
          <ul>
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>

        {project.challenges && (
          <section className="case-section">
            <h2>Hard part</h2>
            <p>{project.challenges}</p>
          </section>
        )}

        <nav className="next" aria-label="Next project">
          <h2 className="muted" style={{ fontSize: "var(--step--1)", fontWeight: 500 }}>
            Next project
          </h2>
          <div>
            <Link href={`/projects/${next.slug}`}>
              <LivingTitle text={next.title} rest={300} morph={`title-${next.slug}`} />
              <ArrowRight />
            </Link>
          </div>
        </nav>
      </main>

      <footer className="footer">
        <span>© 2026 {personalInfo.name}</span>
        <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </footer>
    </div>
  )
}
