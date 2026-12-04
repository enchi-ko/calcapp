import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { totalText } from './table-helpers'
import { routes } from '../src/App'
import type { ExpenseDraft } from '../src/expense'
import { monthTotal } from '../src/money'
import { loadExpenses, saveExpenses } from '../src/storage'

// TASK-009 — the app must still work at a realistic ceiling, not just a handful of
// rows. This is a **correctness-at-size** check, NOT a speed target: the quality
// checklist accepted "no performance target this round"; what it never stated is
// that a large list still loads, totals and renders. See DEC-016.

const COUNT = 1000

// Half the rows fall in 2026-11, half in 2026-10 — so the November total is 500.
function makeExpenses(): ExpenseDraft[] {
  return Array.from({ length: COUNT }, (_, i) => ({
    amount: 1,
    category: 'Food' as const,
    date: i % 2 === 0 ? '2026-11-10' : '2026-10-05',
  }))
}

describe('scale — a large list still works correctly', () => {
  it('loads 1,000 saved expenses back', () => {
    saveExpenses(makeExpenses())

    expect(loadExpenses().expenses).toHaveLength(COUNT)
  })

  it('totals 1,000 expenses correctly', () => {
    expect(monthTotal(makeExpenses(), '2026-11')).toBe(500)
  })

  it('renders a 1,000-row dashboard without crashing, with the right total', () => {
    saveExpenses(makeExpenses())
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))

    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    render(<RouterProvider router={router} />)

    expect(totalText()).toBe('Total this month: 500.00 €')

    vi.useRealTimers()
  })
})
