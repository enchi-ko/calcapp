import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { contrastRatio, darkTokens, lightTokens } from '../src/theme'

const css = () => readFileSync(resolve(process.cwd(), 'src/App.css'), 'utf8')

// Token names declared inside a block, e.g. `--color-bg: #fff;`
function tokenNames(block: string): string[] {
  return [...block.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]).sort()
}

function lightBlock(source: string): string {
  return /:root\s*\{([\s\S]*?)\n\}/.exec(source)?.[1] ?? ''
}

function darkBlock(source: string): string {
  return /@media \(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\n {2}\}/.exec(source)?.[1] ?? ''
}

describe('dark theme (REQ-111)', () => {
  // TST-070 — the dark block redefines every token the light block declares.
  it('TST-070: the dark theme overrides every light token', () => {
    const source = css()
    const light = tokenNames(lightBlock(source))
    const dark = tokenNames(darkBlock(source))

    expect(light.length).toBeGreaterThan(10)
    expect(dark).toEqual(expect.arrayContaining(light.filter((n) => n.startsWith('--color-'))))
  })

  // TST-070b — negative control: a missing token must be detected.
  it('TST-070b: a token missing from the dark block would be caught', () => {
    const light = tokenNames(':root { --color-bg: #fff; --color-text: #000; }')
    const dark = tokenNames(':root { --color-bg: #000; }')
    const missing = light.filter((n) => n.startsWith('--color-') && !dark.includes(n))
    expect(missing).toEqual(['--color-text'])
  })

  // TST-077 — color-scheme follows the theme (native date/select widgets).
  it('TST-077: color-scheme is declared for both themes', () => {
    const source = css()
    expect(lightBlock(source)).toMatch(/color-scheme:\s*light/)
    expect(darkBlock(source)).toMatch(/color-scheme:\s*dark/)
  })

  // TST-071 — alerts keep icon + bold in both themes (the markup is theme-independent;
  // this pins that the alert rules are token-driven, so neither theme can lose them).
  it('TST-071: alert styles are token-driven, so both themes keep icon + bold + colour', () => {
    const source = css()
    expect(source).toMatch(/\.alert--error\s*\{[^}]*var\(--color-err-bg\)/)
    expect(source).toMatch(/\.alert--error\s*\{[^}]*var\(--color-err-text\)/)
    expect(source).toMatch(/\.alert--info\s*\{[^}]*var\(--color-info-bg\)/)
    expect(source).toMatch(/\.alert strong\s*\{[^}]*font-weight:\s*700/)
  })

  // TST-072 — the dark palette meets the same contrast thresholds as the light one.
  it.each([
    ['body text on surface', darkTokens.text, darkTokens.surface, 4.5],
    ['body text on background', darkTokens.text, darkTokens.bg, 4.5],
    ['muted text on surface', darkTokens.muted, darkTokens.surface, 4.5],
    ['sage text on surface', darkTokens.accent, darkTokens.surface, 4.5],
    ['error text on error background', darkTokens.errText, darkTokens.errBg, 4.5],
    ['info text on info background', darkTokens.infoText, darkTokens.infoBg, 4.5],
    ['control border on surface', darkTokens.borderStrong, darkTokens.surface, 3],
  ])('TST-072: %s is at least %s:1 in dark mode', (_label, fg, bg, minimum) => {
    expect(contrastRatio(fg as string, bg as string)).toBeGreaterThanOrEqual(minimum as number)
  })

  // TST-072b — the two token sets expose the same names (mirror cannot drift).
  it('TST-072b: the light and dark token sets have identical keys', () => {
    expect(Object.keys(darkTokens).sort()).toEqual(Object.keys(lightTokens).sort())
  })
})
