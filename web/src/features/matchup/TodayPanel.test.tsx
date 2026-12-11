import { screen } from '@testing-library/react'
import type { Matchup, PlannedMove } from '../../api/types'
import { renderWithTheme } from '../../test/render'
import { PlayerDrawerContext } from '../player/usePlayerDrawer'
import { TodayView } from './TodayPanel'

const today: Matchup['today'] = {
  date: '2026-10-26',
  games_started: false,
  players: [
    { id: 1, name: 'Ann Guard', status: 'ACTIVE', slot: 'PG', role: 'starts' },
    { id: 2, name: 'Cy Bench', status: 'ACTIVE', slot: 'BE', role: 'bench' },
    { id: 3, name: 'Di Hurt', status: 'OUT', slot: 'UT', role: 'out' },
  ],
  open_slots: ['SF'],
  opp_starts: 9,
  opp_open_slots: 1,
}
const lineup: Matchup['lineup'] = {
  date: '2026-10-26',
  games_started: false,
  swaps: [{ start: 'Cy Bench', replaces: 'Ed Idle', slot: 'C', why: 'no game' }],
  ir_candidates: [],
}
const move = {
  is_today: true,
  add_id: 9,
  add: 'SF Today',
  drop: null,
  matchup_gain: 0.4,
  on_waivers: false,
} as PlannedMove

function view(props: Partial<Parameters<typeof TodayView>[0]> = {}) {
  return renderWithTheme(
    <PlayerDrawerContext.Provider value={{ open: () => {} }}>
      <TodayView lineup={lineup} today={today} moves={[move]} gainLabel="Exp cats gain" {...props} />
    </PlayerDrawerContext.Provider>,
  )
}

describe('TodayView', () => {
  it('groups the players, flags empty slots and shows the lineup swap with its position', () => {
    view()
    expect(screen.getByText(/Starting · 1/)).toBeInTheDocument()
    expect(screen.getByText(/Has a game, on the bench · 1/)).toBeInTheDocument()
    expect(screen.getByText(/Can't play · 1/)).toBeInTheDocument()
    expect(screen.getByText(/Empty starting slot: SF/)).toBeInTheDocument()
    expect(screen.getByText('Opponent starts 9')).toBeInTheDocument()
    expect(screen.getByText(/in place of Ed Idle \(C\): no game/)).toBeInTheDocument()
    expect(screen.getByText('SF Today')).toBeInTheDocument()
    expect(screen.getByText(/no drop needed/)).toBeInTheDocument()
  })

  it('says so when nobody plays, and has no moves section without planned moves', () => {
    view({ lineup: { ...lineup, swaps: [] }, today: { ...today, players: [], open_slots: [] }, moves: [] })
    expect(screen.getByText('None of your players have a game today.')).toBeInTheDocument()
    expect(screen.queryByText('Planned moves for today')).not.toBeInTheDocument()
  })
})
