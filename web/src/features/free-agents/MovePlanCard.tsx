import { Box, Checkbox, Text } from '@mantine/core'
import { useState } from 'react'
import { useMovePlan } from '../../api/queries'
import type { MovePlan, PlannedMove } from '../../api/types'
import { QueryState } from '../../components/QueryState'
import { Disclosure } from '../../components/Disclosure'
import { longDate, pct, signed } from '../../lib/format'
import { PlayerLink } from '../player/PlayerLink'
import classes from './MovePlanCard.module.css'
import { loadDone, saveDone, stepKey, toggled, type Done } from './checklist'

export function MovePlanCard({ isPoints }: { isPoints: boolean }) {
  const plan = useMovePlan()
  return (
    <QueryState query={plan} loadingLabel="Planning add/drops day by day" rows={3}>
      {(p) => <PlanView plan={p} isPoints={isPoints} />}
    </QueryState>
  )
}

function dayLabel(m: PlannedMove): string {
  if (m.is_today) return 'Today'
  return m.date ? longDate(m.date) : 'Later'
}

export function PlanView({ plan, isPoints }: { plan: MovePlan; isPoints: boolean }) {
  const digits = isPoints ? 1 : 2
  const [done, setDone] = useState<Done>(() => loadDone())
  const tick = (key: string) => {
    const next = toggled(done, key)
    setDone(next)
    saveDone(next)
  }

  const summary = (
    <>
      {plan.weekly_add_limit !== null &&
        (plan.adds_used_this_week !== null ? (
          <span className={plan.capped ? 'warn' : undefined}>
            {plan.adds_used_this_week} of {plan.weekly_add_limit} adds used this week
          </span>
        ) : (
          <span className="warn">Limit {plan.weekly_add_limit} adds/week, couldn't read adds used</span>
        ))}
      {plan.moves.length > 0 && (
        <span>
          <span className="pos">{signed(plan.total_gain, digits)}</span> · win odds {pct(plan.win_prob_before)} to{' '}
          {pct(plan.win_prob_after)}
        </span>
      )}
    </>
  )

  return (
    <Disclosure title="Add/drop plan by day" meta={summary}>
      {plan.moves.length === 0 ? (
        <Text size="sm" c="dimmed">
          No add/drop improves this matchup enough to recommend.
        </Text>
      ) : (
        <Box component="ol" className={classes.steps}>
          {plan.moves.map((m, i) => {
            const key = stepKey(m)
            const isDone = key in done
            return (
              <Box component="li" key={`${key}-${i}`} className={classes.step} opacity={isDone ? 0.5 : 1}>
                <Checkbox checked={isDone} onChange={() => tick(key)} aria-label={`Done: step ${i + 1}`} mt={2} />
                <div className={classes.stepBody}>
                  <div className={classes.line}>
                    <Text fw={500} size="sm" className={classes.num}>
                      {i + 1}. {dayLabel(m)}:
                    </Text>
                    <Text size="sm" td={isDone ? 'line-through' : undefined}>
                      add <PlayerLink id={m.add_id}>{m.add}</PlayerLink> ({m.add_positions.join('/')})
                      {m.drop ? (
                        <>
                          , drop <b>{m.drop}</b>
                        </>
                      ) : (
                        ', no drop needed'
                      )}
                    </Text>
                    {m.on_waivers && (
                      <span className="warn" style={{ fontSize: 12 }} title="A claim that processes later, not an instant add">
                        Waivers
                      </span>
                    )}
                    {m.fills.length > 0 && (
                      <Text span size="xs" c="dimmed">
                        fills empty {m.fills.join('/')}
                      </Text>
                    )}
                    <span className={`pos ${classes.gain}`}>
                      {signed(m.matchup_gain, digits)} {plan.gain_label.replace(/ gain$/, '')}
                    </span>
                  </div>
                  {m.notes.map((n) => (
                    <Text key={n} size="xs" c="dimmed">
                      {n}
                    </Text>
                  ))}
                </div>
              </Box>
            )
          })}
        </Box>
      )}
      {plan.notes.map((n) => (
        <Text key={n} size="xs" c="dimmed" mt="sm">
          {n}
        </Text>
      ))}
    </Disclosure>
  )
}
