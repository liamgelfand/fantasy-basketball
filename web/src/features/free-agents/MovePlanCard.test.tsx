import { fireEvent, screen } from '@testing-library/react'
import type { MovePlan } from '../../api/types'
import { renderWithTheme } from '../../test/render'
import { PlayerDrawerContext } from '../player/usePlayerDrawer'
import { PlanView } from './MovePlanCard'

const plan: MovePlan = {
  gain_label: 'Exp cats gain',
  moves: [
    {
      date: '2026-10-26', is_today: true, add_id: 1, add: 'SF Today', add_positions: ['SF'], on_waivers: false,
      drop: null, fills: ['SF'], matchup_gain: 0.4, win_prob_after: 0.6, notes: ['Fills the empty SF slot.'],
    },
    {
      date: '2026-10-27', is_today: false, add_id: 2, add: 'SF Later', add_positions: ['SF'], on_waivers: true,
      drop: 'Bob', fills: [], matchup_gain: 0.2, win_prob_after: 0.65, notes: [],
    },
  ],
  total_gain: 0.6, win_prob_before: 0.5, win_prob_after: 0.65, weekly_add_limit: null, adds_used_this_week: null,
  adds_left: null, capped: false, notes: [],
}

function renderPlan() {
  return renderWithTheme(
    <PlayerDrawerContext.Provider value={{ open: () => {} }}>
      <PlanView plan={plan} isPoints={false} />
    </PlayerDrawerContext.Provider>,
  )
}

describe('PlanView', () => {
  beforeEach(() => localStorage.clear())

  it('is a numbered checklist in plan order', async () => {
    renderPlan()
    fireEvent.click(screen.getByRole('button', { name: /Add\/drop plan by day/ }))
    const items = await screen.findAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('1.')
    expect(items[0]).toHaveTextContent('SF Today')
    expect(items[1]).toHaveTextContent('2.')
    expect(items[1]).toHaveTextContent('drop Bob')
    expect(items[1]).toHaveTextContent('Waivers')
    expect(screen.getAllByRole('checkbox')).toHaveLength(2)
  })

  it('remembers which steps are done', () => {
    const { unmount } = renderPlan()
    fireEvent.click(screen.getByLabelText('Done: step 1'))
    expect(screen.getByLabelText('Done: step 1')).toBeChecked()
    unmount()
    renderPlan()
    expect(screen.getByLabelText('Done: step 1')).toBeChecked()
    expect(screen.getByLabelText('Done: step 2')).not.toBeChecked()
  })
})
