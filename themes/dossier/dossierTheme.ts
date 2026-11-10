import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral"

const manilla = "#e8dcc4"
const manillaDark = "#ddd0b4"
const paper = "#f4ecd9"
const ink = "#1c1917"
const stamp = "#c41e3a"

export const dossierTheme = defineTheme({
  name: "dossier",
  extends: neutralTheme,
  radius: { base: 0, multiplier: 0 },
  typography: {
    body: { family: "var(--font-ibm-plex-mono)", fallbacks: "ui-monospace, monospace" },
    heading: { family: "var(--font-bungee)", fallbacks: "system-ui, sans-serif" },
    code: { family: "var(--font-ibm-plex-mono)", fallbacks: "ui-monospace, monospace" },
  },
  tokens: {
    "--color-background-body": manilla,
    "--color-background-surface": paper,
    "--color-background-card": paper,
    "--color-background-popover": paper,
    "--color-background-muted": manillaDark,

    "--color-text-primary": ink,
    "--color-text-secondary": "#57534e",
    "--color-text-accent": stamp,

    "--color-accent": stamp,
    "--color-accent-muted": "#f3d6da",
    "--color-on-accent": "#ffffff",

    "--color-border": ink,
    "--color-border-emphasized": ink,

    "--color-shadow": ink,
    "--shadow-low": `3px 3px 0 ${ink}`,
    "--shadow-med": `5px 5px 0 ${ink}`,
    "--shadow-high": `8px 8px 0 ${ink}`,
  },
})
