export const GAGS_STORAGE_KEY = "mammadli-box-gags"

export type GagSecret =
  | "konami"
  | "decoy-spam"
  | "footer"
  | "hire-complete"

export interface GagState {
  decoyClicks: number
  secrets: GagSecret[]
}

const defaultGagState = (): GagState => ({
  decoyClicks: 0,
  secrets: [],
})

export function loadGagState(): GagState {
  if (typeof window === "undefined") return defaultGagState()
  try {
    const raw = localStorage.getItem(GAGS_STORAGE_KEY)
    if (!raw) return defaultGagState()
    const parsed = JSON.parse(raw) as Partial<GagState>
    return {
      decoyClicks:
        typeof parsed.decoyClicks === "number" ? parsed.decoyClicks : 0,
      secrets: Array.isArray(parsed.secrets) ? parsed.secrets : [],
    }
  } catch {
    return defaultGagState()
  }
}

export function saveGagState(state: GagState) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(GAGS_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

export function clearGagState() {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(GAGS_STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function clearanceLabel(pct: number): string {
  if (pct >= 100) return "CLEARED"
  if (pct >= 50) return "PARTIAL FILE"
  if (pct > 0) return "UNDER REVIEW"
  return "UNVERIFIED"
}

export const SECRET_TERMINAL: Record<string, string> = {
  "rm -rf /": "> nice try. this is a portfolio, not production.",
  debug: "> no bugs found. the decoy buttons are working as intended.",
  "42": "> correct. now try 'projects'.",
  "cat resume.pdf": "> binary file. type 'resume' to download it instead.",
  sudo: "> sudo: you are not in the sudoers file. this incident will be reported (to no one).",
}

export const KONAMI_TOAST = "Konami code accepted. Golden pushpin unlocked."

export const DECOY_SPAM_TOAST =
  "Five decoys in. You test every button — that's a QA mindset."

export const FOOTER_TOAST =
  "Yes, this counts as a portfolio. The quick view is up top if you need it."

export const HIRE_COMPLETE_TOAST =
  "Full dossier and the hire command. Thorough — you'd fit right in."
