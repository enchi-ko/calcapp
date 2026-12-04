import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import ErrorPage from '../src/pages/ErrorPage'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('App', () => {
  // RVW-9 — mount the shared memory-router helper, not the real browser router, so this
  // case exercises the same routes the other page tests do.
  it('shows the CalcApp title on the home page', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('shows the Add Expense heading at /add', () => {
    renderAt('/add')
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
  })

  it.each(['/', '/add'])('offers the Dashboard and Add Expense links on %s', (path) => {
    renderAt(path)
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Add Expense' })).toHaveAttribute('href', '/add')
  })
})

describe('error page (REQ-004 / DES-004)', () => {
  afterEach(() => {
    document.title = ''
  })

  // TST-014 — REQ-004 (scenario 1) / REQ-104 (scenario 2): unknown path → our page.
  it('TST-014: an unknown path shows the friendly error page with a link home', () => {
    renderAt('/nope')

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute('href', '/')
  })

  // TST-015 — DES-004 (UX) / REQ-004 (scenario 2): the heading takes focus and the title names it.
  it('TST-015: focuses the heading and names the title', () => {
    renderAt('/nope')

    const heading = screen.getByRole('heading', { name: /something went wrong/i })
    expect(heading).toHaveFocus()
    expect(document.title).toMatch(/something went wrong/i)
  })

  // RVW-062 / RVW-131 — the alarming title must not outlive the error.
  it('restores the document title after navigating home from the error page', () => {
    renderAt('/nope')
    expect(document.title).toMatch(/something went wrong/i)

    fireEvent.click(screen.getByRole('link', { name: /dashboard/i }))

    expect(document.title).toBe('CalcApp')
  })

  // TST-019 / RVW-066 — the app routes are wired for render errors, and the thrown
  // message and any stack never reach the page (RW-15).
  it('TST-019: the app routes are wired for render errors and never leak the error text', () => {
    expect((routes[0] as { errorElement?: unknown }).errorElement).toBeDefined()

    function Boom(): never {
      throw new Error('boom-secret')
    }
    const router = createMemoryRouter(
      [{ path: '/', element: <Boom />, errorElement: <ErrorPage /> }],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument()
    expect(screen.queryByText(/boom-secret/)).not.toBeInTheDocument()
    expect(screen.queryByText(/stack/i)).not.toBeInTheDocument()
  })
})
