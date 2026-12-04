import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses, saveExpenses, STORAGE_KEY } from '../src/storage'
import type { Expense } from '../src/storage'
import { bodyRows, deleteButtonFor } from './table-helpers'

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

const stored: Expense[] = [
  { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
  { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
]

describe('dashboard', () => {
  beforeEach(() => {
    // Freeze the clock so "this month" is always November 2026.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists every expense newest first and totals the current month', () => {
    saveExpenses(stored)

    renderDashboard()

    const items = bodyRows()
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('42.50 €')
    expect(items[0]).toHaveTextContent('Food')
    expect(items[0]).toHaveTextContent('2026-11-10')
    expect(items[1]).toHaveTextContent('7.50 €')
    expect(items[1]).toHaveTextContent('Transport')

    expect(screen.getByText('Total this month: 42.50 €')).toBeInTheDocument()
  })

  it('says there is nothing to show and totals 0.00 € when there are no expenses', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByText('Total this month: 0.00 €')).toBeInTheDocument()
  })

  it('deletes only the confirmed expense from the list, the total and storage', () => {
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(deleteButtonFor('Food'))

    const items = bodyRows()
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Transport')
    // the deleted row is gone from the list (the filter's <option>Food</option> is not a row)
    expect(within(screen.getByRole('table')).queryByText('Food')).not.toBeInTheDocument()
    expect(screen.getByText('Total this month: 0.00 €')).toBeInTheDocument()
    expect(loadExpenses().expenses).toEqual([stored[0]])
  })

  it('keeps the list, the total and storage when the deletion is not confirmed', () => {
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    renderDashboard()

    fireEvent.click(deleteButtonFor('Food'))

    expect(bodyRows()).toHaveLength(2)
    expect(screen.getByText('Total this month: 42.50 €')).toBeInTheDocument()
    expect(loadExpenses().expenses).toEqual(stored)
  })

  // RVW-040 — a rejected delete write must not lie about success.
  it('keeps the row and warns when the delete write is rejected', () => {
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    fireEvent.click(deleteButtonFor('Food'))

    expect(bodyRows()).toHaveLength(2) // the row is kept
    expect(screen.getByRole('alert')).toHaveTextContent(/couldn't save/i)
  })

  // TST-012 — REQ-101 / DEC-012: the notice appears, and the readable rows survive.
  it('TST-012: shows a notice and keeps the readable rows when some could not be read', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'bad1', amount: 'x' },
        { id: 'bad2', amount: -1 },
      ]),
    )

    renderDashboard()

    expect(screen.getByRole('status')).toHaveTextContent(/2 saved entries couldn't be read/i)
    expect(bodyRows()).toHaveLength(1)
    expect(screen.getByText('Total this month: 42.50 €')).toBeInTheDocument()
  })

  // TST-013 — REQ-101: no notice when every saved entry was readable. (The status
  // region is now permanently mounted — RVW-142 — so assert on its text, not its absence.)
  it('TST-013: shows no notice when every saved entry was readable', () => {
    saveExpenses([{ id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' }])

    renderDashboard()

    expect(screen.getByRole('status')).toBeInTheDocument() // permanently mounted
    expect(screen.getByRole('status')).not.toHaveTextContent(/couldn't be read/i)
  })

  // RVW-047 — REQ-002 AC2/AC3: the dashboard itself must survive an unreadable store.
  it('renders the empty state without crashing when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByText('Total this month: 0.00 €')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/couldn't be read/i)
  })

  // TST-017 — REQ-105 (scenario 3): the expense list is a table.
  it('TST-017: renders the expense list as a table with a header and one row each', () => {
    saveExpenses(stored)

    renderDashboard()

    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'Amount',
      'Category',
      'Date',
      'Action',
    ])
    expect(within(table).getAllByRole('row')).toHaveLength(3) // header + 2 expenses
  })

  // TST-018 — REQ-105 (scenario 2): the notice uses icon + bold text, never colour alone.
  it('TST-018: the skipped notice carries an icon and bold text', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'bad', amount: 'x' }]))

    renderDashboard()

    const notice = screen.getByRole('status')
    expect(notice.querySelector('[aria-hidden="true"]')?.textContent).toBeTruthy()
    expect(notice.querySelector('strong')?.textContent).toMatch(/couldn't be read/i)
  })

  // RVW-063 — each Delete button names its own row, so AT/voice users can tell them apart.
  it('gives each Delete button a unique, row-specific name', () => {
    saveExpenses(stored)

    renderDashboard()

    expect(screen.getByRole('button', { name: /^Delete Food / })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Delete Transport / })).toBeInTheDocument()
  })
})
