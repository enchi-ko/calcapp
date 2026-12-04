import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// jsdom has no layout engine, so these tests pin the CSS *intent* (the rule
// exists, with the right value). The rendered size is a recorded manual check
// (TST-074) — see test-strategy.md's honest split.
const css = () => readFileSync(resolve(process.cwd(), 'src/App.css'), 'utf8')

function ruleBody(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'm').exec(source)
  return match?.[1] ?? ''
}

function hasMinTarget(body: string): boolean {
  return /min-(?:height|width):\s*(?:var\(--target\)|4[4-9]px|[5-9]\dpx)/.test(body)
}

describe('phone ergonomics (REQ-110)', () => {
  // TST-067 — REQ-110 AC1: controls declare a >= 44px minimum.
  it('TST-067: the nav links, form controls and buttons declare a 44px minimum', () => {
    const source = css()
    expect(hasMinTarget(ruleBody(source, 'nav a'))).toBe(true)
    expect(hasMinTarget(ruleBody(source, 'select,\ninput'))).toBe(true)
    expect(hasMinTarget(ruleBody(source, 'button'))).toBe(true)
  })

  // TST-067b — negative control: the check must be able to fail.
  it('TST-067b: the check rejects a rule with no minimum size', () => {
    expect(hasMinTarget('padding: 0 4px;')).toBe(false)
  })

  // TST-067c — the 44px figure comes from one token, not scattered literals.
  it('TST-067c: the target size is defined once as a token', () => {
    const source = css()
    expect(source).toMatch(/--target:\s*44px/)
  })

  // TST-068 — REQ-110 AC2: at <= 600px the table row becomes a block card.
  it('TST-068: the phone breakpoint turns the table row into a card', () => {
    const source = css()
    const media = /@media \(max-width:\s*600px\)\s*\{([\s\S]*?)\n\}/.exec(source)?.[1] ?? ''
    expect(media).toMatch(/\.expenses tr\s*\{/)
    expect(media).toMatch(/display:\s*block/)
    expect(media).toMatch(/border-radius:/)
    // the cell labels carry the meaning once the header row is hidden
    expect(media).toMatch(/content:\s*attr\(data-label\)/)
  })

  // TST-068b — the phone view is a presentation of the same table elements (not a
  // rewrite into divs). It does NOT claim the ARIA roles survive — `display: block`
  // drops them; that limit is recorded in DES-014 and checked manually (RVW-186).
  it('TST-068b: the phone view still targets the table elements, not divs', () => {
    const media = /@media \(max-width:\s*600px\)\s*\{([\s\S]*?)\n\}/.exec(css())?.[1] ?? ''
    expect(media.length).toBeGreaterThan(0) // guard: the extractor must match
    expect(media).toMatch(/\.expenses tr\s*\{/)
    expect(media).not.toMatch(/\.expense-card|div\.expense/)
  })
})
