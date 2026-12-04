import { render, screen } from '@testing-library/react'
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
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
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

  // TST-015 — DES-004 (UX) / REQ-004 (scenario 2): focus + title, and no raw error text.
  it('TST-015: focuses the heading, names the title, and never shows error details', () => {
    renderAt('/nope')

    const heading = screen.getByRole('heading', { name: /something went wrong/i })
    expect(heading).toHaveFocus()
    expect(document.title).toMatch(/something went wrong/i)
    expect(screen.queryByText(/stack|typeerror|at Object/i)).not.toBeInTheDocument()
  })

  // TST-019 — REQ-004 (scenario 2): a render error shows the same error page.
  it('TST-019: a render error shows the same error page', () => {
    function Boom(): never {
      throw new Error('boom')
    }
    const router = createMemoryRouter(
      [{ path: '/', element: <Boom />, errorElement: <ErrorPage /> }],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument()
  })
})
