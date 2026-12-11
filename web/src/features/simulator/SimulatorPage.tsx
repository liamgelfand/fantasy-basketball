import { Alert, Button, MultiSelect, TagsInput, Text } from '@mantine/core'
import { IconFlask } from '@tabler/icons-react'
import { useState } from 'react'
import { useFreeAgents, useMeta, useRoster, useSimulate } from '../../api/queries'
import type { MoveResult } from '../../api/types'
import { Delta } from '../../components/Delta'
import { DeltaBars } from '../../components/DeltaBars'
import { KpiStrip, type Kpi } from '../../components/KpiStrip'
import { PageHeader } from '../../components/PageHeader'
import { Section } from '../../components/Section'
import { longDate, pct, signed, signedPct } from '../../lib/format'
import { ICON } from '../../nav'
import classes from './SimulatorPage.module.css'
import { moveVerdict } from './verdict'

export function SimulatorPage() {
  const [add, setAdd] = useState<string[]>([])
  const [drop, setDrop] = useState<string[]>([])
  const freeAgents = useFreeAgents(null, true)
  const roster = useRoster()
  const meta = useMeta()
  const simulate = useSimulate()

  return (
    <>
      <PageHeader title="Move simulator" subtitle="Re-projects this matchup, lineup-aware, after the moves you pick" />
      <div className={classes.layout}>
        <Section title="Moves">
          <div className={classes.form}>
            <TagsInput
              label="Add"
              description="Pick free agents, or type any player's name and press Enter"
              placeholder="e.g. a hot streamer"
              data={freeAgents.data?.rows.map((r) => r.name) ?? []}
              value={add}
              onChange={setAdd}
              clearable
            />
            <MultiSelect
              label="Drop"
              description="Players from your roster"
              placeholder="Who goes?"
              data={roster.data?.players.map((p) => p.name) ?? []}
              value={drop}
              onChange={setDrop}
              searchable
              clearable
            />
            <Button
              leftSection={<IconFlask {...ICON} />}
              disabled={!add.length && !drop.length}
              loading={simulate.isPending}
              onClick={() => simulate.mutate({ add, drop })}
            >
              Simulate
            </Button>
          </div>
        </Section>
        <div className={classes.result}>
          {simulate.isError && (
            <Alert color="red" variant="light" title="Couldn't simulate">
              {simulate.error.message}
            </Alert>
          )}
          {simulate.data ? (
            <SimulationResult res={simulate.data} isPoints={!!meta.data?.is_points} />
          ) : (
            !simulate.isError && (
              <Section title="Result">
                <Text size="sm" c="dimmed">
                  Pick who to add and who to drop, then simulate. The verdict, win odds and category changes show up here.
                </Text>
              </Section>
            )
          )}
        </div>
      </div>
    </>
  )
}

function SimulationResult({ res, isPoints }: { res: MoveResult; isPoints: boolean }) {
  const winDelta = res.win_prob_after - res.win_prob_before
  const deltas = Object.entries(res.category_deltas).map(([stat, value]) => ({ stat, value }))
  const verdict = moveVerdict(res, isPoints)

  const kpis: Kpi[] = [
    {
      label: 'Win probability',
      value: pct(res.win_prob_after),
      sub: <Delta value={winDelta}>{signedPct(winDelta)}</Delta>,
      hero: true,
    },
    isPoints
      ? { label: 'Projected FPTS', value: signed(res.projected_delta.FPTS ?? 0) }
      : {
          label: 'Expected cats won',
          value: res.expected_wins_after.toFixed(2),
          sub: <Delta value={res.matchup_gain}>{signed(res.matchup_gain, 2)}</Delta>,
        },
    { label: 'Starts this matchup', value: signed(res.games_delta, 0) },
    { label: 'Season value', value: signed(res.season_value_delta) },
  ]

  return (
    <>
      <div>
        <Text fw={600} fz={16}>
          {verdict.title}
        </Text>
        <Text c="dimmed" size="sm">
          {verdict.reason}
        </Text>
        {res.on_date && (
          <Text c="dimmed" size="xs" mt={2}>
            Counted from {longDate(res.on_date)}, the same day the Free agents board uses for this move.
          </Text>
        )}
      </div>
      <KpiStrip items={kpis} />
      {res.notes.map((n) => (
        <Alert key={n} color="yellow" variant="light">
          {n}
        </Alert>
      ))}
      {!isPoints && (
        <Section title="Category win odds change">
          <DeltaBars rows={deltas} format={(v) => signedPct(v)} />
        </Section>
      )}
    </>
  )
}
