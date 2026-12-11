import { Text } from '@mantine/core'
import { useMovePlan } from '../../api/queries'
import type { Matchup, PlannedMove, TodayPlayer } from '../../api/types'
import { Row, Section } from '../../components/Section'
import { longDate, signed } from '../../lib/format'
import { PlayerLink } from '../player/PlayerLink'
import { LineupRows } from './LineupAlerts'

const ROLES: { role: TodayPlayer['role']; label: string }[] = [
  { role: 'starts', label: 'Starting' },
  { role: 'bench', label: 'Has a game, on the bench' },
  { role: 'out', label: "Can't play" },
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
    <Section
      title="Today"
      meta={longDate(today.date)}
      right={
        <>
          <span>{today.games_started ? 'Games started' : 'Before tip-off'}</span>
          {today.opp_starts !== null && <span>Opponent starts {today.opp_starts}</span>}
        </>
      }
    >
      <LineupRows lineup={lineup} />
      {today.players.length === 0 ? (
        <Row>
          <Text size="sm" c="dimmed">
            None of your players have a game today.
          </Text>
        </Row>
      ) : (
        ROLES.map(({ role, label }) => {
          const players = today.players.filter((p) => p.role === role)
          if (!players.length) return null
          return (
            <Row key={role} label={`${label} · ${players.length}`}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px' }}>
                {players.map((p) => (
                  <Text key={p.id} size="sm" component="span">
                    <PlayerLink id={p.id}>{p.name}</PlayerLink>
                    {p.slot && p.slot !== 'BE' && (
                      <Text span size="xs" c="dimmed">
                        {' '}
                        {p.slot}
                      </Text>
                    )}
                  </Text>
                ))}
              </div>
            </Row>
          )
        })
      )}
      {today.open_slots.length > 0 && (
        <Row label="Open">
          <Text size="sm" className="warn">
            Empty starting {today.open_slots.length === 1 ? 'slot' : 'slots'}: {today.open_slots.join(', ')}. No one on your roster
            can fill {today.open_slots.length === 1 ? 'it' : 'them'} today.
          </Text>
        </Row>
      )}
      {moves.length > 0 && (
        <Row label="Planned moves for today">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {moves.map((m) => (
              <Text key={m.add_id} size="sm">
                Add <PlayerLink id={m.add_id}>{m.add}</PlayerLink>
                {m.drop ? `, drop ${m.drop}` : ', no drop needed'} ({signed(m.matchup_gain, digits)}
                {m.on_waivers && ', on waivers'})
              </Text>
            ))}
          </div>
        </Row>
      )}
    </Section>
  )
}
