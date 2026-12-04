import { CATEGORIES, filterByCategory, newExpenseId, validateExpense } from '../src/expense'

describe('CATEGORIES', () => {
  it('is the fixed list from the plan', () => {
    expect(CATEGORIES).toEqual(['Food', 'Transport', 'Housing', 'Leisure', 'Other'])
  })
})

describe('validateExpense', () => {
  it('accepts a valid expense', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it('normalises an amount given as a string', () => {
    const result = validateExpense({ amount: '42.5', category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it.each([0, -1, 'abc'])('rejects the amount %j', (amount) => {
    const result = validateExpense({ amount, category: 'Food', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })

  it('rejects an empty category', () => {
    const result = validateExpense({ amount: 42.5, category: '', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects a category outside the fixed list', () => {
    const result = validateExpense({ amount: 42.5, category: 'Rent', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects an empty date', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/date/i)
  })

  it('reports the first offending field, amount before category', () => {
    const result = validateExpense({ amount: 0, category: '', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })

  // TST-001 — REQ-001 scenario 1: the date is stored exactly as validated.
  it('TST-001: trims the date before storing it', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: ' 2026-11-10 ' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  // TST-002 — REQ-001 scenario 2: a date that is not a real ISO date is refused.
  it.each(['10/11/2026', '2026-13-01', '2026-1-1', 'not a date', '2026-02-30'])(
    'TST-002: rejects the non-ISO date %j',
    (date) => {
      const result = validateExpense({ amount: 42.5, category: 'Food', date })

      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.field).toBe('date')
        expect(result.message).toMatch(/date/i)
      }
    },
  )

  // --- Field-edge coverage (TASK-008) — REQ-001 (TST-040..043) ----------------

  const validDraft = { amount: 1, category: 'Food' as const, date: '2026-11-10' }

  // Assert a rejection and the reported field in one place (RVW-031).
  function expectRejected(input: Parameters<typeof validateExpense>[0], field: string) {
    const result = validateExpense(input)

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.field).toBe(field)
  }

  // TST-040 — amount: a small positive value is accepted; non-finite/empty refused.
  it('TST-040: accepts a small positive amount (0.01)', () => {
    const result = validateExpense({ ...validDraft, amount: 0.01 })

    // Deliberately pins the whole echoed value (RVW-038).
    expect(result).toEqual({
      ok: true,
      value: { amount: 0.01, category: 'Food', date: '2026-11-10' },
    })
  })

  it.each([Infinity, -Infinity, NaN])('TST-040: rejects the non-finite amount %s', (amount) => {
    expectRejected({ ...validDraft, amount }, 'amount')
  })

  it('TST-040: rejects an empty amount string', () => {
    expectRejected({ ...validDraft, amount: '' }, 'amount')
  })

  // TST-041 — category: every value in the fixed set is accepted; case/space
  // variants are refused (exact match — DEC-015). The literal list (not the
  // exported CATEGORIES) keeps this a real check, not a mirror of the source (RVW-035).
  it.each(['Food', 'Transport', 'Housing', 'Leisure', 'Other'])(
    'TST-041: accepts the category %s',
    (category) => {
      expect(validateExpense({ ...validDraft, category }).ok).toBe(true)
    },
  )

  it.each(['food', ' Food'])(
    'TST-041: rejects the category %j (exact match — DEC-015)',
    (category) => {
      expectRejected({ ...validDraft, category }, 'category')
    },
  )

  // TST-042 — date: a whitespace-only date is "required" (not "malformed");
  // real calendar dates are accepted; impossible/extraneous formats are refused.
  it('TST-042: reports a whitespace-only date as required, not malformed', () => {
    const result = validateExpense({ ...validDraft, date: '   ' })

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.field).toBe('date')
      expect(result.message).toMatch(/required/i)
    }
  })

  it.each(['2024-02-29', '2026-01-01', '2026-12-31'])('TST-042: accepts the real date %s', (date) => {
    expect(validateExpense({ ...validDraft, date }).ok).toBe(true)
  })

  it.each(['2025-02-29', '2026-11-10T00:00:00', '20261110'])(
    'TST-042: rejects the date %j',
    (date) => {
      expectRejected({ ...validDraft, date }, 'date')
    },
  )

  // TST-043 — precedence: amount, then category, then date.
  it('TST-043: reports the category before the date', () => {
    expectRejected({ ...validDraft, category: '', date: '' }, 'category')
  })
})

describe('newExpenseId', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // TST-009 — REQ-003 (scenario 3) / REQ-102 / DES-003: prefer crypto.randomUUID.
  it('TST-009: uses crypto.randomUUID when it is available', () => {
    vi.stubGlobal('crypto', {
      randomUUID: () => '11111111-1111-1111-1111-111111111111',
    })

    expect(newExpenseId()).toBe('11111111-1111-1111-1111-111111111111')
  })

  // TST-009 — REQ-003 (scenarios 1, 2) / REQ-102: fall back without a secure context.
  it('TST-009: falls back to a non-empty, unique id when randomUUID is absent', () => {
    vi.stubGlobal('crypto', {})
    // Freeze the clock so uniqueness cannot come from the timestamp alone.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))

    try {
      const first = newExpenseId()
      const second = newExpenseId()

      expect(first).toMatch(/^id-/)
      expect(second).toMatch(/^id-/)
      expect(first).not.toBe(second)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('filterByCategory (REQ-005 / DES-006)', () => {
  const rows = [
    { id: 'a', amount: 1, category: 'Food' as const, date: '2026-11-01' },
    { id: 'b', amount: 2, category: 'Transport' as const, date: '2026-10-01' },
    { id: 'c', amount: 3, category: 'Food' as const, date: '2026-09-01' },
  ]

  // TST-053 — DES-006: "all" returns every row, in order, as a copy.
  it('TST-053: "all" returns every row in order and never mutates the input', () => {
    const result = filterByCategory(rows, 'all')

    expect(result).toEqual(rows)
    expect(result).not.toBe(rows) // a copy, not the same array
  })

  // TST-054 — DES-006: a category returns exactly its rows.
  it('TST-054: a category returns exactly its matching rows', () => {
    expect(filterByCategory(rows, 'Food').map((r) => r.id)).toEqual(['a', 'c'])
    expect(filterByCategory(rows, 'Leisure')).toEqual([])
  })

  // TST-055 — DES-006: the row shape (including id) is preserved.
  it('TST-055: preserves each row (keeps its id)', () => {
    const result = filterByCategory(rows, 'Transport')

    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('b')
  })
})
