---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/projects/[slug]/page.tsx"]
---

# Home (/) and project pages (/projects/[slug])

Mode: Experience. Audience: recruiters and engineers screening new-grad SWE candidates, often on a phone. Job: enjoy a few seconds, understand the work, open a project, the resume, or email. Constraint: nothing gated; no jokes.

Chosen by the user (pinned, overrides the roll): quiet, elegant index layout after a reference the user supplied, plus ONE signature piece: the living name.

## Direction contract

THESIS: One living object, everything else quiet. Type is the only material that moves: the name leads, and at the user's request row titles, project titles and the next-project link answer the cursor with the same font axes. At rest the page is a calm, scannable index, Experience before Projects. Refuses the category default of a dark hero with buttons over a grid of project cards.

OWN-WORLD: Neutral near-white ground (#fafafa) with ink #121212, one grey for secondary text, hairline rules, no cards, no shadows, no colour except a single ink-blue for focus and selection. One family, Roboto Flex: the name shows its whole axis range, everything else is small and regular. Dark variant follows the system until the visitor uses the header toggle.

STORY: The visitor plays with the name for a few seconds, reads one paragraph and three timeline rows, scans the index, and opens a project, the resume, or email.

FIRST VIEWPORT: Small top row (location left; Resume and Email right). "Nurlan / Mammadli" on two lines, as wide as the column, thin at rest; letters swell in weight, narrow, and lean toward the pointer or a dragging finger. A one-line hint beneath. Bio and the year/org/role rows start just inside the fold on desktop.

FORM: User-pinned direction from their reference; living-name signature chosen by the user from three options. seed: 20ac10a4dd80d778 (roll superseded by user pin).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
