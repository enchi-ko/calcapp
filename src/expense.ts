export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Leisure', 'Other'] as const

export type Category = (typeof CATEGORIES)[number]

export type ExpenseDraft = {
  amount: number
  category: Category
  date: string
}

export type ExpenseInput = {
  amount: number | string
  category: string
  date: string
}

export type ExpenseField = 'amount' | 'category' | 'date'

export type ValidationResult =
  | { ok: true; value: ExpenseDraft }
  | { ok: false; field: ExpenseField; message: string }

// Shared with src/storage.ts, so reading back what we stored applies the same
// category rule as accepting it in the form.
export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

// One date rule, shared by the form (write) and storage (read): a real calendar
// date written exactly as YYYY-MM-DD. `2026-13-01`, `2026-02-30` and `2026-1-1`
// are refused — see DES-002 / DEC-009.
export function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return false

  const [, year, month, day] = match
  const date = new Date(`${value}T00:00:00Z`)

  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() + 1 === Number(month) &&
    date.getUTCDate() === Number(day)
  )
}

export function validateExpense(input: ExpenseInput): ValidationResult {
  const amount = typeof input.amount === 'string' ? Number(input.amount) : input.amount

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, field: 'amount', message: 'Amount must be a positive number' }
  }

  if (!isCategory(input.category)) {
    return { ok: false, field: 'category', message: 'Category is required' }
  }

  const date = input.date.trim()

  if (date === '') {
    return { ok: false, field: 'date', message: 'Date is required' }
  }

  if (!isIsoDate(date)) {
    return {
      ok: false,
      field: 'date',
      message: 'Enter the date as YYYY-MM-DD (for example 2026-12-03)',
    }
  }

  // The trimmed date flows out, so no caller can store the raw one (REQ-001).
  return { ok: true, value: { amount, category: input.category, date } }
}

// An id unique within the local list. `crypto.randomUUID` needs a secure context
// (HTTPS); over plain http it is undefined, so fall back to a time + random id
// (DES-003 / REQ-003 / REQ-102). This is a uniqueness aid, NOT a security token —
// never use it as a credential or an authorization subject (RVW-016).
export function newExpenseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

// The dashboard's category filter: one category, or every category ("all").
// The value is only ever produced by the category <select> (DES-007 / RVW-132).
export type CategoryFilter = Category | 'all'

// The expenses shown for a chosen filter — a pure list-shaping helper, never a
// write path (DES-006 / DES-008 / RVW-133). Generic so the dashboard keeps each
// row's id. "all" returns a copy; the input is never mutated.
export function filterByCategory<T extends ExpenseDraft>(
  expenses: readonly T[],
  filter: CategoryFilter,
): T[] {
  if (filter === 'all') return [...expenses]
  return expenses.filter((expense) => expense.category === filter)
}
