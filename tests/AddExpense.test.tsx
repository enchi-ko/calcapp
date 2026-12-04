import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses, STORAGE_KEY } from '../src/storage'

// Render the real routes at /add inside StrictMode: the double render in
// development must not save the expense twice.
function renderAddPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

function fillForm(date = '2026-11-10') {
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: date } })
  fireEvent.click(screen.getByRole('button', { name: 'Add' }))
}

import { bodyRows } from './table-helpers'

describe('add expense flow', () => {
  beforeEach(() => {
    // Freeze the clock so the dashboard total is for the month of 2026-11-10.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('stores the submitted expense once, returns to the dashboard and shows it in the list', () => {
    renderAddPage()
    fillForm()

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()

    const { expenses } = loadExpenses()
    expect(expenses).toHaveLength(1)
    expect(expenses[0]).toEqual({
      id: expect.any(String),
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
    })

    const items = bodyRows()
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('42.50 €')
    expect(items[0]).toHaveTextContent('Food')
    expect(items[0]).toHaveTextContent('2026-11-10')
    expect(screen.getByText('Total this month: 42.50 €')).toBeInTheDocument()
  })

  // TST-010 — REQ-002 scenario 1 / REQ-103: a failed save keeps every typed value,
  // shows the plain-language reassurance, and moves focus to the message.
  it('TST-010: keeps the typed values and shows a focused alert when the save fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    renderAddPage()
    fillForm()

    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
    expect(screen.getByLabelText('Amount')).toHaveValue(42.5)
    expect(screen.getByLabelText('Category')).toHaveValue('Food')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-10')

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(/still here/i)
    expect(alert).toHaveFocus()
    // TST-018 — REQ-105 (scenario 2): a non-empty icon + the meaning inside <strong>.
    expect(alert.querySelector('[aria-hidden="true"]')?.textContent).toBeTruthy()
    expect(alert.querySelector('strong')?.textContent).toMatch(/still here/i)
  })

  // RVW-039 — a failed read must never be overwritten: the add is refused.
  it('refuses to add when saved expenses could not be read (never overwrites them)', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5, "category":')
    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    renderAddPage()
    fillForm()

    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/couldn't be read/i)
    expect(setItem).not.toHaveBeenCalled()
  })

  // TST-016 — REQ-003 (scenarios 1, 2) / REQ-102: the add flow completes without a
  // secure context (crypto.randomUUID absent, window.isSecureContext false).
  it('TST-016: adds an expense when crypto.randomUUID is unavailable', () => {
    // `window.isSecureContext` is documented here, not read by the code: the branch
    // is driven purely by `crypto.randomUUID` being absent.
    vi.stubGlobal('crypto', {})
    Object.defineProperty(window, 'isSecureContext', { value: false, configurable: true })

    renderAddPage()
    fillForm()

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    const { expenses } = loadExpenses()
    expect(expenses).toHaveLength(1)
    expect(expenses[0]?.id).toBeTruthy()
  })

  // TST-021 — REQ-002 AC1 (the recovery half, DEC-006): after a failed save the
  // typed expense is preserved on the form and a retry succeeds — nothing is lost.
  it('TST-021: after a failed save the typed expense survives a successful retry', () => {
    const realSetItem = Storage.prototype.setItem
    let writes = 0
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      writes += 1
      // The first write fails; the retry's write goes through.
      if (writes === 1) throw new Error('quota exceeded')
      realSetItem.call(this, key, value)
    })

    renderAddPage()
    fillForm()

    // Failed: still on the form, every typed value kept, nothing stored — and the
    // failed write is never persisted.
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
    expect(screen.getByLabelText('Amount')).toHaveValue(42.5)
    expect(screen.getByLabelText('Category')).toHaveValue('Food')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-10')
    expect(screen.getByRole('alert')).toHaveTextContent(/still here/i)
    expect(loadExpenses().expenses).toHaveLength(0)

    // Retry by hand (DEC-006): submit the same values again.
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    // Recovered: back on the dashboard with exactly one expense saved.
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    const { expenses } = loadExpenses()
    expect(expenses).toHaveLength(1)
    expect(expenses[0]).toMatchObject({ amount: 42.5, category: 'Food', date: '2026-11-10' })
  })
})
