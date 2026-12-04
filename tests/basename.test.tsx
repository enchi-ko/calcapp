import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { routerBasename } from '../src/basename'

function renderAt(path: string, basename?: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [path],
    ...(basename ? { basename } : {}),
  })
  return render(<RouterProvider router={router} />)
}

describe('routerBasename', () => {
  // Local dev, tests and preview serve the app at the root.
  it('maps the local base "/" to no basename', () => {
    expect(routerBasename('/')).toBeUndefined()
  })

  // GitHub Pages serves the project site under /<repo>/.
  it('maps the GitHub Pages base "/calcapp/" to "/calcapp"', () => {
    expect(routerBasename('/calcapp/')).toBe('/calcapp')
  })

  it('leaves a base with no trailing slash alone', () => {
    expect(routerBasename('/calcapp')).toBe('/calcapp')
  })
})

describe('serving the app under a sub-path (GitHub Pages /calcapp/)', () => {
  // Root cause of the deployed "Something went wrong": the app is served at
  // /calcapp/ but the router only knows the routes "/" and "/add", so the root
  // URL misses every route and the errorElement renders.
  it('without a basename, the deployed root /calcapp/ wrongly shows the error page', () => {
    renderAt('/calcapp/')
    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument()
  })

  // The fix: tell the router the base it is served under.
  it('with the basename, the deployed root /calcapp/ shows the dashboard', () => {
    renderAt('/calcapp/', '/calcapp')
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('with the basename, a deep link under the base still resolves', () => {
    renderAt('/calcapp/add', '/calcapp')
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
  })
})
