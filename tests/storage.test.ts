import type { ExpenseDraft } from '../src/expense'
import { loadExpenses, saveExpenses, STORAGE_KEY } from '../src/storage'

const expenses: ExpenseDraft[] = [
  { amount: 42.5, category: 'Food', date: '2026-11-10' },
  { amount: 7.5, category: 'Transport', date: '2026-10-31' },
]

describe('saveExpenses and loadExpenses', () => {
  it('loads exactly what was saved', () => {
    saveExpenses(expenses)

    expect(loadExpenses()).toEqual(expenses)
  })

  it('loads an empty list after saving an empty list', () => {
    saveExpenses(expenses)
    saveExpenses([])

    expect(loadExpenses()).toEqual([])
  })

  it('returns an empty list when nothing was ever saved', () => {
    expect(loadExpenses()).toEqual([])
  })

  it('returns an empty list when the stored JSON is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5, "category":')

    expect(loadExpenses()).toEqual([])
  })

  // Valid JSON is not necessarily a list of expenses: the dashboard spreads and
  // sorts what it gets, so a wrong shape must not leave this function.
  it.each(['{}', '"hello"', 'null', '42', '{"expenses": []}'])(
    'returns an empty list when the stored JSON is not a list (%s)',
    (raw) => {
      localStorage.setItem(STORAGE_KEY, raw)

      expect(loadExpenses()).toEqual([])
    },
  )

  it('drops stored entries it cannot render and keeps valid drafts', () => {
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

    expect(loadExpenses()).toEqual([
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ])
  })

  // saveExpenses accepts a bare draft (plan T3), so the read side accepts one too:
  // the guard mirrors the write contract, it does not tighten it.
  // saveExpenses accepts a bare draft (plan T3), so the read side accepts one too:
  // the guard mirrors the write contract, it does not tighten it.
  it('keeps a valid draft that carries no id', () => {
    saveExpenses([{ amount: 7.5, category: 'Transport', date: '2026-10-31' }])

    expect(loadExpenses()).toEqual([{ amount: 7.5, category: 'Transport', date: '2026-10-31' }])
  })

  // TST-003 — REQ-101 / DES-002 (read path): the same ISO date rule applies on load.
  // A padded date is trimmed and kept; a date that is still not a real ISO date is dropped.
  it('TST-003: trims a padded stored date and drops a row whose date is not a real ISO date', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'padded', amount: 1, category: 'Food', date: '2026-11-10 ' },
        { id: 'slash', amount: 1, category: 'Food', date: '10/11/2026' },
        { id: 'impossible', amount: 1, category: 'Food', date: '2026-13-01' },
      ]),
    )

    expect(loadExpenses()).toEqual([
      { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
      { id: 'padded', amount: 1, category: 'Food', date: '2026-11-10' },
    ])
  })

  // TST-005 — REQ-002 / DES-001: saving reports success as a value, not by throwing.
  it('TST-005: reports a successful save', () => {
    expect(saveExpenses(expenses)).toEqual({ ok: true })
  })

  // TST-006 — REQ-002 / REQ-101 / DES-001: a failed write is reported, never thrown.
  it('TST-006: reports a failed save instead of throwing when storage rejects the write', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    const result = saveExpenses(expenses)

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/save/i)
    setItem.mockRestore()
  })

  // TST-007 — REQ-002 (scenarios 2 and 3): a read error never throws.
  it('TST-007: returns an empty report, not an error, when storage rejects the read', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(loadExpenses()).toEqual({ expenses: [], skipped: 0 })
    getItem.mockRestore()
  })

  // TST-008 — REQ-101 / DEC-012: rows it cannot read are skipped and counted.
  it('TST-008: counts the rows it had to skip', () => {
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