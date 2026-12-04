import type { ComponentProps, ReactNode } from 'react'

type Props = {
  tone: 'error' | 'info'
  role: 'alert' | 'status'
  children: ReactNode
} & Omit<ComponentProps<'p'>, 'role' | 'className'>

// One message primitive for every surface (failed save, invalid input, skipped
// notice): an aria-hidden icon + bold text + colour, so status is never conveyed
// by colour alone (REQ-105). A single definition keeps the three surfaces identical.
export default function Message({ tone, role, children, ...rest }: Props) {
  return (
    <p className={`alert alert--${tone}`} role={role} {...rest}>
      <span aria-hidden="true">{tone === 'error' ? '⚠️' : 'ℹ️'}</span>
      <strong>{children}</strong>
    </p>
  )
}
