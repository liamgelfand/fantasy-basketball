import { BarChart } from '@mantine/charts'
import { Text } from '@mantine/core'
import { useMemo } from 'react'
import { useMeta, useRoster } from '../../api/queries'
import type { PlayerRow, Roster } from '../../api/types'
import { Disclosure } from '../../components/Disclosure'
import { DataTable, type Column } from '../../components/DataTable'
import { PageHeader } from '../../components/PageHeader'
import { nameColumn, numberColumn, statColumns, valueColumn } from '../../components/playerColumns'
import { QueryState } from '../../components/QueryState'
import { Section } from '../../components/Section'
import { signed } from '../../lib/format'
import { ME_COLOR } from '../../theme'

export function RosterPage() {
  const roster = useRoster()
  const meta = useMeta()
  return <QueryState query={roster}>{(r) => <RosterView roster={r} isPoints={!!meta.data?.is_points} />}</QueryState>
}

function RosterView({ roster, isPoints }: { roster: Roster; isPoints: boolean }) {
  const columns = useMemo<Column<PlayerRow>[]>(
    () => [
      {
        key: 'slot',
        label: 'Slot',
        sortValue: (p) => p.lineup_slot ?? '',
        render: (p) => (
          <Text span size="xs" fw={500} c={p.lineup_slot === 'BE' || p.lineup_slot === 'IR' ? 'dimmed' : undefined}>
            {p.lineup_slot ?? '-'}
          </Text>
        ),
      },
      nameColumn(),
      valueColumn(),
      numberColumn('games_left', 'G left', (p) => p.games_left),
      numberColumn('ros_games', 'ROS G', (p) => p.ros_games),
      numberColumn('gp', 'GP', (p) => p.gp),
      numberColumn('min', 'MIN', (p) => p.minutes, 1),
      ...statColumns<PlayerRow>(roster.stats),
    ],
    [roster.stats],
  )

  const metric = isPoints ? 'FPTS/g' : 'Value'
  const chartData = [...roster.players]
    .map((p) => ({ player: p.name, [metric]: isPoints ? p.fpts : p.value }))
    .sort((a, b) => (b[metric] as number) - (a[metric] as number))

  return (
    <>
      <PageHeader
        title="Roster"
        subtitle={
          <>
            {roster.team.name} · {roster.team.record}
            {roster.weakest.length > 0 && (
              <>
                {' · Weakest: '}
                {roster.weakest.map((w, i) => (
                  <span key={w.name} title={w.reasons.join(' ') || undefined}>
                    {i > 0 && ', '}
                    {w.name} <span className="neg">{signed(w.value)}</span>
                  </span>
                ))}
              </>
            )}
          </>
        }
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Section title="Players" meta={`${roster.players.length} on the roster`} flush>
          <DataTable
            rows={roster.players}
            columns={columns}
            rowKey={(p) => p.id}
            minWidth={900}
            maxHeight={640}
            emptyLabel="No players on this roster."
          />
        </Section>
        <Disclosure
          title={isPoints ? 'Fantasy points per game' : 'Player value'}
          meta={isPoints ? 'Per-game production in your scoring' : 'Per-game z-score total vs every rostered player'}
        >
          <BarChart
            h={Math.max(240, chartData.length * 28)}
            data={chartData}
            dataKey="player"
            orientation="vertical"
            series={[{ name: metric, color: ME_COLOR }]}
            getBarColor={(v) => (v >= 0 ? ME_COLOR : 'var(--fbb-bad-fill)')}
            yAxisProps={{ width: 140 }}
            gridAxis="x"
            tickLine="none"
            valueFormatter={(v) => v.toFixed(1)}
            barProps={{ radius: 3 }}
          />
        </Disclosure>
      </div>
    </>
  )
}
