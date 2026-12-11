import type { PlannedMove } from '../../api/types'
import { loadDone, saveDone, stepKey, toggled } from './checklist'

const move = { date: '2026-10-26', add_id: 7, drop: 'Bob' } as PlannedMove

function memory(initial?: string) {
  let value = initial ?? null
  return {
    getItem: () => value,
    setItem: (_: string, v: string) => {
      value = v
    },
  }
}

describe('plan checklist', () => {
  it('keys a step by day, add and drop', () => {
    expect(stepKey(move)).toBe('2026-10-26|7|Bob')
    expect(stepKey({ ...move, drop: null, date: null })).toBe('later|7|')
  })

  it('toggles a step on and off', () => {
    const on = toggled({}, 'a', 5)
    expect(on).toEqual({ a: 5 })
    expect(toggled(on, 'a', 6)).toEqual({})
  })

  it('round-trips through storage and forgets ticks older than two weeks', () => {
    const store = memory()
    const day = 24 * 3600 * 1000
    saveDone({ fresh: 100 * day, stale: 1 * day }, store)
    expect(loadDone(store, 100 * day + day)).toEqual({ fresh: 100 * day })
  })

  it('survives unreadable storage', () => {
    expect(loadDone(memory('{nope'))).toEqual({})
  })
})
