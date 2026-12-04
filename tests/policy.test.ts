import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// TST-059 — DES-006 / RVW-132 / RVW-150 / RVW-166: the domain modules stay
// framework-free — no React, no storage — so the expense rules can be reasoned
// about and tested without a DOM or localStorage. Enforced by a static scan with
// a **negative control** (no ts-arch/dependency-cruiser dependency; the earlier
// strategy line claiming one was wrong).
const DOMAIN_MODULES = ['src/expense.ts', 'src/money.ts']

// Every module specifier the module could pull in: static import/export (single-
// and multi-line), side-effect imports, and dynamic import().
function moduleSpecifiers(source: string): string[] {
  const patterns = [
    /(?:^|\n)\s*(?:import|export)\b[\s\S]*?\bfrom\s*['"]([^'"]+)['"]/g,
    /(?:^|\n)\s*import\s*['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ]
  return patterns.flatMap((re) => [...source.matchAll(re)].map((m) => m[1]))
}

const forbidden = (specifier: string) =>
  /^react(?:\/|$)/.test(specifier) || /(?:^|\/)storage$/.test(specifier)

describe('domain boundary (policy)', () => {
  it('TST-059: the domain modules import neither React nor storage', () => {
    for (const module of DOMAIN_MODULES) {
      const source = readFileSync(resolve(process.cwd(), module), 'utf8')
      expect(moduleSpecifiers(source).filter(forbidden)).toEqual([])
    }
  })

  // RVW-166 — the guard must be able to fail, so it cannot pass vacuously.
  it('TST-059b: the scan detects a forbidden import (negative control)', () => {
    const offending = [
      "import { useState } from 'react'",
      "import './storage'",
      "export { x } from './storage'",
      "const lazy = await import('./storage')",
    ].join('\n')

    expect(moduleSpecifiers(offending).filter(forbidden).length).toBeGreaterThan(0)
  })
})
