// The design tokens, mirrored in TypeScript so the contrast rules can be tested.
// App.css is the source of truth for what the browser uses; this mirror exists
// only so REQ-112 can be a red/green check (jsdom cannot compute CSS).
// Drift is guarded by TST-063d, which parses App.css and asserts every colour
// VALUE here equals the value declared there (RVW-181).
export type TokenSet = {
  bg: string
  surface: string
  text: string
  muted: string
  accent: string
  accentContrast: string
  link: string
  border: string
  borderStrong: string
  errBg: string
  errText: string
  infoBg: string
  infoText: string
}

// The CSS custom-property name behind each mirror key.
export const tokenNames: Record<keyof TokenSet, string> = {
  bg: '--color-bg',
  surface: '--color-surface',
  text: '--color-text',
  muted: '--color-text-muted',
  accent: '--color-accent',
  accentContrast: '--color-accent-contrast',
  link: '--color-link',
  border: '--color-border',
  borderStrong: '--color-border-strong',
  errBg: '--color-err-bg',
  errText: '--color-err-text',
  infoBg: '--color-info-bg',
  infoText: '--color-info-text',
}

// "Calm & focused": sage on soft neutrals (DEC-019).
export const lightTokens: TokenSet = {
  bg: '#f7f8f6',
  surface: '#ffffff',
  text: '#1f2a24',
  muted: '#5b6b62',
  accent: '#3f6b4d',
  accentContrast: '#ffffff',
  link: '#3f6b4d',
  border: '#dde3de',
  borderStrong: '#7b8a80',
  errBg: '#fdecea',
  errText: '#8a1c14',
  infoBg: '#eaf2ec',
  infoText: '#2b5540',
}

// Dark theme: the same token names with dark values, so every component written
// against the tokens works unchanged (REQ-111 / DES-009). The surface is lifted
// above the background so cards keep a visible edge (RVW-182).
export const darkTokens: TokenSet = {
  bg: '#121614',
  surface: '#202824',
  text: '#e8ede9',
  muted: '#a7b3ab',
  accent: '#93c7a4',
  accentContrast: '#121614',
  link: '#93c7a4',
  border: '#46534b',
  borderStrong: '#6b7a72',
  errBg: '#3a1f1c',
  errText: '#ffb9ae',
  infoBg: '#1b2a22',
  infoText: '#a9d8b8',
}

function channel(value: number): number {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex)
  if (match === null) throw new Error(`not a hex colour: ${hex}`)
  const n = parseInt(match[1], 16)
  return (
    0.2126 * channel((n >> 16) & 0xff) +
    0.7152 * channel((n >> 8) & 0xff) +
    0.0722 * channel(n & 0xff)
  )
}

// WCAG 2.1 contrast ratio: 1 (identical) … 21 (black on white). Symmetric.
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
