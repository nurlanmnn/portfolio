/** True when the visitor asked their system for less motion. */
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
