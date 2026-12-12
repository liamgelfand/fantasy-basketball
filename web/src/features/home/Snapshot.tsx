import { Alert, Skeleton, Text } from '@mantine/core'
import { Link } from 'react-router'
import { useMatchup, useMeta } from '../../api/queries'
import type { LeagueMeta, Matchup } from '../../api/types'
import { formatStat, pct } from '../../lib/format'
import { IconArrowRight } from '@tabler/icons-react'
import { ICON } from '../../nav'
import classes from './Home.module.css'
import { call, lineupAlerts } from './outlook'

const MAX_ALERTS = 3

/** A compact, non-scrolling read on the week: the score by category and today's lineup problems. */
export function Snapshot() {
  const meta = useMeta()
  const matchup = useMatchup()

  if (matchup.isError) {
    return (
      <Alert color="red" variant="light" title="Couldn't load the matchup">
        <Text size="sm">{matchup.error.message}</Text>
      </Alert>
    )
  }
  if (!matchup.data || !meta.data) {
    return (
      <div aria-busy="true" aria-label="Loading the matchup">
        <Skeleton h={16} w="60%" mb="md" />
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} h={20} mb={8} opacity={1 - i * 0.1} />
        ))}
      </div>
    )
  }
  return <SnapshotView meta={meta.data} m={matchup.data} />
}

export function SnapshotView({ meta, m }: { meta: LeagueMeta; m: Matchup }) {
  const alerts = lineupAlerts(m.lineup, m.today)
  const shown = alerts.slice(0, MAX_ALERTS)

  return (
    <div className={classes.snap}>
      {m.opponent ? (
        <>
          <div className={classes.matchupHead}>
            <Text className={classes.vs} truncate>
              vs {m.opponent.name}
            </Text>
            <Text size="xs" c="dimmed">
              {pct(m.win_prob)} to win · {m.days_left} {m.days_left === 1 ? 'day' : 'days'} left
            </Text>
          </div>
          <table className={classes.board}>
            <thead>
              <tr>
                <th>{meta.is_points ? 'Score' : 'Cat'}</th>
                <th className={classes.num}>You</th>
                <th className={classes.num}>Opp</th>
                <th className={classes.num}>Proj</th>
              </tr>
            </thead>
            <tbody>
              {m.categories.map((c) => {
                const r = call(c.win_prob)
                const punted = meta.punt_categories.includes(c.stat)
                return (
                  <tr key={c.stat} style={{ opacity: punted ? 0.5 : 1 }}>
                    <td className={classes.cat}>{c.stat}</td>
                    <td className={classes.num}>{formatStat(c.stat, c.mine_final)}</td>
                    <td className={classes.num}>{formatStat(c.stat, c.theirs_final)}</td>
                    <td className={`${classes.num} ${r.tone}`} title={`${pct(c.win_prob)} to win`}>
                      {r.label}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Text size="xs" c="dimmed" mt={6}>
            Projected final.{' '}
            {!meta.is_points && `Expect ${m.expected_wins.toFixed(1)} of ${m.categories_total} categories.`}
          </Text>
        </>
      ) : (
        <Text size="sm" c="dimmed">
          No active matchup: bye week or off-season.
        </Text>
      )}

      <div className={classes.alerts}>
        <Text className={classes.sectionLabel}>Today</Text>
        {shown.length === 0 ? (
          <Text size="sm" c="dimmed">
            Lineup is set.
          </Text>
        ) : (
          <ul className={classes.alertList}>
            {shown.map((a) => (
              <li key={a.key} className={`${classes.alert} ${a.tone ?? ''}`}>
                {a.text}
              </li>
            ))}
          </ul>
        )}
        {alerts.length > shown.length && (
          <Text size="xs" c="dimmed">
            +{alerts.length - shown.length} more
          </Text>
        )}
      </div>

      <Link to="/matchup" className={classes.full}>
        Full matchup <IconArrowRight {...ICON} />
      </Link>
    </div>
  )
}
