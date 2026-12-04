import { useEffect, useState } from 'react'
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

export default function Home() {
  // Read once on mount. `report` is an immutable load snapshot: its `unreadable`
  // rows are carried forward on every write, and `expenses` is the live list.
  const [report] = useState(() => loadExpenses())
  const [expenses, setExpenses] = useState<Expense[]>(report.expenses)
  const [notice, setNotice] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    const text = noticeText(report)
    if (text === '') return
    // Deliberately injected after mount: a live region rendered with its text
    // already inside it is not reliably announced, so the extra render is intended.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNotice(text)
  }, [report])

  const total = monthTotal(expenses, currentMonth())
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date))

  function handleDelete(id: string | undefined) {
    // A stored row without an id cannot be told apart from another one, so there
    // is nothing safe to delete.
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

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
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      <p>Total: {formatAmount(total)}</p>

      {deleteError !== null && (
        <Message tone="error" role="alert">
          {deleteError}
        </Message>
      )}
      {notice !== '' && (
        <Message tone="info" role="status">
          {notice}
        </Message>
      )}

      {expenses.length === 0 ? (
        <p>{report.skipped > 0 ? 'No readable expenses to show' : 'No expenses yet'}</p>
      ) : (
        <table className="expenses">
          <caption className="visually-hidden">Expenses, newest first</caption>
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
    </main>
  )
}
