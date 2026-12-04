import type { ExpenseDraft } from '../src/expense'
import { loadExpenses, saveExpenses, STORAGE_KEY } from '../src/storage'

const expenses: ExpenseDraft[] = [
  { amount: 42.5, category: 'Food', date: '2026-11-10' },
  { amount: 7.5, category: 'Transport', date: '2026-10-31' },
]

const EMPTY = { expenses: [], skipped: 0, unreadable: [], failed: false }
const FAILED = { expenses: [], skipped: 0, unreadable: [], failed: true }

describe('saveExpenses and loadExpenses', () => {
  it('loads exactly what was saved', () => {
    saveExpenses(expenses)

    expect(loadExpenses().expenses).toEqual(expenses)
  })

  it('loads an empty list after saving an empty list', () => {
    saveExpenses(expenses)
    saveExpenses([])

    expect(loadExpenses().expenses).toEqual([])
  })

  it('reports a clean empty store when nothing was ever saved', () => {
    expect(loadExpenses()).toEqual(EMPTY)
  })

  // A corrupt document is NOT an empty store: it must be reported as a failed read
  // so no caller overwrites it (REQ-101).
  it('reports a failed read, not an empty store, when the stored JSON is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5, "category":')

    expect(loadExpenses()).toEqual(FAILED)
  })

  it.each(['{}', '"hello"', 'null', '42', '{"expenses": []}'])(
    'reports a failed read when the stored JSON is not a list (%s)',
    (raw) => {
      localStorage.setItem(STORAGE_KEY, raw)

      expect(loadExpenses()).toEqual(FAILED)
    },
  )

  it('sets aside rows it cannot render and keeps valid drafts', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'no-amount', category: 'Food', date: '2026-11-10' },
        { id: 'string-amount', amount: '42.5', category: 'Food', date: '2026-11-10' },
        { id: 'zero-amount', amount: 0, category: 'Food', date: '2026-11-10' },
        { id: 'negative-amount', amount: -5, category: 'Food', date: '2026-11-10' },
        { id: 'unknown-category', amount: 1, category: 'Rent', date: '2026-11-01' },
        { id: 'blank-date', amount: 1, category: 'Food', date: ' ' },
        null,
      ]),
    )

    const report = loadExpenses()

    expect(report.expenses).toEqual([
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ])
    expect(report.skipped).toBe(7)
    expect(report.unreadable).toHaveLength(7)
    expect(report.failed).toBe(false)
  })

  // saveExpenses accepts a bare draft (plan T3), so the read side accepts one too.
  it('keeps a valid draft that carries no id', () => {
    saveExpenses([{ amount: 7.5, category: 'Transport', date: '2026-10-31' }])

    expect(loadExpenses().expenses).toEqual([
      { amount: 7.5, category: 'Transport', date: '2026-10-31' },
    ])
  })

  // TST-003 — REQ-101 / DES-002 (read path): the same ISO date rule applies on load.
  it('TST-003: trims a padded stored date and sets aside a row whose date is not a real ISO date', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'padded', amount: 1, category: 'Food', date: '2026-11-10 ' },
        { id: 'slash', amount: 1, category: 'Food', date: '10/11/2026' },
        { id: 'impossible', amount: 1, category: 'Food', date: '2026-13-01' },
      ]),
    )

    const report = loadExpenses()

    expect(report.expenses).toEqual([
      { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
      { id: 'padded', amount: 1, category: 'Food', date: '2026-11-10' },
    ])
    expect(report.skipped).toBe(2)
  })

  // RVW-039 — a write must carry unreadable rows forward, never destroy them.
  it('carries unreadable rows forward on the next write', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'bad', amount: 'x' },
      ]),
    )

    const report = loadExpenses()
    // Simulate a delete of the good row.
    saveExpenses(
      report.expenses.filter((expense) => expense.id !== 'good'),
      report.unreadable,
    )

    const after = loadExpenses()
    expect(after.expenses).toEqual([])
    expect(after.unreadable).toEqual([{ id: 'bad', amount: 'x' }])
  })

  // RVW-049 — never carry unknown own properties (or a `__proto__` key) forward.
  it('projects stored rows to the known fields only', () => {
    localStorage.setItem(
      STORAGE_KEY,
      '[{"id":"good","amount":42.5,"category":"Food","date":"2026-11-10","extra":"x","__proto__":{"evil":true}}]',
    )

    saveExpenses(loadExpenses().expenses)

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([
      { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ])
  })

  // TST-005 — REQ-002 / DES-001: saving reports success as a value, not by throwing.
  it('TST-005: reports a successful save and a subsequent load returns it', () => {
    expect(saveExpenses(expenses)).toEqual({ ok: true })
    expect(loadExpenses().expenses).toEqual(expenses)
  })

  // TST-006 — REQ-002 / REQ-101 / DES-001 / RVW-015: a fixed human message, never the exception.
  it('TST-006: reports a failed save instead of throwing when storage rejects the write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    const result = saveExpenses(expenses)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.message).toMatch(/couldn't save/i)
      expect(result.message).not.toMatch(/quota|exceeded/i)
    }
  })

  // TST-007 — REQ-002 (scenarios 2 and 3): a read error never throws.
  it('TST-007: reports a failed read, not an error, when storage rejects the read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(loadExpenses()).toEqual(FAILED)
  })

  // TST-008 — REQ-101 / DEC-012: rows it cannot read are set aside and counted.
  it('TST-008: counts the rows it had to set aside', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'bad-shape', amount: 'x' },
        null,
      ]),
    )

    const result = loadExpenses()

    expect(result.expenses).toEqual([
      { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ])
    expect(result.skipped).toBe(2)
  })
})
