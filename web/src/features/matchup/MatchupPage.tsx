import { Alert, Anchor } from '@mantine/core'
import { IconArrowLeft } from '@tabler/icons-react'
import { Link } from 'react-router'
import { useMatchup, useMeta } from '../../api/queries'
import type { LeagueMeta, Matchup } from '../../api/types'
import { Delta } from '../../components/Delta'
import { KpiStrip, type Kpi } from '../../components/KpiStrip'
import { PageHeader } from '../../components/PageHeader'
import { QueryState } from '../../components/QueryState'
import { longDate, pct, signed } from '../../lib/format'
import { ICON } from '../../nav'
import { CategoryBoard } from './CategoryBoard'
import { LineupAlerts } from './LineupAlerts'
import classes from './MatchupPage.module.css'
import { ScheduleGrid } from './ScheduleGrid'
import { StartsChart } from './StartsChart'
import { TodayPanel } from './TodayPanel'

/** The full matchup, reached from the Home snapshot: KPIs, today, schedule and starts. */
export function MatchupPage() {
  const meta = useMeta()
  const matchup = useMatchup()
  return (
    <QueryState query={matchup}>
      {(m) => (meta.data ? <MatchupView meta={meta.data} m={m} /> : null)}
    </QueryState>
  )
}

const backHome = (
  <Anchor component={Link} to="/" size="sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
    <IconArrowLeft {...ICON} /> Home
  </Anchor>
)

function MatchupView({ meta, m }: { meta: LeagueMeta; m: Matchup }) {
  if (!m.opponent) {
    return (
      <>
        <PageHeader title="Matchup" right={backHome} />
        <Alert variant="light" title="No active matchup">
          Bye week or off-season. Check back when the next matchup starts.
        </Alert>
        <LineupAlerts lineup={m.lineup} />
      </>
    )
  }
  const points = meta.is_points ? m.categories[0] : null
  const margin = points ? points.mine_final - points.theirs_final : 0
  const swing = m.categories.filter((c) => c.win_prob > 0.3 && c.win_prob < 0.7).length
  const startsEdge = m.my_starts_left - m.opp_starts_left

  const kpis: Kpi[] = [
    {
      label: 'Win probability',
      value: pct(m.win_prob),
      sub: `${meta.my_team.record} vs ${m.opponent.record}`,
      hero: true,
    },
    points
      ? {
          label: 'Projected final',
          value: `${Math.round(points.mine_final)}-${Math.round(points.theirs_final)}`,
          sub: (
            <>
              <Delta value={margin}>{signed(margin, 0)}</Delta> +/- {Math.round(m.points_margin_sd ?? 0)}
            </>
          ),
        }
      : {
          label: 'Expected cats won',
          value: `${m.expected_wins.toFixed(1)} / ${m.categories_total}`,
          sub: `${swing} swing ${swing === 1 ? 'category' : 'categories'} (30-70%)`,
        },
    points
      ? {
          label: 'Score now',
          value: `${Math.round(points.mine_now)}-${Math.round(points.theirs_now)}`,
          sub: <Delta value={points.mine_now - points.theirs_now}>{signed(points.mine_now - points.theirs_now, 0)}</Delta>,
        }
      : {
          label: 'Days left',
          value: m.days_left,
          sub: m.start_date && m.end_date ? `${longDate(m.start_date)} to ${longDate(m.end_date)}` : undefined,
        },
    {
      label: 'Starts left',
      value: `${Math.round(m.my_starts_left)}-${Math.round(m.opp_starts_left)}`,
      sub: (
        <>
          <Delta value={startsEdge}>{signed(startsEdge, 0)}</Delta> vs opponent
        </>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        right={backHome}
        title={
          <>
            {meta.my_team.name} <span className={classes.vs}>vs</span> {m.opponent.name}
          </>
        }
        subtitle={
          m.start_date && m.end_date
            ? `${longDate(m.start_date)} to ${longDate(m.end_date)} · ${m.days_left} ${m.days_left === 1 ? 'day' : 'days'} left`
            : undefined
        }
      />
      <KpiStrip items={kpis} />
      <div className={classes.grid}>
        <div className={classes.col}>
          <TodayPanel lineup={m.lineup} today={m.today} />
          <ScheduleGrid schedule={m.schedule} />
        </div>
        <div className={classes.col}>
          {!points && <CategoryBoard categories={m.categories} punts={meta.punt_categories} />}
          <StartsChart days={m.days} opponent={m.opponent.name} maxStarts={meta.lineup_slots.length} />
        </div>
      </div>
    </>
  )
}
