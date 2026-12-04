import { createBrowserRouter, Link, Outlet, RouterProvider } from 'react-router'
import Home from './pages/Home'
import AddExpense from './pages/AddExpense'
import ErrorPage from './pages/ErrorPage'
import { routerBasename } from './basename'

function Layout() {
  return (
    <>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/add">Add Expense</Link>
      </nav>
      <Outlet />
    </>
  )
}

// Exported so tests can mount the same routes in a createMemoryRouter.
// eslint-disable-next-line react-refresh/only-export-components
export const routes = [
  {
    element: <Layout />,
    // One mechanism for both unknown paths and render errors (DES-004 / REQ-004).
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/add', element: <AddExpense /> },
    ],
  },
]

// Match the base the app is served under (Vite's `base`, e.g. '/calcapp/' on
// GitHub Pages). Without it the root URL misses every route and shows the error page.
const router = createBrowserRouter(routes, { basename: routerBasename(import.meta.env.BASE_URL) })

export default function App() {
  return <RouterProvider router={router} />
}
