import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { contrastRatio, darkTokens, lightTokens, tokenNames } from '../src/theme'
import type { TokenSet } from '../src/theme'

const css = () => readFileSync(resolve(process.cwd(), 'src/App.css'), 'utf8')

// ---------------------------------------------------------------------------
// Static scans
// ---------------------------------------------------------------------------

// Colour literals in ANY form a component rule could use — hex, rgb/rgba,
// hsl/hsla, and a CSS named colour used as a whole value (RVW-189).
const COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(|:\s*(?:white|black|red|green|blue|grey|gray|silver)\s*(?:;|!)/i

// Strip comments across lines, so prose about colours is not a false positive.
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '')
}

function colourLiteralsOutsideTokens(source: string): string[] {
  const offenders: string[] = []
  let depth = 0
  let inTokens = false
  for (const line of stripComments(source).split('\n')) {
    if (/:root\s*\{/.test(line)) {
      inTokens = true
      depth = 1
      continue
    }
    if (inTokens) {
      depth += (line.match(/\{/g) ?? []).length
      depth -= (line.match(/\}/g) ?? []).length
      if (depth <= 0) inTokens = false
      continue
    }
    if (COLOUR.test(line)) offenders.push(line.trim())
  }
  return offenders
}

function block(source: string, pattern: RegExp): string {
  return pattern.exec(source)?.[1] ?? ''
}

const lightBlock = (source: string) => block(source, /:root\s*\{([\s\S]*?)\n\}/)
const darkBlock = (source: string) =>
  block(source, /@media \(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\n {2}\}/)

// `--name: value;` pairs from a block.
function declarations(text: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const m of text.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    map.set(m[1], m[2].trim())
  }
  return map
}

// Compare a mirror to the CSS block, by the token names the mirror declares.
function mismatches(mirror: TokenSet, text: string): string[] {
  const declared = declarations(text)
  const bad: string[] = []
  for (const key of Object.keys(mirror) as (keyof TokenSet)[]) {
    const name = tokenNames[key]
    if (declared.get(name) !== mirror[key]) bad.push(`${name}: css=${declared.get(name)} mirror=${mirror[key]}`)
  }
  return bad
}

// ---------------------------------------------------------------------------

describe('design tokens (REQ-108)', () => {
  // TST-061 — colours live in the token blocks only.
  it('TST-061: component rules use tokens, never raw colour literals', () => {
    expect(colourLiteralsOutsideTokens(css())).toEqual([])
  })

  // TST-061b — negative controls, one per form the scanner must catch (RVW-189).
  it.each([
    ['.app {\n  color: #ff0000;\n}', 'hex'],
    ['.app {\n  color: rgb(1, 2, 3);\n}', 'rgb'],
    ['.app {\n  color: hsl(120, 50%, 50%);\n}', 'hsl'],
    ['.app {\n  color: white;\n}', 'named'],
  ])('TST-061b: the scan detects a raw colour (%s)', (body) => {
    expect(colourLiteralsOutsideTokens(`:root {\n  --color-text: #1f2a24;\n}\n${body}`)).toHaveLength(1)
  })

  // TST-062 — the palette and the scale it claims to check (RVW-189).
  it('TST-062: the stylesheet declares the sage accent, the spacing, type and target tokens', () => {
    const declared = declarations(lightBlock(css()))
    for (const name of [
      '--color-accent',
      '--space-1',
      '--space-6',
      '--font-step-1',
      '--font-step-4',
      '--target',
      '--radius',
    ]) {
      expect(declared.has(name)).toBe(true)
    }
  })

  // TST-062b — one heading rule exists and is sized from the scale (RVW-183).
  it('TST-062b: headings are styled from the type scale', () => {
    const source = css()
    const h1 = block(source, /\nh1\s*\{([^}]*)\}/)
    expect(h1).toMatch(/font-size:\s*var\(--font-step-/)
    expect(h1).toMatch(/margin-bottom:\s*var\(--space-/)
  })
})

describe('mirror ↔ stylesheet drift (RVW-181)', () => {
  // TST-063d — the mirror must equal the values App.css actually ships.
  it('TST-063d: src/theme.ts matches every colour value declared in App.css', () => {
    const source = css()
    expect(mismatches(lightTokens, lightBlock(source))).toEqual([])
    expect(mismatches(darkTokens, darkBlock(source))).toEqual([])
  })

  // TST-063e — negative control: a one-character change must be caught.
  it('TST-063e: a changed value in the stylesheet is detected', () => {
    const tampered = ':root {\n  --color-text: #1f2a25;\n}'
    expect(mismatches(lightTokens, tampered)).toContain('--color-text: css=#1f2a25 mirror=#1f2a24')
  })
})

describe('contrast (REQ-112)', () => {
  const cases: Array<[string, keyof TokenSet, keyof TokenSet, number]> = [
    ['body text on surface', 'text', 'surface', 4.5],
    ['body text on background', 'text', 'bg', 4.5],
    ['muted text on surface', 'muted', 'surface', 4.5],
    ['sage text on surface', 'accent', 'surface', 4.5],
    ['link on background', 'link', 'bg', 4.5],
    ['link on surface', 'link', 'surface', 4.5],
    ['error text on error background', 'errText', 'errBg', 4.5],
    ['info text on info background', 'infoText', 'infoBg', 4.5],
    ['control border on surface', 'borderStrong', 'surface', 3],
    ['focus ring on background', 'accent', 'bg', 3],
  ]

  // TST-063 — light theme pairs.
  it.each(cases)('TST-063: %s is at least %s:1 (light)', (_l, fg, bg, minimum) => {
    expect(contrastRatio(lightTokens[fg], lightTokens[bg])).toBeGreaterThanOrEqual(minimum)
  })

  // TST-072 — the same pairs in dark mode.
  it.each(cases)('TST-072: %s is at least %s:1 (dark)', (_l, fg, bg, minimum) => {
    expect(contrastRatio(darkTokens[fg], darkTokens[bg])).toBeGreaterThanOrEqual(minimum)
  })

  // TST-063f — cards must keep a perceptible edge in both themes (RVW-182).
  it('TST-063f: the card border is perceptible against its surface in both themes', () => {
    expect(contrastRatio(lightTokens.border, lightTokens.surface)).toBeGreaterThanOrEqual(1.25)
    expect(contrastRatio(darkTokens.border, darkTokens.surface)).toBeGreaterThanOrEqual(1.5)
  })

  it('TST-063c: contrastRatio is symmetric and bounded', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 0)
    expect(contrastRatio('#123456', '#123456')).toBeCloseTo(1, 5)
  })
})
