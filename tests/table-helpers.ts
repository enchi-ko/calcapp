import { screen, within } from '@testing-library/react'

// The expense rows of the dashboard table: every row that carries no header cell,
// so a future header or footer row cannot silently shift the count.
export function bodyRows(): HTMLElement[] {
  return within(screen.getByRole('table'))
    .getAllByRole('row')
    .filter((row) => row.querySelector('th') === null)
}

// The Delete button of the row whose category matches — its accessible name is
// unique per row ("Delete <category> <amount> on <date>").
export function deleteButtonFor(category: string) {
  return screen.getByRole('button', { name: new RegExp(`^Delete ${category} `) })
}
