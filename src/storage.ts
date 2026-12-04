import { isCategory, isIsoDate } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// What lives in storage: a draft plus the id the add flow gives it. The id is
// optional because saveExpenses also accepts bare drafts (plan T3), and the read
// guard mirrors the write contract rather than inventing a stricter one.
export type Expense = ExpenseDraft & { id?: string }

// Saving reports success as a value, never by throwing (DES-001).
export type SaveResult = { ok: true } | { ok: false; message: string }

// Fixed, plain-language failure copy — never the raw exception (RVW-015).
export const SAVE_FAILED_MESSAGE =
  "Your browser couldn't save this right now. Your entry is still here — try again."

// What a read found:
// - `expenses`  the valid rows (date-trimmed)
// - `skipped`   how many rows the guard rejected (they are kept in `unreadable`)
// - `unreadable` the raw rows the guard rejected, so a later write can carry them
//   forward instead of destroying them (REQ-101 — never lose an expense)
// - `failed`    the stored data could not be read at all (a rejected getItem, or a
//   document that is not a JSON array). Callers MUST NOT write when this is true,
//   or they would overwrite data they could not see.
export type LoadReport = {
  expenses: Expense[]
  skipped: number
  unreadable: unknown[]
  failed: boolean
}

// Mirrors the rules validateExpense applies on the way in — including the same
// ISO date rule (DES-002).
function isStoredExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false

  const expense = value as Record<string, unknown>

  return (
    (expense.id === undefined || (typeof expense.id === 'string' && expense.id !== '')) &&
    typeof expense.amount === 'number' &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    isCategory(expense.category) &&
    typeof expense.date === 'string' &&
    isIsoDate(expense.date.trim())
  )
}

// Project a guarded row to the fields we know, so unknown own properties (e.g. a
// `__proto__` key from hand-edited JSON) are never carried into memory or storage.
function toExpense(expense: Expense): Expense {
  const trimmed = { ...expense, date: expense.date.trim() }
  if (expense.id === undefined) {
    return { amount: trimmed.amount, category: trimmed.category, date: trimmed.date }
  }
  return { id: trimmed.id, amount: trimmed.amount, category: trimmed.category, date: trimmed.date }
}

// Never throws. `keep` carries forward rows a previous read could not understand,
// so a write never silently destroys them.
export function saveExpenses(
  expenses: readonly Expense[],
  keep: readonly unknown[] = [],
): SaveResult {
  let payload: string
  try {
    payload = JSON.stringify([...expenses, ...keep])
  } catch {
    return { ok: false, message: SAVE_FAILED_MESSAGE }
  }

  try {
    localStorage.setItem(STORAGE_KEY, payload)
    return { ok: true }
  } catch {
    return { ok: false, message: SAVE_FAILED_MESSAGE }
  }
}

// Never throws. A rejected read or an unreadable document is reported as
// `failed: true` (never mistaken for an empty store); rejected rows are kept in
// `unreadable` so the caller can preserve them.
export function loadExpenses(): LoadReport {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { expenses: [], skipped: 0, unreadable: [], failed: true }
  }

  if (raw === null) return { expenses: [], skipped: 0, unreadable: [], failed: false }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { expenses: [], skipped: 0, unreadable: [], failed: true }
  }

  if (!Array.isArray(parsed)) return { expenses: [], skipped: 0, unreadable: [], failed: true }

  // A padded date is trimmed and kept; a row that is still not a real ISO date is
  // set aside (never silently dropped) so it can be carried forward on the next write.
  const expenses: Expense[] = []
  const unreadable: unknown[] = []
  for (const row of parsed) {
    if (isStoredExpense(row)) expenses.push(toExpense(row))
    else unreadable.push(row)
  }

  return { expenses, skipped: unreadable.length, unreadable, failed: false }
}
