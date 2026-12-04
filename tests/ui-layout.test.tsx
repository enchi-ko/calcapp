import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { saveExpenses } from '../src/storage'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('header bar and cards (REQ-109)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  // TST-064 — REQ-109 AC1/AC2: one banner, same content, on both pages.
  it.each(['/', '/add'])('TST-064: %s renders the header banner with the app name and both links', (path) => {
    renderAt(path)

    const banner = screen.getByRole('banner')
    expect(banner).toHaveTextContent('CalcApp')
    expect(within(banner).getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
    expect(within(banner).getByRole('link', { name: 'Add Expense' })).toBeInTheDocument()
  })

  // TST-064b — the banner is not a heading: each page keeps exactly one <h1>.
  it.each(['/', '/add'])('TST-064b: %s has exactly one h1 and the banner is not it', (path) => {
    renderAt(path)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(within(screen.getByRole('banner')).queryByRole('heading')).not.toBeInTheDocument()
  })

  // TST-065 — REQ-109 AC3: the dashboard groups its content into named cards.
  it('TST-065: the dashboard renders a Total card and an Expenses card', () => {
    saveExpenses([{ id: 'a', amount: 42.5, category: 'Food', date: '2026-11-10' }])

    renderAt('/')

    expect(screen.getByRole('region', { name: 'Total' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Expenses' })).toBeInTheDocument()
  })

  // TST-065b — the add page groups its form in a card.
  it('TST-065b: the add page renders the form inside a card', () => {
    renderAt('/add')

    const card = screen.getByRole('region', { name: 'Add an expense' })
    expect(within(card).getByLabelText('Amount')).toBeInTheDocument()
  })

  // TST-066 — REQ-109 AC4: the links keep their names and destinations.
  it('TST-066: the nav links still point at / and /add, and mark the current page', () => {
    renderAt('/')

    const banner = screen.getByRole('banner')
    expect(within(banner).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/')
    expect(within(banner).getByRole('link', { name: 'Add Expense' })).toHaveAttribute('href', '/add')
    expect(within(banner).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
