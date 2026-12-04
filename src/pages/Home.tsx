import { useEffect, useState } from 'react'
import { CATEGORIES, filterByCategory, isCategory } from '../expense'
import type { CategoryFilter } from '../expense'
import { formatAmount, monthTotal } from '../money'
import Message from '../Message'
import { loadExpenses, saveExpenses } from '../storage'
import type { Expense, LoadReport } from '../storage'

// "This month" is the current calendar month in local time, matching the dates
// read from the date input.
function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function noticeText(report: LoadReport): string {
  if (report.failed) {
    return "Your saved expenses couldn't be read right now — nothing was changed."
  }
  if (report.skipped > 0) {
    return (
      `${report.skipped} saved ${report.skipped === 1 ? 'entry' : 'entries'} couldn't be read — ` +
      "they're kept, nothing was deleted."
    )
  }
  return ''
}

// What the live region says after a filter change or a delete (REQ-106 AC4).
// It counts the list (all-time); the total line names the month scope.
function filterAnnouncement(filter: CategoryFilter, count: number): string {
  if (filter === 'all') return `Showing all expenses: ${count}`
  if (count === 0) return `No expenses in ${filter}`
  return `Showing ${filter}: ${count} ${count === 1 ? 'expense' : 'expenses'}`
}

export default function Home() {
  // Read once on mount. `report` is an immutable load snapshot: its `unreadable`
  // rows are carried forward on every write, and `expenses` is the live list.
  const [report] = useState(() => loadExpenses())
  const [expenses, setExpenses] = useState<Expense[]>(report.expenses)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  // The category filter is component state: it resets to "All" on each visit and
  // its only source is the <select> below (DES-007 / OQ-003 / RVW-132).
  const [filter, setFilter] = useState<CategoryFilter>('all')
  // ONE permanently-mounted live region (REQ-106 AC4 / RVW-137): its text is
  // updated through state, never mounted with text already inside it, so a screen
  // reader announces every change. `liveIsNotice` styles the load notice.
  const [liveText, setLiveText] = useState('')
  const [liveIsNotice, setLiveIsNotice] = useState(false)

  useEffect(() => {
    const text = noticeText(report)
    if (text === '') return
    // Deliberately set after mount: the region already exists (it is permanent),
    // so this update is announced.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLiveText(text)
    setLiveIsNotice(true)
  }, [report])

  // List-shaping only — `visible` never feeds a write (DES-008 / RVW-133).
  const visible = filterByCategory(expenses, filter)
  const total = monthTotal(visible, currentMonth())
  const newestFirst = [...visible].sort((a, b) => b.date.localeCompare(a.date))

  function announce(text: string) {
    setLiveText(text)
    setLiveIsNotice(false)
  }

  function handleDelete(id: string | undefined) {
    // A stored row without an id cannot be told apart from another one, so there
    // is nothing safe to delete.
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

    // Always delete from the full list, never the filtered view (DES-008 / RVW-133).
    const remaining = expenses.filter((expense) => expense.id !== id)
    // Carry forward rows the read guard could not understand — never drop them.
    const result = saveExpenses(remaining, report.unreadable)

    if (!result.ok) {
      // Keep the row on screen — the delete did not happen.
      setDeleteError(result.message)
      return
    }

    setDeleteError(null)
    setExpenses(remaining)
    // Announce the outcome — including when the delete empties the filtered view
    // (RVW-144). If the store is now empty the filter resets, so the message and
    // the announcement agree (RVW-167).
    if (remaining.length === 0) setFilter('all')
    announce(filterAnnouncement(filter, filterByCategory(remaining, filter).length))
  }

  function handleFilterChange(value: string) {
    // Enforce the DES-006 / RVW-132 invariant in code, not just by convention:
    // the value may only be "all" or one of the known categories (RVW-149).
    const next: CategoryFilter = value === 'all' ? 'all' : isCategory(value) ? value : 'all'
    setFilter(next)
    announce(filterAnnouncement(next, filterByCategory(expenses, next).length))
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>

      <section className="card card--total" aria-label="Total">
        <p className="card-total">
          <span className="card-total__label">Total this month:</span>{' '}
          <span className="card-total__value">{formatAmount(total)}</span>
        </p>
      </section>

      {expenses.length > 0 && (
        <p>
          <label htmlFor="category-filter">Filter by category</label>{' '}
          <select
            id="category-filter"
            value={filter}
            onChange={(event) => handleFilterChange(event.target.value)}
          >
            <option value="all">All</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </p>
      )}

      {deleteError !== null && (
        <Message tone="error" role="alert">
          {deleteError}
        </Message>
      )}

      {/* Permanently mounted: always in the DOM; only its text changes. */}
      <p
        role="status"
        aria-live="polite"
        className={liveText === '' ? 'visually-hidden' : 'alert alert--info'}
      >
        {liveText !== '' && liveIsNotice ? (
          <>
            <span aria-hidden="true">⚠️</span>
            <strong>{liveText}</strong>
          </>
        ) : (
          liveText
        )}
      </p>

      <section className="card" aria-label="Expenses">
      {expenses.length === 0 ? (
        <p>{report.skipped > 0 ? 'No readable expenses to show' : 'No expenses yet'}</p>
      ) : visible.length === 0 ? (
        <p>{filterAnnouncement(filter, 0)}</p>
      ) : (
        <table className="expenses">
          <caption className="visually-hidden">
            Expenses{filter === 'all' ? '' : ` — ${filter}`}, newest first
          </caption>
          <thead>
            <tr>
              <th scope="col">Amount</th>
              <th scope="col">Category</th>
              <th scope="col">Date</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {newestFirst.map((expense) => (
              <tr key={expense.id}>
                <td data-label="Amount">{formatAmount(expense.amount)}</td>
                <td data-label="Category">{expense.category}</td>
                <td data-label="Date">{expense.date}</td>
                <td data-label="Action">
                  <button
                    type="button"
                    aria-label={`Delete ${expense.category} ${formatAmount(expense.amount)} on ${expense.date}`}
                    onClick={() => handleDelete(expense.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      </section>
    </main>
  )
}
