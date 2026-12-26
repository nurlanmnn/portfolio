# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters, hiring managers, and engineers screening candidates for **new-grad software engineering roles** starting after May 2027. They arrive from a resume link, LinkedIn, or an application, often on a phone, and decide in under a minute whether Nurlan is worth an interview.

## Product Purpose

Nurlan Mammadli's personal portfolio (nurlanmammadli.vercel.app). It shows who he is, what he has shipped, and how to reach him. Success: a visitor enjoys the first few seconds enough to keep going, understands the real work quickly, and opens a project, the resume, or an email.

## Positioning

A CS student (UCF, May 2027) who ships real things across the stack: a native iOS app live on the App Store (PickUp UCF), AI developer tooling built in industry (PR-review VS Code extension, LLM benchmarking at Brown & Brown), an open-source test-quality tool on npm (Plantbug, 56 of 120 planted bugs missed by existing tests in an 18-PR pilot), an Army-sponsored senior design pipeline with measured results (Schema Sentinel, 137/137 impacted sites found), and hackathon builds (Lenny Roasts, FlashPlanner).

## Operating Context

- Content lives in `lib/data.ts` (personal info, projects, experience, skills) and is the single source of truth.
- Resume PDF at `public/Nurlan_Mammadli_Resume.pdf` must stay downloadable.
- Project case pages at `/projects/[slug]` (problem, contributions, challenges) must survive.
- Next.js 15 App Router, deployed on Vercel.

## Capabilities and Constraints

- The visitor must reach all content without completing any game, puzzle, or unlock. Playfulness is optional and takes seconds, never gates information.
- No jokes about internships, hiring, "hire me" gags, or fake-system pranks.
- Phone number is not shown publicly (remove it from the resume PDF before publishing); email, LinkedIn, GitHub are the contact channels.
- Must work well on mobile and meet WCAG 2.2 AA; motion respects `prefers-reduced-motion`.
- A light/dark toggle sits in the header; it follows the system until used. No profile photo required.

## Brand Commitments

Voice: direct, confident, specific; numbers over adjectives. Not jokey.

## Evidence on Hand

Real: projects, metrics, and experience in `lib/data.ts`; App Store link for PickUp UCF; GitHub repos. Screenshots of PickUp UCF (from its App Store listing), FlashPlanner, and Lenny Roasts (both from Devpost) are in `public/projects/`. No testimonials or press exist; do not fabricate them.

## Product Principles

1. Delight in seconds, content in one scroll: never make the visitor work for information.
2. Prove with specifics (shipped apps, measured results), not self-description.
3. Every playful element is also a working way to read the content, by touch, keyboard, and screen reader.
4. Mobile is a first-class layout, not a fallback.

## Accessibility & Inclusion

WCAG 2.2 AA. Full keyboard operation, visible focus, reduced-motion alternative for every animation, no information conveyed by motion or color alone.
