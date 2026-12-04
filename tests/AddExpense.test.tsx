import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses } from '../src/storage'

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

describe('add expense flow', () => {
  beforeEach(() => {
    // Freeze the clock so the dashboard total is for the month of 2026-11-10.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('stores the submitted expense once, returns to the dashboard and shows it in the list', () => {
    renderAddPage()

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()

    const { expenses } = loadExpenses()
    expect(expenses).toHaveLength(1)
    expect(expenses[0]).toEqual({
      id: expect.any(String),
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
    })

    // RVW-10 — the other half of the flow: the new expense is visible and counted.
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('42.50 €')
    expect(items[0]).toHaveTextContent('Food')
    expect(items[0]).toHaveTextContent('2026-11-10')
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
  })

  // TST-010 — REQ-002 scenario 1 / REQ-103: a failed save keeps the entry and says so.
  it('TST-010: keeps the entry and shows a message when the save fails', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    renderAddPage()
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    // Still on the add page, the typed value is kept, and a message is shown.
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
    expect(screen.getByLabelText('Amount')).toHaveValue(42.5)
    expect(screen.getByRole('alert')).toHaveTextContent(/save/i)

    setItem.mockRestore()
  })
})
