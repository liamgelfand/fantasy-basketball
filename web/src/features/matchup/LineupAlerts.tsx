import { Text } from '@mantine/core'
import { IconFirstAidKit } from '@tabler/icons-react'
import type { Matchup } from '../../api/types'
import { Row, Section } from '../../components/Section'
import { ICON } from '../../nav'

const hasLineupFixes = (lineup: Matchup['lineup']) => lineup.swaps.length > 0 || lineup.ir_candidates.length > 0

/** The lineup fixes as rows, to sit inside another Section. */
export function LineupRows({ lineup }: { lineup: Matchup['lineup'] }) {
  if (!hasLineupFixes(lineup)) return null
  return (
    <>
      {lineup.swaps.length > 0 && (
        <Row label={lineup.games_started ? "Today's lineup (games started)" : "Fix today's lineup"}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {lineup.swaps.map((w) => (
              <div key={w.start}>
                Start <b>{w.start}</b>
                {w.replaces ? (
                  <>
                    {' '}
                    in place of {w.replaces}
                    {w.slot && ` (${w.slot})`}
                    {w.why && `: ${w.why}`}
                  </>
                ) : (
                  ' in an open slot'
                )}
                .
              </div>
            ))}
          </div>
        </Row>
      )}
      {lineup.ir_candidates.map((name) => (
        <Row key={name} label="Injured">
          <Text size="sm" className="neg" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <IconFirstAidKit {...ICON} />
            <span>
              <b>{name}</b> is out. Move to IR if your slot is open.
            </span>
          </Text>
        </Row>
      ))}
    </>
  )
}

export function LineupAlerts({ lineup }: { lineup: Matchup['lineup'] }) {
  if (!hasLineupFixes(lineup)) return null
  return (
    <Section title="Lineup">
      <LineupRows lineup={lineup} />
    </Section>
  )
}
