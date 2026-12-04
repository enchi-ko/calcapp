import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { sep } from 'node:path'

// Node 25+ ships its own Web Storage: its empty `localStorage` hides jsdom's, so every test that
// touches localStorage fails. Turn Node's off for the tests (Node 20 does not know the option).
const nodeWebStorageOff = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// GSE-One keeps each task in its own git worktree under `.worktrees/`. From the
// main checkout those are copies, not your code — but when the project root is
// itself inside a worktree they ARE your code, and excluding them makes coverage
// report 0 % for that task (TASK-007 / REQ-107).
const insideWorktree = process.cwd().split(sep).includes('.worktrees')
const notYourCode = [
  ...configDefaults.exclude,
  ...(insideWorktree ? [] : ['.worktrees/**']),
  '.gse-sandbox/**',
]

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves a project site under /<repo>/. The Pages workflow sets
  // DEPLOY_BASE=/calcapp/; local dev, tests and preview keep the default '/'.
  base: process.env.DEPLOY_BASE ?? '/',
  // `npm start` / `npm run preview` serve the built app (dist/) on $PORT (default 3000)
  preview: {
    port: Number(process.env.PORT) || 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: true,
    execArgv: nodeWebStorageOff,
    exclude: notYourCode,
    coverage: { exclude: notYourCode },
  },
})
