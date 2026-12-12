import { ScatterChart } from '@mantine/charts'
import { Paper, SegmentedControl, Switch, Text } from '@mantine/core'
import { IconAlertCircle } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { useFreeAgents, useMeta } from '../../api/queries'
import type { FreeAgentBoard, FreeAgentRow, Position } from '../../api/types'
import { DataTable, type Column } from '../../components/DataTable'
import { Delta } from '../../components/Delta'
import { Disclosure } from '../../components/Disclosure'
import { nameColumn, numberColumn, valueColumn } from '../../components/playerColumns'
import { QueryState } from '../../components/QueryState'
import { Row, Section } from '../../components/Section'
import { StatusBadge } from '../../components/StatusBadge'
import { pct, shortDate, signed } from '../../lib/format'
import { PlayerLink } from '../player/PlayerLink'
import classes from './FreeAgentsPage.module.css'
import { MovePlanCard } from './MovePlanCard'

const POSITIONS = ['All', 'PG', 'SG', 'SF', 'PF', 'C', 'G', 'F'] as const

const OUTLOOKS: Record<NonNullable<FreeAgentRow['outlook']>, { label: string; tone?: string; hint: string }> = {
  streamer: { label: 'Streamer', tone: 'warn', hint: 'Helps this matchup only' },
  stash: { label: 'Stash', hint: 'Long-term value, low impact this matchup' },
  both: { label: 'Now + later', tone: 'pos', hint: 'Helps this matchup and long term' },
}

function OutlookText({ row }: { row: FreeAgentRow }) {
  if (!row.outlook) return null
  const o = OUTLOOKS[row.outlook]
  return (
    <span className={o.tone} style={{ fontSize: 12, fontWeight: 500 }} title={[o.hint, ...row.notes].join(' ')}>
      {o.label}
    </span>
  )
}

/** The free-agent board: the table is the page; the plan, top picks and chart sit behind toggles. */
export function FreeAgentsPanel() {
  const [position, setPosition] = useState<(typeof POSITIONS)[number]>('All')
  const [includeInjured, setIncludeInjured] = useState(false)
  const board = useFreeAgents(position === 'All' ? null : (position as Position), includeInjured)
  const meta = useMeta()
  const isPoints = !!meta.data?.is_points

  return (
    <>
      <div className={classes.stack}>
        <MovePlanCard isPoints={isPoints} />
        <div className={classes.filters}>
          <SegmentedControl value={position} onChange={(v) => setPosition(v as typeof position)} data={[...POSITIONS]} />
          <Switch
            label="Include injured players"
            checked={includeInjured}
            onChange={(e) => setIncludeInjured(e.currentTarget.checked)}
          />
        </div>
        <QueryState query={board} rows={8} loadingLabel={`Scoring ${position === 'All' ? '' : `${position} `}free agents`}>
          {(b) => <BoardView board={b} isPoints={isPoints} />}
        </QueryState>
      </div>
    </>
  )
}

function BoardView({ board, isPoints }: { board: FreeAgentBoard; isPoints: boolean }) {
  const digits = isPoints ? 1 : 2
  const columns = useMemo<Column<FreeAgentRow>[]>(
    () => [
      nameColumn(),
      {
        key: 'gain',
        label: board.gain_label,
        align: 'right',
        sortValue: (r) => r.matchup_gain,
        render: (r) => (
          <span className={r.matchup_gain > 0 ? 'pos' : undefined} style={{ fontWeight: 500 }}>
            {signed(r.matchup_gain, digits)}
          </span>
        ),
      },
      {
        key: 'win',
        label: 'Win % after',
        align: 'right',
        sortValue: (r) => r.win_prob_after,
        render: (r) => pct(r.win_prob_after),
      },
      {
        key: 'drop',
        label: 'Best drop',
        sortValue: (r) => r.best_drop ?? '',
        render: (r) => r.best_drop ?? <Text span size="sm" c="dimmed">Open spot</Text>,
      },
      {
        key: 'add_date',
        label: 'Add on',
        sortValue: (r) => r.add_date ?? '',
        render: (r) => (
          <span style={{ whiteSpace: 'nowrap' }}>
            {r.add_date ? shortDate(r.add_date) : '-'}
            {r.on_waivers && (
              <span className="warn" style={{ marginLeft: 6, fontSize: 12 }} title="A claim that processes later, not an instant add">
                Waivers
              </span>
            )}
          </span>
        ),
      },
      {
        key: 'outlook',
        label: 'Horizon',
        sortValue: (r) => r.outlook ?? '',
        render: (r) => <OutlookText row={r} />,
      },
      valueColumn(),
      numberColumn('ros_value', 'ROS value', (r) => r.ros_value, 1),
      numberColumn('games_left', 'G left', (r) => r.games_left),
      numberColumn('fpts', 'FPTS/g', (r) => r.fpts, 1),
      numberColumn('min', 'MIN', (r) => r.minutes, 1),
      {
        key: 'gp',
        label: 'GP',
        align: 'right',
        sortValue: (r) => r.gp,
        render: (r) => (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {r.low_sample && <IconAlertCircle size={14} stroke={1.5} color="var(--fbb-warn)" />}
            {r.gp}
          </span>
        ),
      },
    ],
    [board.gain_label, digits],
  )

  if (!board.rows.length) {
    return (
      <Paper>
        <Text size="sm" c="dimmed">
          No free agents match these filters. Try another position or include injured players.
        </Text>
      </Paper>
    )
  }

  const top = board.rows.slice(0, 5)
  // Points carry the row index so the tooltip can name the player (series data must be numeric).
  const scatter = [
    {
      name: 'Free agents',
      color: 'var(--fbb-chart-me)',
      data: board.rows.map((r, i) => ({ value: r.value, gain: r.matchup_gain, row: i })),
    },
  ]

  return (
    <>
      <Section title="Free agents" meta={`${board.rows.length} players`} flush>
        <DataTable
          rows={board.rows}
          columns={columns}
          rowKey={(r) => r.id}
          initialSort={{ key: 'gain', desc: true }}
          minWidth={980}
          maxHeight={640}
        />
      </Section>
      <Disclosure title="Top pickups and chart" meta="Best gain this matchup, and now vs later">
        <div className={classes.split}>
          <Section title="Top pickups" meta="Best gain for this matchup">
            {top.map((r, i) => (
              <Row key={r.id} label={`#${i + 1}`} narrow>
                <div className={classes.pickHead}>
                  <span>
                    <PlayerLink id={r.id}>{r.name}</PlayerLink> <StatusBadge status={r.status} /> <OutlookText row={r} />
                  </span>
                  <Delta value={r.matchup_gain}>{signed(r.matchup_gain, digits)}</Delta>
                </div>
                <Text size="xs" c="dimmed">
                  {r.pro_team} · {r.positions.join('/')} · {r.games_left} games left
                </Text>
                <Text size="sm" mt={4}>
                  {r.best_drop ? (
                    <>
                      Drop <b>{r.best_drop}</b>
                    </>
                  ) : (
                    'Use your open roster spot'
                  )}
                  {r.add_date && <> on {shortDate(r.add_date)}</>}, {pct(r.win_prob_after)} to win
                </Text>
              </Row>
            ))}
          </Section>
          <Section title="Now vs later" meta="Top-right helps this week and long term">
            <ScatterChart
              h={300}
              data={scatter}
              dataKey={{ x: 'value', y: 'gain' }}
              labels={{ x: 'Season value (z)', y: board.gain_label }}
              valueFormatter={{ x: (v) => v.toFixed(1), y: (v) => v.toFixed(digits) }}
              referenceLines={[{ y: 0, color: 'var(--fbb-border)' }]}
              tooltipProps={{
                content: ({ payload }) => {
                  const point = payload?.[0]?.payload as { row?: number } | undefined
                  const r = point?.row === undefined ? undefined : board.rows[point.row]
                  return r ? <ScatterTip row={r} gainLabel={board.gain_label} digits={digits} /> : null
                },
              }}
            />
          </Section>
        </div>
      </Disclosure>
      {board.rows.some((r) => r.low_sample) && (
        <Text size="xs" c="dimmed">
          <IconAlertCircle size={12} stroke={1.5} color="var(--fbb-warn)" style={{ verticalAlign: -2 }} /> Under 5 games
          played: rankings still lean partly on ESPN's preseason projection. Check their minutes before trusting them.
        </Text>
      )}
    </>
  )
}

function ScatterTip({ row, gainLabel, digits }: { row: FreeAgentRow; gainLabel: string; digits: number }) {
  return (
    <Paper p="sm" shadow="md" radius="lg">
      <Text fw={600} size="sm">
        {row.name}
      </Text>
      <Text size="xs" c="dimmed">
        {row.pro_team} · {row.positions.join('/')} · {row.games_left} games left
      </Text>
      <Text size="xs" mt={4}>
        {gainLabel}: <b>{signed(row.matchup_gain, digits)}</b> · Season value: <b>{signed(row.value)}</b>
      </Text>
      <Text size="xs">{row.best_drop ? `Best drop: ${row.best_drop}` : 'Uses your open spot'}</Text>
    </Paper>
  )
}
