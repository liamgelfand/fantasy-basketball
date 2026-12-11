import { fireEvent, screen } from '@testing-library/react'
import { renderWithTheme } from '../test/render'
import { NotesEditor } from './LeagueNotes'

describe('NotesEditor', () => {
  it('saves only once the text changed', () => {
    const onSave = vi.fn()
    renderWithTheme(<NotesEditor saved="Punt TO." saving={false} error={null} onSave={onSave} />)
    const save = screen.getByRole('button', { name: 'Save notes' })
    expect(save).toBeDisabled()

    fireEvent.change(screen.getByLabelText('League notes'), { target: { value: 'Punt TO and FT%.' } })
    expect(save).toBeEnabled()
    fireEvent.click(save)
    expect(onSave).toHaveBeenCalledWith('Punt TO and FT%.')
  })

  it('shows a server error', () => {
    renderWithTheme(<NotesEditor saved="" saving={false} error="Notes are limited" onSave={() => {}} />)
    expect(screen.getByText('Notes are limited')).toBeInTheDocument()
  })
})
