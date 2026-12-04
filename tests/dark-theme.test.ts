import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { darkTokens, lightTokens } from '../src/theme'

const css = () => readFileSync(resolve(process.cwd(), 'src/App.css'), 'utf8')

function tokenNames(block: string): string[] {
  return [...block.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]).sort()
}

function lightBlock(source: string): string {
  return /:root\s*\{([\s\S]*?)\n\}/.exec(source)?.[1] ?? ''
}

// The dark block's real extractor — used by the tests below so a broken regex
// fails here rather than passing silently (RVW-189).
function darkBlock(source: string): string {
  return /@media \(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\n {2}\}/.exec(source)?.[1] ?? ''
}

describe('dark theme (REQ-111)', () => {
  // TST-070 — the extractors must actually find their blocks.
  it('TST-070a: both token blocks are found in App.css', () => {
    const source = css()
    expect(tokenNames(lightBlock(source)).length).toBeGreaterThan(10)
    expect(tokenNames(darkBlock(source)).length).toBeGreaterThan(10)
  })

  // TST-070 — every --color-* token the light block declares is redefined dark.
  it('TST-070: the dark theme overrides every light colour token', () => {
    const source = css()
    const light = tokenNames(lightBlock(source)).filter((n) => n.startsWith('--color-'))
    const dark = tokenNames(darkBlock(source))
    expect(light.length).toBeGreaterThan(10)
    expect(light.filter((n) => !dark.includes(n))).toEqual([])
  })

  // TST-070b — the negative control calls the REAL extractors on a fixture.
  it('TST-070b: a dark block missing a token is detected', () => {
    const fixture = `:root {\n  --color-bg: #fff;\n  --color-text: #000;\n}\n@media (prefers-color-scheme: dark) {\n  :root {\n    --color-bg: #000;\n  }\n}`
    const light = tokenNames(lightBlock(fixture)).filter((n) => n.startsWith('--color-'))
    const dark = tokenNames(darkBlock(fixture))
    expect(light.filter((n) => !dark.includes(n))).toEqual(['--color-text'])
  })

  // TST-077 — color-scheme follows the theme (native date/select widgets).
  it('TST-077: color-scheme is declared for both themes', () => {
    const source = css()
    expect(lightBlock(source)).toMatch(/color-scheme:\s*light/)
    expect(darkBlock(source)).toMatch(/color-scheme:\s*dark/)
  })

  // TST-071 — alerts stay token-driven, so both themes keep icon + bold + colour.
  it('TST-071: alert styles are token-driven and bold', () => {
    const source = css()
    expect(source).toMatch(/\.alert--error\s*\{[^}]*var\(--color-err-bg\)/)
    expect(source).toMatch(/\.alert--error\s*\{[^}]*var\(--color-err-text\)/)
    expect(source).toMatch(/\.alert--info\s*\{[^}]*var\(--color-info-bg\)/)
    expect(source).toMatch(/\.alert strong\s*\{[^}]*font-weight:\s*700/)
  })

  // TST-072b — the two token sets expose the same names.
  it('TST-072b: the light and dark token sets have identical keys', () => {
    expect(Object.keys(darkTokens).sort()).toEqual(Object.keys(lightTokens).sort())
  })
})
