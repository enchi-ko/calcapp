import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses, saveExpenses } from '../src/storage'
import type { Expense } from '../src/storage'
import { bodyRows } from './table-helpers'

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

function filterSelect() {
  return screen.getByRole('combobox', { name: /filter by category/i })
}

// Freeze "this month" to November 2026. Food has a row this month (42.50) and one
// last month (10.00); Transport this month (7.50); Housing only in September.
const stored: Expense[] = [
  { id: 'food-nov', amount: 42.5, category: 'Food', date: '2026-11-10' },
  { id: 'transport-nov', amount: 7.5, category: 'Transport', date: '2026-11-01' },
  { id: 'food-oct', amount: 10, category: 'Food', date: '2026-10-20' },
  { id: 'housing-sep', amount: 99, category: 'Housing', date: '2026-09-01' },
]

describe('category filter (REQ-005)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // TST-044 — REQ-005 AC1: default "All" = today's behaviour.
  it('TST-044: defaults to All — every expense listed, month total for all', () => {
    saveExpenses(stored)

    renderDashboard()

    expect(filterSelect()).toHaveValue('all')
    expect(bodyRows()).toHaveLength(4)
    expect(screen.getByText(/Total this month: 50\.00 €/)).toBeInTheDocument()
  })

  // TST-052 — REQ-005 AC7 / RVW-136: the total names its scope.
  it('TST-052: labels the total by scope ("Total this month")', () => {
    saveExpenses(stored)

    renderDashboard()

    expect(screen.getByText(/Total this month:/)).toBeInTheDocument()
  })

  // TST-045 — REQ-005 AC2: selecting a category narrows the list.
  it('TST-045: selecting a category shows only that category', () => {
    saveExpenses(stored)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Transport' } })

    const items = bodyRows()
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Transport')
    // no Food row is listed (the filter's <option>Food</option> is not a row)
    expect(screen.getByRole('table')).not.toHaveTextContent('Food')
  })

  // TST-046 — REQ-005 AC3: the month total follows the filter.
  it('TST-046: the total is the chosen category’s current-month total', () => {
    saveExpenses(stored)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Food' } })

    expect(bodyRows()).toHaveLength(2) // 42.50 this month + 10.00 last month
    expect(screen.getByText(/Total this month: 42\.50 €/)).toBeInTheDocument()
  })

  // TST-047 — REQ-005 AC4: an empty category says so, list-scoped.
  it('TST-047: an empty category shows a message naming it and totals 0.00 €', () => {
    saveExpenses(stored)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Leisure' } })

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(
      screen.getByText('No expenses in Leisure', { selector: 'p:not([role])' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Total this month: 0\.00 €/)).toBeInTheDocument()
  })

  // TST-048 — REQ-005 AC5 boundary (RQ-02): rows only outside this month.
  it('TST-048: a category with only older rows lists them and totals 0.00 €', () => {
    saveExpenses(stored)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Housing' } })

    const items = bodyRows()
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('2026-09-01')
    expect(screen.getByText(/Total this month: 0\.00 €/)).toBeInTheDocument()
  })

  // TST-049 — REQ-005 AC6: back to All restores everything.
  it('TST-049: returning to All brings back every expense and the full total', () => {
    saveExpenses(stored)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Food' } })
    fireEvent.change(filterSelect(), { target: { value: 'all' } })

    expect(bodyRows()).toHaveLength(4)
    expect(screen.getByText(/Total this month: 50\.00 €/)).toBeInTheDocument()
  })

  // TST-050 — REQ-005 AC8 / RVW-138: nothing stored → no filter to offer.
  it('TST-050: with no expenses it shows "No expenses yet" and hides the filter', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  // RVW-172 — the positive side: the filter IS present once there is something to
  // filter, so TST-050 fails if the control ever regresses.
  it('TST-050b: the filter is shown as soon as there is at least one expense', () => {
    saveExpenses(stored)

    renderDashboard()

    expect(filterSelect()).toBeInTheDocument()
  })

  // TST-051 — REQ-005 AC9 / RVW-133: a delete while filtered removes one row and
  // saves from the FULL list (never the visible subset).
  it('TST-051: deleting while filtered removes exactly that row and keeps the filter', () => {
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Food' } })
    fireEvent.click(screen.getByRole('button', { name: /^Delete Food 42\.50/ }))

    expect(filterSelect()).toHaveValue('Food')
    const items = bodyRows()
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('10.00 €') // the last-month Food row remains
    // saved from the full list: the Transport + Housing rows survive too
    expect(loadExpenses().expenses).toHaveLength(3)
    expect(loadExpenses().expenses.map((e) => e.id).sort()).toEqual([
      'food-oct',
      'housing-sep',
      'transport-nov',
    ])
  })
})

describe('category filter accessibility (REQ-106)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
    saveExpenses(stored)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // TST-056 — REQ-106 AC1: the control has a programmatic label.
  it('TST-056: the filter has a label naming it a category filter', () => {
    renderDashboard()

    expect(filterSelect()).toBeInTheDocument()
  })

  // TST-057 — REQ-106 AC2: keyboard-operable.
  it('TST-057: the filter can take keyboard focus', () => {
    renderDashboard()

    const select = filterSelect()
    select.focus()
    expect(select).toHaveFocus()
    expect(select).toBeEnabled()
  })

  // TST-058 — REQ-106 AC4 / RVW-137 / RVW-142: the region is PERMANENTLY mounted
  // (present, empty, before any interaction) and announces the outcome.
  it('TST-058: the status region is permanently mounted and announces a change', () => {
    renderDashboard()

    const region = screen.getByRole('status')
    expect(region).toBeInTheDocument()
    expect(region).toHaveTextContent('')

    fireEvent.change(filterSelect(), { target: { value: 'Food' } })

    expect(screen.getByRole('status')).toHaveTextContent(/Showing Food: 2 expenses/i)
  })

  it('TST-058b: an empty category is announced too', () => {
    renderDashboard()

    fireEvent.change(filterSelect(), { target: { value: 'Leisure' } })

    expect(screen.getByRole('status')).toHaveTextContent(/No expenses in Leisure/i)
  })

  // TST-058c — REQ-106 AC4 / RVW-144: the post-delete outcome is announced.
  it('TST-058c: deleting the last row of the filtered view is announced', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()
    fireEvent.change(filterSelect(), { target: { value: 'Transport' } })
    fireEvent.click(screen.getByRole('button', { name: /^Delete Transport/ }))

    expect(screen.getByRole('status')).toHaveTextContent(/No expenses in Transport/i)
  })

  // TST-060 — REQ-106 AC3: the selection and result are conveyed by text, never
  // colour alone (the option carries the chosen value; the region names it).
  it('TST-060: the selection and result are conveyed by text, not colour', () => {
    renderDashboard()

    fireEvent.change(filterSelect(), { target: { value: 'Food' } })

    expect(filterSelect()).toHaveValue('Food')
    expect(screen.getByRole('status')).toHaveTextContent(/Food/i)
  })
})
