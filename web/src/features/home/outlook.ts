import type { Matchup } from '../../api/types'

export type Call = { label: 'Win' | 'Loss' | 'Toss-up'; tone: 'pos' | 'neg' | 'warn' }

/** A category's projected result from your win probability: clear edge either way, or a toss-up. */
export function call(winProb: number): Call {
  if (winProb >= 0.6) return { label: 'Win', tone: 'pos' }
  if (winProb <= 0.4) return { label: 'Loss', tone: 'neg' }
  return { label: 'Toss-up', tone: 'warn' }
}

export interface Alert {
  key: string
  text: string
  tone?: 'neg' | 'warn'
}

/** Today's lineup problems as short one-liners, most actionable first. */
export function lineupAlerts(lineup: Matchup['lineup'], today: Matchup['today']): Alert[] {
  const out: Alert[] = []
  for (const w of lineup.swaps) {
    out.push({
      key: `swap-${w.start}`,
      text: w.replaces ? `Start ${w.start} for ${w.replaces}${w.slot ? ` (${w.slot})` : ''}` : `Start ${w.start} in an open slot`,
      tone: 'warn',
    })
  }
  for (const name of lineup.ir_candidates) out.push({ key: `ir-${name}`, text: `${name} is out: move to IR`, tone: 'neg' })
  if (today.open_slots.length > 0) {
    out.push({
      key: 'open',
      text: `Empty ${today.open_slots.join(', ')} ${today.open_slots.length === 1 ? 'slot' : 'slots'} today`,
      tone: 'warn',
    })
  }
  return out
}
