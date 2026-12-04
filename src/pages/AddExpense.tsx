import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import Message from '../Message'
import { loadExpenses, saveExpenses } from '../storage'
import { newExpenseId } from '../expense'
import type { ExpenseDraft } from '../expense'

const READ_FAILED_MESSAGE =
  "Your saved expenses couldn't be read right now — please try again before adding."

export default function AddExpense() {
  const navigate = useNavigate()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const alertRef = useRef<HTMLParagraphElement>(null)

  // Move focus to the message when it appears (the approved preview commits to
  // this), so keyboard/zoom users get the cue too, not only screen-reader users.
  // `attempt` in the key remounts the alert on a repeat so it is re-announced.
  useEffect(() => {
    if (saveError !== null) alertRef.current?.focus()
  }, [saveError, attempt])

  function fail(message: string) {
    setSaveError(message)
    setAttempt((n) => n + 1)
  }

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const report = loadExpenses()

    // A read that failed may be hiding rows we cannot see: never write over it,
    // or we would destroy them without a signal (REQ-101).
    if (report.failed) {
      fail(READ_FAILED_MESSAGE)
      return
    }

    const expense = { ...draft, id: newExpenseId() }
    // Carry forward rows the read guard could not understand — never drop them.
    const result = saveExpenses([...report.expenses, expense], report.unreadable)

    if (!result.ok) {
      // DEC-006: stay on the form, keep the typed values, and say so.
      fail(result.message)
      return
    }

    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      {saveError !== null && (
        <Message tone="error" role="alert" tabIndex={-1} ref={alertRef} key={attempt}>
          {saveError}
        </Message>
      )}
      <section className="card" aria-label="Add an expense">
        <ExpenseForm onAdd={handleAdd} />
      </section>
    </main>
  )
}
