import type { Viewport } from "next"
import { Gabarito } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import "./home.css"
import { Campus } from "@/components/campus"
import { CopyEmail } from "@/components/copy-email"
import { ThemeToggle } from "@/components/theme-toggle"
import { ViewTransition } from "@/components/view-transition"
import { experiences, personalInfo, projects, skills } from "@/lib/data"

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-town", display: "swap" })

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#8fcfe6" },
    { media: "(prefers-color-scheme: dark)", color: "#221b57" },
  ],
}

export default function Home() {
  const [first, ...rest] = personalInfo.name.split(" ")
  return (
    <div className={`home ${gabarito.variable}`}>
      <header className="home-bar">
        <nav aria-label="Primary">
          <ul>
            <li>
              <a href="#experience">Experience</a>
            </li>
            <li>
              <a href="#work">Work</a>
            </li>
            <li>
              <a href={personalInfo.resume}>Resume</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>
        <ThemeToggle />
      </header>

      <main id="main">
        <section className="scene" aria-label="Introduction">
          <div className="hello">
            <h1>
              {first} <br />
              {rest.join(" ")}
            </h1>
            <p>{personalInfo.bio}</p>
            <p>Looking for new-grad software engineering roles starting 2027.</p>
            <div className="actions">
              <a className="button" href={`mailto:${personalInfo.email}`}>
                Email me
              </a>
              <a href={personalInfo.resume}>Resume</a>
            </div>
          </div>
          <Campus />
        </section>

        <section className="band jobs" id="experience" aria-labelledby="experience-title">
          <div className="inner">
            <h2 id="experience-title">Where I’ve worked</h2>
            {experiences.map((e) => (
              <article key={e.id}>
                <div>
                  <h3>{e.company}</h3>
                  <p>{e.title}</p>
                  <p>{e.period}</p>
                </div>
                <div className="did">
                  {e.description.map((d) => (
                    <p key={d}>{d}</p>
                  ))}
                  {e.skills && <p className="with">{e.skills.join(", ")}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="band work" id="work" aria-labelledby="work-title">
          <div className="inner">
            <h2 id="work-title">What I’ve built</h2>
            <ul className="plots">
              {projects.map((p) => {
                const shot = p.shots?.items[0]
                return (
                  <li key={p.slug}>
                    <Link className={`on-${p.slug}`} href={`/projects/${p.slug}`}>
                      <span className="about">
                        <ViewTransition name={`title-${p.slug}`} share="title-morph" default="none">
                          <span className="name">{p.title}</span>
                        </ViewTransition>
                        <span>{p.shortDescription}</span>
                      </span>
                      {shot && (
                        <span className="peek">
                          <Image
                            className={p.shots?.kind}
                            src={shot.src}
                            alt=""
                            width={shot.width}
                            height={shot.height}
                            sizes={
                              p.shots?.kind === "phone"
                                ? "260px"
                                : "(max-width: 760px) 90vw, 600px"
                            }
                          />
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <h3 className="stack-title">What I use</h3>
            <dl className="stack">
              {skills.map((s) => (
                <div key={s.name}>
                  <dt>{s.name}</dt>
                  <dd>{s.skills.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="band contact" id="contact">
        <div className="inner">
          <h2>Say hello</h2>
          <p className="address">
            <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
            <CopyEmail email={personalInfo.email} />
          </p>
          <div className="actions">
            <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href={personalInfo.resume}>Resume</a>
          </div>
          <p className="small">© 2026 {personalInfo.name}</p>
        </div>
      </footer>
    </div>
  )
}
