import type { Metadata, Viewport } from "next"
import { Anybody } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import "./case.css"
import { ArrowLeft, ArrowRight } from "@/components/icons"
import { ThemeToggle } from "@/components/theme-toggle"
import { CodeSites } from "@/components/toys/code-sites"
import { Court } from "@/components/toys/court"
import { Receipt } from "@/components/toys/receipt"
import { Route } from "@/components/toys/route"
import { Theatre } from "@/components/toys/theatre"
import { ViewTransition } from "@/components/view-transition"
import { personalInfo, projects } from "@/lib/data"
import type { Project, Shot } from "@/lib/data"
import { projectContext } from "@/lib/places"

/** One family for every title; each project sets its own width and weight. */
const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-poster",
  display: "swap",
})

/** Browser chrome, day and night. The pages' own colours are in case.css. */
const chrome: Record<string, [day: string, night: string]> = {
  "schema-sentinel": ["#1d6b57", "#0b3027"],
  "pickup-ucf": ["#b4472e", "#4c1b0f"],
  roomate: ["#1c3faa", "#0f2260"],
  "lenny-roasts": ["#c9ec9b", "#1d3a22"],
  flashplanner: ["#b9ccff", "#17265e"],
}

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateViewport({ params }: ProjectPageProps): Promise<Viewport> {
  const { slug } = await params
  const [day, night] = chrome[slug] ?? ["#8fcfe6", "#221b57"]
  return {
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: day },
      { media: "(prefers-color-scheme: dark)", color: night },
    ],
  }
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
      images: [
        {
          url: `/projects/${project.slug}/share.png`,
          width: 1200,
          height: 630,
          alt: `${project.title}, a project by ${personalInfo.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.shortDescription,
    },
  }
}

/** Words on their own lines, so narrow screens can stack a two-word title. */
function Title({ project, as: Tag }: { project: Project; as: "h1" | "span" }) {
  return (
    <ViewTransition name={`title-${project.slug}`} share="title-morph" default="none">
      <Tag className={`title title-${project.slug}`}>
        {project.title.split(" ").map((word, i) => (
          <span key={word}>
            {i > 0 && " "}
            {word}
          </span>
        ))}
      </Tag>
    </ViewTransition>
  )
}

function Phone({ shot }: { shot?: Shot }) {
  if (!shot) return null
  return (
    <Image
      className="phone"
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes="230px"
      priority
    />
  )
}

function Toy({ project }: { project: Project }) {
  const phone = <Phone shot={project.shots?.items[0]} />
  switch (project.slug) {
    case "schema-sentinel":
      return <CodeSites />
    case "pickup-ucf":
      return <Court>{phone}</Court>
    case "roomate":
      return <Receipt>{phone}</Receipt>
    case "lenny-roasts":
      return <Theatre />
    case "flashplanner":
      return <Route />
    default:
      return null
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const index = projects.findIndex((p) => p.slug === slug)
  if (index === -1) notFound()
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  const links = [
    project.demo && {
      href: project.demo,
      label: project.demo.includes("apps.apple.com") ? "Get it on the App Store" : "Live demo",
    },
    project.devpost && { href: project.devpost, label: "Devpost" },
    project.github && { href: project.github, label: "Source on GitHub" },
  ].filter((l) => !!l)
  const kind = project.shots?.kind
  // The first phone screen is already up top, beside the toy.
  const shots = project.shots?.items.slice(kind === "phone" ? 1 : 0) ?? []

  return (
    <div className={`case ${anybody.variable}`} data-project={project.slug}>
      <div className="poster">
        <header className="case-bar">
          <Link href="/#work">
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
          <Title project={project} as="h1" />
          <div className="pitch">
            <div className="about">
              <p className="lede">{project.description}</p>
              <p className="context">{projectContext(project)}</p>
              <p className="context">{project.tech.join(", ")}</p>
              <p className="links">
                {links.map((l, i) => (
                  <a
                    key={l.href}
                    className={i === 0 ? "button" : undefined}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {l.label}
                  </a>
                ))}
              </p>
            </div>
            <Toy project={project} />
          </div>

          <div className="story">
            {project.problem && (
              <section className="problem">
                <h2>The problem</h2>
                <p>{project.problem}</p>
              </section>
            )}
            {shots.length > 0 && (
              <section
                className={`shots shots-${kind}`}
                aria-label="Screenshots"
                // Phone screens scroll sideways on small displays; let the keyboard in.
                tabIndex={kind === "phone" ? 0 : undefined}
              >
                {shots.map((s, i) => (
                  <figure key={s.src} className={s.full ? "full" : undefined}>
                    <Image
                      src={s.src}
                      alt={s.alt}
                      width={s.width}
                      height={s.height}
                      sizes={
                        kind === "phone"
                          ? "(max-width: 760px) 62vw, 300px"
                          : i === 0 || s.full
                            ? "(max-width: 1280px) 92vw, 1200px"
                            : "(max-width: 760px) 92vw, 590px"
                      }
                    />
                    <figcaption>{s.caption}</figcaption>
                  </figure>
                ))}
              </section>
            )}
            {project.contributions && (
              <section>
                <h2>What I built</h2>
                <p>{project.contributions}</p>
              </section>
            )}
            {project.challenges && (
              <section>
                <h2>The hard part</h2>
                <p>{project.challenges}</p>
              </section>
            )}
            <section>
              <h2>Highlights</h2>
              <ul>
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>

      <nav aria-label="Next project">
        <Link className={`next on-${next.slug}`} href={`/projects/${next.slug}`}>
          <span className="next-label">
            Next project <ArrowRight />
          </span>
          <Title project={next} as="span" />
        </Link>
      </nav>
    </div>
  )
}
