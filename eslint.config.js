import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Generated or tool-owned folders: build output, coverage report, the files
  // the GSE-One plugin installs into the project (day 3), and the GSE-One task
  // workspaces (`.worktrees/`) — copies of the code, not the code (TASK-007).
  globalIgnores(['dist', 'coverage', '.opencode', '.gse', '.gse-sandbox', '.worktrees']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
])
