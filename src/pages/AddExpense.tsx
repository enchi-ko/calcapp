import { useState } from 'react'
import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { loadExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

export default function AddExpense() {
  const navigate = useNavigate()
  const [saveError, setSaveError] = useState<string | null>(null)

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const expense = { ...draft, id: crypto.randomUUID() }
    const result = saveExpenses([...loadExpenses().expenses, expense])

    if (!result.ok) {
      // DEC-006: stay on the form, keep the typed values, and say so — the user
      // retries by hand. Nothing is held in memory or auto-retried.
      setSaveError(result.message)
      return
    }

    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      {saveError !== null && <p role="alert">{saveError}</p>}
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
