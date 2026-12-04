import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import ExpenseForm from '../src/ExpenseForm'

describe('ExpenseForm', () => {
  it('exposes a labelled amount, category and date field', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    expect(screen.getByLabelText('Amount')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(screen.getByLabelText('Date')).toBeInTheDocument()
  })

  it('calls onAdd once with exactly the entered values on submit', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith({ amount: 42.5, category: 'Food', date: '2026-11-10' })
  })

  // Submitting an invalid form must say what is wrong: doing nothing at all is
  // the worst possible answer to a click on Add.
  // TST-018 — REQ-105 (scenario 2): the invalid-input message uses icon + bold text.
  it('shows an icon and bold text on the invalid-input message', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    const alert = screen.getByRole('alert')
    expect(alert.querySelector('[aria-hidden="true"]')?.textContent).toBeTruthy()
    expect(alert.querySelector('strong')?.textContent).toMatch(/amount/i)
  })

  it('reports the first offending field instead of submitting', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be a positive number')
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Date')).not.toHaveAttribute('aria-invalid')
  })

  // TST-011 — REQ-001 scenario 2 / REQ-103: a bad date leaves the form, names the date
  // in an alert and marks the field. The on-screen *malformed*-date path cannot be driven
  // here (`input[type=date]` blanks an unparseable value in jsdom); format rejection is
  // proven at unit level (TST-002, TST-042). The declared `aria-describedby` link and the
  // focus move are not yet implemented in the form — tracked as a REQ-103 gap.
  it('marks the offending field, then clears the message and submits once it is fixed', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Date is required')
    expect(screen.getByLabelText('Date')).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith({ amount: 42.5, category: 'Food', date: '2026-11-10' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
