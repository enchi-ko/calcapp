import { isCategory, isIsoDate } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// What lives in storage: a draft plus the id the add flow gives it. The id is
// optional because saveExpenses also accepts bare drafts (plan T3), and the read
// guard mirrors the write contract rather than inventing a stricter one.
export type Expense = ExpenseDraft & { id?: string }

// Saving reports success as a value, never by throwing (DES-001): a storage
// failure must not abort the add flow and lose the expense (REQ-002).
export type SaveResult = { ok: true } | { ok: false; message: string }

// Loading reports what it kept and how many rows it could not read, so the
// dashboard can surface a skipped-rows notice instead of dropping them silently
// (DEC-012).
export type LoadReport = { expenses: Expense[]; skipped: number }

// Mirrors the rules validateExpense applies on the way in — including the same
// ISO date rule (DES-002). The dashboard spreads, sorts and formats whatever comes
// back, so a row it cannot handle is dropped instead of being passed on to crash.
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

// Never throws: a rejected write comes back as `{ ok: false, message }` with a
// fixed human string (never the raw exception — RVW-015). It accepts stored rows
// (with an id) and bare drafts alike — a draft is just an Expense without an id.
export function saveExpenses(expenses: readonly Expense[]): SaveResult {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    return { ok: true }
  } catch {
    return { ok: false, message: 'Could not save the expense — storage is unavailable.' }
  }
}

// Never throws: a rejected read reports an empty list; rows the guard cannot
// accept are counted in `skipped` so the caller can tell the user nothing was
// deleted.
export function loadExpenses(): LoadReport {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { expenses: [], skipped: 0 }
  }

  if (raw === null) return { expenses: [], skipped: 0 }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { expenses: [], skipped: 0 }
  }

  if (!Array.isArray(parsed)) return { expenses: [], skipped: 0 }

  // A padded date is trimmed and kept; one that is still not a real ISO date is
  // dropped, so a row can never reach the total with a date it cannot place.
  const expenses = parsed
    .filter(isStoredExpense)
    .map((expense) => ({ ...expense, date: expense.date.trim() }))

  return { expenses, skipped: parsed.length - expenses.length }
}
