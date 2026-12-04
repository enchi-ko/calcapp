import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// TST-073 — REQ-113 AC1: the UI refresh adds no dependency (the pinned stack
// stands, and it is why there is no Playwright in this sprint). A pinned list,
// not a "did it change" check, so an accidental addition fails loudly.
const PINNED = [
  'dependencies:react',
  'dependencies:react-dom',
  'dependencies:react-router',
  'devDependencies:@eslint/js',
  'devDependencies:@testing-library/jest-dom',
  'devDependencies:@testing-library/react',
  'devDependencies:@types/node',
  'devDependencies:@types/react',
  'devDependencies:@types/react-dom',
  'devDependencies:@vitejs/plugin-react',
  'devDependencies:@vitest/coverage-v8',
  'devDependencies:eslint',
  'devDependencies:eslint-plugin-react-hooks',
  'devDependencies:eslint-plugin-react-refresh',
  'devDependencies:globals',
  'devDependencies:jsdom',
  'devDependencies:typescript',
  'devDependencies:typescript-eslint',
  'devDependencies:vite',
  'devDependencies:vitest',
].sort()

type Manifest = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

function packageEntries(manifest: Manifest): string[] {
  const entries = [
    ...Object.keys(manifest.dependencies ?? {}).map((n) => `dependencies:${n}`),
    ...Object.keys(manifest.devDependencies ?? {}).map((n) => `devDependencies:${n}`),
  ]
  return entries.sort()
}

const manifest = (): Manifest =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as Manifest

describe('dependencies (REQ-113)', () => {
  it('TST-073: the dependency set is exactly the pinned one', () => {
    expect(packageEntries(manifest())).toEqual(PINNED)
  })

  // Negative control: an added package must be detected.
  it('TST-073b: an added dependency would be caught', () => {
    const tampered: Manifest = { dependencies: { react: '^19', 'playwright-core': '^1' } }
    expect(packageEntries(tampered)).not.toEqual(PINNED)
  })
})
