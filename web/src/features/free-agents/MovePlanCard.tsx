import { Badge, Box, Checkbox, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { IconInfoCircle } from '@tabler/icons-react'
import { useState } from 'react'
import { useMovePlan } from '../../api/queries'
import type { MovePlan, PlannedMove } from '../../api/types'
import { QueryState } from '../../components/QueryState'
import { longDate, pct, signed } from '../../lib/format'
import { PlayerLink } from '../player/PlayerLink'
import classes from './MovePlanCard.module.css'
import { loadDone, saveDone, stepKey, toggled, type Done } from './checklist'

export function MovePlanCard({ isPoints }: { isPoints: boolean }) {
  const plan = useMovePlan()
  return (
    <QueryState query={plan} loadingLabel="Planning add/drops day by day…">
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
  return (
    <Paper>
      <Group justify="space-between" mb="xs" wrap="wrap" gap="xs">
        <Title order={4}>Add/drop plan by day</Title>
        <Group gap="xs">
          {plan.weekly_add_limit !== null &&
            (plan.adds_used_this_week !== null ? (
              <Badge variant="light" color={plan.capped ? 'yellow' : 'gray'}>
                {plan.adds_used_this_week} of {plan.weekly_add_limit} adds used this week
              </Badge>
            ) : (
              <Badge variant="light" color="yellow">
                Limit {plan.weekly_add_limit} adds/week · couldn't read adds used
              </Badge>
            ))}
          {plan.moves.length > 0 && (
            <Badge variant="light" color="teal">
              {signed(plan.total_gain, digits)} · {pct(plan.win_prob_before)} → {pct(plan.win_prob_after)} to win
            </Badge>
          )}
        </Group>
      </Group>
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
              <Box component="li" key={`${key}-${i}`} className={classes.step} opacity={isDone ? 0.55 : 1}>
                <Group gap="sm" wrap="nowrap" align="flex-start">
                  <Checkbox
                    mt={2}
                    checked={isDone}
                    onChange={() => tick(key)}
                    aria-label={`Done: step ${i + 1}`}
                  />
                  <Stack gap={0}>
                    <Group gap={6} wrap="wrap">
                      <Text fw={600} size="sm" className={classes.num}>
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
                        <Badge size="sm" variant="light" color="yellow" title="A claim that processes later, not an instant add">
                          Waivers
                        </Badge>
                      )}
                      {m.fills.length > 0 && (
                        <Badge size="sm" variant="light">
                          fills empty {m.fills.join('/')}
                        </Badge>
                      )}
                      <Badge size="sm" variant="light" color="teal">
                        {signed(m.matchup_gain, digits)} {plan.gain_label.replace(/ gain$/, '')}
                      </Badge>
                    </Group>
                    {m.notes.map((n) => (
                      <Text key={n} size="xs" c="dimmed">
                        {n}
                      </Text>
                    ))}
                  </Stack>
                </Group>
              </Box>
            )
          })}
        </Box>
      )}
      {plan.notes.map((n) => (
        <Group key={n} gap={4} mt="xs" wrap="nowrap" align="flex-start">
          <IconInfoCircle size={14} color="var(--mantine-color-dimmed)" />
          <Text size="xs" c="dimmed">
            {n}
          </Text>
        </Group>
      ))}
    </Paper>
  )
}
