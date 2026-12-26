---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["components/campus.tsx", "lib/town.ts", "lib/places.ts", "app/home.css"]
---

# Home (/)

Mode: Experience. Audience: recruiters and engineers screening new-grad SWE candidates, often on a phone. Job: enjoy a few seconds, understand the work, open a project, the resume, or email. Constraint: nothing gated; no jokes.

Chosen by the user from four built mockups, replacing the quiet index with the living name.

## Direction contract

THESIS: The work is a place. A small 3D campus where every job and project is a building that shows what it does: a pickup game, a cutaway flat, a watchtower, a stage, a station, a vegetable bed with a bug in it.

OWN-WORLD: Flat sky colour edge to edge, toy-like primitives, no downloaded models. Day and night follow the site's theme toggle; at night windows light up and the watchtower's light sweeps the town and follows the pointer. One text family, Gabarito; project titles keep their poster lettering. Each project keeps one colour pair in the town, its panel and its card.

STORY: The visitor sees the name and the town together, opens a building or two, then finds everything listed in full below: experience first, then projects, stack, contact.

WORK: Six posters, not uniform cards. Each uses its project page's lettering (components/title.css) and plays one short story drawn from what the project does, once on scroll and again on hover or keyboard focus (components/plots.tsx, plots.css). The last frame is the resting state, so reduced motion and no JavaScript lose nothing.

RULES: The intro text never waits for the 3D. A still picture stands in until the scene is ready and stays if WebGL is missing or Data Saver is on. Reduced motion starts paused. Turning the town never requires dragging.

PROJECT PAGES: /projects/[slug] carry the same colour pairs and text font; see app-projects-slug-page-tsx.md.
