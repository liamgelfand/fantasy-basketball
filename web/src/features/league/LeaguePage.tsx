import { Text } from '@mantine/core'
import { useActivity, useStandings } from '../../api/queries'
import type { Activity, Standing } from '../../api/types'
import { DataTable, type Column } from '../../components/DataTable'
import { PageHeader } from '../../components/PageHeader'
import { QueryState } from '../../components/QueryState'
import { Section } from '../../components/Section'
import classes from './LeaguePage.module.css'

const standingColumns: Column<Standing>[] = [
  { key: 'standing', label: '#', sortValue: (t) => t.standing, render: (t) => t.standing },
  {
    key: 'name',
    label: 'Team',
    sortValue: (t) => t.name,
    render: (t) => (
      <>
        {t.name}
        {t.is_me && (
          <Text span size="xs" c="dimmed">
            {' '}
            (you)
          </Text>
        )}
      </>
    ),
  },
  { key: 'record', label: 'Record', render: (t) => t.record },
  {
    key: 'pf',
    label: 'Points for',
    align: 'right',
    sortValue: (t) => t.points_for,
    render: (t) => t.points_for.toLocaleString(),
  },
]

export function LeaguePage() {
  const standings = useStandings()
  const activity = useActivity()
  return (
    <>
      <PageHeader title="League" subtitle="Standings and what the other managers just did" />
      <div className={classes.grid}>
        <Section title="Standings" flush>
          <QueryState query={standings}>
            {(rows) => (
              <DataTable
                rows={rows}
                columns={standingColumns}
                rowKey={(t) => t.id}
                initialSort={{ key: 'standing', desc: false }}
                highlight={(t) => t.is_me}
                minWidth={360}
                emptyLabel="No standings yet."
              />
            )}
          </QueryState>
        </Section>
        <Section title="Recent activity">
          <QueryState query={activity} rows={5}>
            {(rows) => <ActivityFeed rows={rows} />}
          </QueryState>
        </Section>
      </div>
    </>
  )
}

/** Adds, drops and trades read as signed text: +/-/swap marks, no icons in colored circles. */
function mark(action: string): { sign: string; tone?: string } {
  const a = action.toUpperCase()
  if (a.includes('DROP')) return { sign: '-', tone: 'neg' }
  if (a.includes('TRADE')) return { sign: '~' }
  return { sign: '+', tone: 'pos' }
}

function ActivityFeed({ rows }: { rows: Activity[] }) {
  if (!rows.length) {
    return (
      <Text size="sm" c="dimmed">
        No adds, drops or trades yet.
      </Text>
    )
  }
  return (
    <ul className={classes.feed}>
      {rows.map((r, i) => {
        const m = mark(r.action)
        return (
          <li key={`${r.date}-${r.player}-${i}`} className={classes.item}>
            <span className={`${classes.sign} ${m.tone ?? ''}`}>{m.sign}</span>
            <Text size="sm" className={classes.what}>
              <b>{r.team}</b> {r.action.toLowerCase()} <b>{r.player}</b>
            </Text>
            <Text size="xs" c="dimmed" className={classes.when}>
              {r.date}
            </Text>
          </li>
        )
      })}
    </ul>
  )
}
