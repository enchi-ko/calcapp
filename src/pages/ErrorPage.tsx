import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

// The friendly error page for unknown paths and render errors (DES-004 / REQ-004).
// It renders STATIC text only — never `error.message` or a stack (security RVW-015).
export default function ErrorPage() {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = 'Something went wrong — CalcApp'
    headingRef.current?.focus()
    // Restore the title when the page unmounts, so the tab stops saying
    // "something went wrong" once the user has recovered (WCAG 2.4.2).
    return () => {
      document.title = 'CalcApp'
    }
  }, [])

  return (
    <main className="app">
      <h1 tabIndex={-1} ref={headingRef}>
        Something went wrong
      </h1>
      <p>That page doesn&rsquo;t exist, or something broke.</p>
      <Link to="/">Back to the dashboard</Link>
    </main>
  )
}
