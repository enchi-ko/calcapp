import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { contrastRatio, lightTokens } from '../src/theme'

const css = () => readFileSync(resolve(process.cwd(), 'src/App.css'), 'utf8')

// The token blocks: `:root { … }` and the dark override. Everything outside them
// must reference tokens, never raw colours (REQ-108 AC1).
function colourLiteralsOutsideTokens(source: string): string[] {
  const offenders: string[] = []
  let depth = 0
  let inTokens = false
  for (const line of source.split('\n')) {
    const opensTokenBlock = /:root\s*\{/.test(line)
    if (opensTokenBlock) {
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
    // skip comments so prose about colours is not a false positive
    const code = line.replace(/\/\*.*?\*\//g, '')
    if (/#[0-9a-f]{3,8}\b/i.test(code) || /\brgba?\(/.test(code)) offenders.push(line.trim())
  }
  return offenders
}

describe('design tokens (REQ-108)', () => {
  // TST-061 — colours live in the token blocks only.
  it('TST-061: component rules use tokens, never raw colour literals', () => {
    expect(colourLiteralsOutsideTokens(css())).toEqual([])
  })

  // TST-061b — negative control: the scan must be able to fail (RVW-166 lesson).
  it('TST-061b: the scan detects a raw colour outside the tokens', () => {
    const offending = ':root {\n  --color-text: #1f2a24;\n}\n.app {\n  color: #ff0000;\n}'
    expect(colourLiteralsOutsideTokens(offending)).toHaveLength(1)
  })

  // TST-062 — the sage accent and the scale exist.
  it('TST-062: the stylesheet declares the sage accent and the spacing scale', () => {
    const source = css()
    expect(source).toMatch(/--color-accent:/)
    expect(source).toMatch(/--space-1:/)
    expect(source).toMatch(/--space-6:/)
  })
})

describe('contrast (REQ-112, light theme)', () => {
  const t = lightTokens

  // TST-063 — text pairs meet WCAG AA.
  it.each([
    ['body text on surface', t.text, t.surface, 4.5],
    ['body text on background', t.text, t.bg, 4.5],
    ['muted text on surface', t.muted, t.surface, 4.5],
    ['sage text on surface', t.accent, t.surface, 4.5],
    ['error text on error background', t.errText, t.errBg, 4.5],
    ['info text on info background', t.infoText, t.infoBg, 4.5],
  ])('TST-063: %s is at least %s:1', (_label, fg, bg, minimum) => {
    expect(contrastRatio(fg as string, bg as string)).toBeGreaterThanOrEqual(minimum as number)
  })

  // TST-063b — the focus ring needs 3:1 against what it sits on.
  it('TST-063b: the focus ring reaches 3:1 on both surfaces', () => {
    expect(contrastRatio(t.accent, t.surface)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(t.accent, t.bg)).toBeGreaterThanOrEqual(3)
  })

  // TST-076 — non-text contrast for form-control boundaries (WCAG 1.4.11).
  it('TST-076: the control border reaches 3:1 against the surface it sits on', () => {
    expect(contrastRatio(t.borderStrong, t.surface)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(t.borderStrong, t.bg)).toBeGreaterThanOrEqual(3)
  })

  it('TST-063c: contrastRatio is symmetric and bounded', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 0)
    expect(contrastRatio('#123456', '#123456')).toBeCloseTo(1, 5)
  })
})
