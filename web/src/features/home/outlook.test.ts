import type { Matchup } from '../../api/types'
import { call, lineupAlerts } from './outlook'

const today = { open_slots: [] } as unknown as Matchup['today']
const lineup = (over: Partial<Matchup['lineup']> = {}): Matchup['lineup'] => ({
  date: '2026-10-26',
  games_started: false,
  swaps: [],
  ir_candidates: [],
  ...over,
})

describe('call', () => {
  it('calls clear edges and leaves the middle a toss-up', () => {
    expect(call(0.8).label).toBe('Win')
    expect(call(0.6).label).toBe('Win')
    expect(call(0.5).label).toBe('Toss-up')
    expect(call(0.4).label).toBe('Loss')
    expect(call(0.1).tone).toBe('neg')
  })
})

describe('lineupAlerts', () => {
  it('is empty when the lineup is set', () => {
    expect(lineupAlerts(lineup(), today)).toEqual([])
  })

  it('turns swaps, injured players and open slots into one-liners', () => {
    const alerts = lineupAlerts(
      lineup({
        swaps: [
          { start: 'Cy Bench', replaces: 'Ed Idle', slot: 'C', why: null },
          { start: 'Fay Wing', replaces: null, slot: null, why: null },
        ],
        ir_candidates: ['Di Hurt'],
      }),
      { ...today, open_slots: ['SF', 'UT'] },
    )
    expect(alerts.map((a) => a.text)).toEqual([
      'Start Cy Bench for Ed Idle (C)',
      'Start Fay Wing in an open slot',
      'Di Hurt is out: move to IR',
      'Empty SF, UT slots today',
    ])
  })
})
