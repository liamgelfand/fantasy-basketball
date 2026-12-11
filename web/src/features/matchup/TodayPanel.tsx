import { Badge, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { useMovePlan } from '../../api/queries'
import type { Matchup, PlannedMove, TodayPlayer } from '../../api/types'
import { longDate, signed } from '../../lib/format'
import { PlayerLink } from '../player/PlayerLink'
import { LineupAlerts } from './LineupAlerts'

const ROLES: { role: TodayPlayer['role']; label: string; color: string }[] = [
  { role: 'starts', label: 'Starting', color: 'teal' },
  { role: 'bench', label: 'Has a game, on the bench', color: 'yellow' },
  { role: 'out', label: "Can't play", color: 'red' },
]

/** Today on the Matchup page: the lineup fixes, who plays, and the plan's moves for today. */
export function TodayPanel({ lineup, today }: Pick<Matchup, 'lineup' | 'today'>) {
  const plan = useMovePlan()
  const moves = plan.data?.moves.filter((m) => m.is_today) ?? []
  return <TodayView lineup={lineup} today={today} moves={moves} gainLabel={plan.data?.gain_label ?? ''} />
}

export function TodayView({
  lineup,
  today,
  moves,
  gainLabel,
}: Pick<Matchup, 'lineup' | 'today'> & { moves: PlannedMove[]; gainLabel: string }) {
  const digits = gainLabel.includes('FPTS') ? 1 : 2
  return (
    <Stack gap="xs">
      <Paper>
        <Group justify="space-between" mb="xs" wrap="wrap">
          <Title order={4}>Today · {longDate(today.date)}</Title>
          <Group gap="xs">
            <Badge variant="light" color={today.games_started ? 'gray' : 'teal'}>
              {today.games_started ? 'Games started' : 'Before tip-off'}
            </Badge>
            {today.opp_starts !== null && (
              <Badge variant="light" color="gray">
                Opponent starts {today.opp_starts}
              </Badge>
            )}
          </Group>
        </Group>
        {today.players.length === 0 ? (
          <Text size="sm" c="dimmed">
            None of your players have a game today.
          </Text>
        ) : (
          <Stack gap="xs">
            {ROLES.map(({ role, label, color }) => {
              const players = today.players.filter((p) => p.role === role)
              if (!players.length) return null
              return (
                <Group key={role} gap="xs" align="baseline">
                  <Badge variant="light" color={color}>
                    {label} · {players.length}
                  </Badge>
                  {players.map((p) => (
                    <Text key={p.id} size="sm">
                      <PlayerLink id={p.id}>{p.name}</PlayerLink>
                      {p.slot && p.slot !== 'BE' && (
                        <Text span c="dimmed">
                          {' '}
                          {p.slot}
                        </Text>
                      )}
                    </Text>
                  ))}
                </Group>
              )
            })}
          </Stack>
        )}
        {today.open_slots.length > 0 && (
          <Text size="sm" mt="xs" c="orange">
            Empty starting {today.open_slots.length === 1 ? 'slot' : 'slots'}: {today.open_slots.join(', ')}. No one on your roster
            can fill {today.open_slots.length === 1 ? 'it' : 'them'} today.
          </Text>
        )}
        {moves.length > 0 && (
          <Stack gap={2} mt="sm">
            <Text size="sm" fw={600}>
              Planned moves for today
            </Text>
            {moves.map((m) => (
              <Text key={m.add_id} size="sm">
                Add <PlayerLink id={m.add_id}>{m.add}</PlayerLink>
                {m.drop ? `, drop ${m.drop}` : ', no drop needed'} ({signed(m.matchup_gain, digits)}
                {m.on_waivers && ', on waivers'})
              </Text>
            ))}
          </Stack>
        )}
      </Paper>
      <LineupAlerts lineup={lineup} />
    </Stack>
  )
}
