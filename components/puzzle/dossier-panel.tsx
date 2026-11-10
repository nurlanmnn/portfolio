"use client"

import { useState } from "react"
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer"
import { Layout, LayoutContent } from "@astryxdesign/core/Layout"
import { Github, Mail, Linkedin, Download } from "lucide-react"
import Link from "next/link"
import {
  personalInfo,
  projects,
  experiences,
  skills,
} from "@/lib/data"
import { savePuzzleScroll } from "@/lib/puzzle-progress"

export type PanelId =
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "contact"
  | "resume"

const panelMeta: Record<
  PanelId,
  { title: string; subtitle: string; stamp: string }
> = {
  about: {
    title: "Subject file",
    subtitle: "About me",
    stamp: "VERIFIED",
  },
  skills: {
    title: "Armory manifest",
    subtitle: "Skills & tools",
    stamp: "IN USE",
  },
  experience: {
    title: "Employment record",
    subtitle: "Experience",
    stamp: "ON RECORD",
  },
  projects: {
    title: "Evidence locker",
    subtitle: "Shipped projects",
    stamp: "EXHIBITS",
  },
  contact: {
    title: "Contact protocol",
    subtitle: "Get in touch",
    stamp: "OPEN CHANNEL",
  },
  resume: {
    title: "Paper trail",
    subtitle: "Resume",
    stamp: "PDF",
  },
}

interface DossierPanelProps {
  panel: PanelId | null
  onClose: () => void
}

export function DossierPanel({ panel, onClose }: DossierPanelProps) {
  // Drawer keeps its children mounted while it slides out, so keep showing
  // the last panel instead of blanking it mid-animation.
  const [shown, setShown] = useState<PanelId>("about")
  if (panel && panel !== shown) setShown(panel)
  const meta = panelMeta[shown]

  return (
    <Drawer
      isOpen={panel !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      label={meta.subtitle}
      width={560}
      experimental={{ isFullWidthOnMobile: true }}
    >
      <Layout
        header={
          <DrawerHeader
            title={
              <span className="font-display text-2xl uppercase leading-none sm:text-3xl">
                {meta.subtitle}
              </span>
            }
            subtitle={
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-ink/60">
                {meta.title}
              </span>
            }
            endContent={
              <span className="hidden rotate-6 border-4 border-stamp px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-widest text-stamp sm:inline-block">
                {meta.stamp}
              </span>
            }
            onOpenChange={(open) => {
              if (!open) onClose()
            }}
            hasDivider
          />
        }
        content={
          <LayoutContent>
            {shown === "about" && <AboutContent />}
            {shown === "skills" && <SkillsContent />}
            {shown === "experience" && <ExperienceContent />}
            {shown === "projects" && <ProjectsContent />}
            {shown === "contact" && <ContactContent />}
            {shown === "resume" && <ResumeContent />}
          </LayoutContent>
        }
      />
    </Drawer>
  )
}

function AboutContent() {
  return (
    <div className="space-y-5 font-mono text-sm leading-relaxed text-ink/85">
      <p className="border-l-4 border-stamp pl-4 text-base">
        {personalInfo.bio}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ["Education", personalInfo.quickFacts.education],
          ["Location", personalInfo.quickFacts.location],
          ["Looking for", personalInfo.quickFacts.lookingFor],
          ["Currently learning", personalInfo.quickFacts.learning],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rotate-[0.5deg] border-2 border-ink bg-white/60 p-3 shadow-[3px_3px_0_#1c1917]"
          >
            <p className="text-xs uppercase tracking-widest text-ink/60">
              {label}
            </p>
            <p className="mt-1 font-bold">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function SkillsContent() {
  return (
    <div className="space-y-4">
      {skills.map((cat) => (
        <div
          key={cat.name}
          className="-rotate-1 border-2 border-ink bg-white/50 p-4 shadow-[4px_4px_0_#1c1917]"
        >
          <h3 className="font-display text-lg uppercase text-stamp">
            {cat.name}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {cat.skills.map((skill) => (
              <span
                key={skill}
                className="border border-ink/30 bg-highlighter/40 px-2 py-0.5 font-mono text-xs"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ExperienceContent() {
  return (
    <div className="space-y-5">
      {experiences.map((exp, i) => (
        <article
          key={exp.id}
          className="relative border-2 border-ink bg-white/55 p-4 shadow-[5px_5px_0_#1c1917]"
          style={{ transform: `rotate(${i % 2 === 0 ? -0.8 : 0.6}deg)` }}
        >
          <span className="absolute -right-2 -top-2 bg-stamp px-2 py-0.5 font-mono text-xs font-bold text-white">
            #{i + 1}
          </span>
          <p className="font-mono text-xs uppercase tracking-widest text-stamp">
            {exp.period}
          </p>
          <h3 className="font-display text-xl uppercase">{exp.title}</h3>
          <p className="font-mono text-xs text-ink/70">
            {exp.company} · {exp.location}
          </p>
          <ul className="mt-3 space-y-2 font-mono text-sm leading-relaxed text-ink/85">
            {exp.description.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="text-stamp">▸</span>
                {line}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

function ProjectsContent() {
  return (
    <div className="space-y-4">
      {projects.map((project, i) => (
        <article
          key={project.id}
          className="group border-2 border-ink bg-white/60 p-4 shadow-[4px_4px_0_#1c1917] transition-transform hover:-translate-y-0.5"
          style={{ transform: `rotate(${i % 2 === 1 ? 0.8 : -0.5}deg)` }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-stamp">{project.year}</p>
              <h3 className="font-display text-xl uppercase">{project.title}</h3>
            </div>
            <Link
              href={`/projects/${project.slug}`}
              scroll={false}
              onClick={() => savePuzzleScroll("projects")}
              className="shrink-0 border-2 border-ink bg-highlighter px-2 py-1 font-mono text-xs font-bold uppercase hover:bg-stamp hover:text-white"
            >
              Case file →
            </Link>
          </div>
          <p className="mt-2 font-mono text-sm leading-relaxed text-ink/80">
            {project.shortDescription}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 5).map((t) => (
              <span
                key={t}
                className="bg-manilla-dark px-1.5 py-0.5 font-mono text-xs"
              >
                {t}
              </span>
            ))}
          </div>
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-stamp underline-offset-2 hover:underline"
            >
              <Github className="h-3 w-3" />
              View on GitHub
            </a>
          )}
        </article>
      ))}
    </div>
  )
}

function ContactContent() {
  return (
    <div className="space-y-4 font-mono text-sm">
      <p className="text-ink/80">
        Open to software engineering internships and new-grad roles. Email is
        the fastest way to reach me.
      </p>
      <a
        href={`mailto:${personalInfo.email}`}
        className="flex items-center gap-3 border-2 border-ink bg-highlighter p-4 shadow-[4px_4px_0_#1c1917] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#1c1917]"
      >
        <Mail className="h-5 w-5" />
        <span className="break-all font-bold">{personalInfo.email}</span>
      </a>
      {[
        { href: personalInfo.linkedin, icon: Linkedin, label: "LinkedIn" },
        { href: personalInfo.github, icon: Github, label: "GitHub" },
      ].map(({ href, icon: Icon, label }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 border-2 border-ink bg-white/70 p-3 hover:bg-manilla-dark"
        >
          <Icon className="h-4 w-4" />
          {label}
        </a>
      ))}
    </div>
  )
}

function ResumeContent() {
  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center font-mono">
      <div className="rotate-[-3deg] border-4 border-ink bg-white p-8 shadow-[8px_8px_0_#c41e3a]">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
          Official document
        </p>
        <p className="mt-2 font-display text-3xl uppercase">Resume.pdf</p>
        <p className="mt-2 text-xs text-ink/60">{personalInfo.name}</p>
      </div>
      <a
        href={personalInfo.resume}
        download
        className="inline-flex items-center gap-2 border-2 border-ink bg-stamp px-6 py-3 font-bold uppercase text-white shadow-[4px_4px_0_#1c1917] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#1c1917]"
      >
        <Download className="h-4 w-4" />
        Download resume
      </a>
    </div>
  )
}
