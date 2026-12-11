import { Box, Table, Tooltip } from '@mantine/core'
import type { CellState, Matchup } from '../../api/types'
import { Section } from '../../components/Section'
import { StatusBadge } from '../../components/StatusBadge'
import { shortDate } from '../../lib/format'
import { PlayerLink } from '../player/PlayerLink'
import classes from './ScheduleGrid.module.css'

const CELL: Record<CellState, { label: string; className: string }> = {
  starts: { label: 'Starts', className: classes.starts },
  bench: { label: 'Plays, but no open slot', className: classes.bench },
  out: { label: 'Out / IR', className: classes.out },
}

export function ScheduleGrid({ schedule }: { schedule: Matchup['schedule'] }) {
  if (!schedule.rows.length) return null
  return (
    <Section
      title="Your schedule"
      meta="Who plays each remaining day"
      flush
      right={(Object.keys(CELL) as CellState[]).map((s) => (
        <span key={s} className={classes.legend}>
          <Box className={`${classes.dot} ${CELL[s].className}`} />
          {CELL[s].label}
        </span>
      ))}
    >
      <Table.ScrollContainer minWidth={420}>
        <Table className={classes.table}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th />
              {schedule.days.map((d) => (
                <Table.Th key={d} ta="center">
                  {shortDate(d)}
                </Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {schedule.rows.map((row) => (
              <Table.Tr key={row.player_id}>
                <Table.Td>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, whiteSpace: 'nowrap' }}>
                    <PlayerLink id={row.player_id}>{row.player}</PlayerLink>
                    <StatusBadge status={row.status} />
                  </div>
                </Table.Td>
                {row.cells.map((cell, i) => (
                  <Table.Td key={schedule.days[i]} ta="center">
                    {cell ? (
                      <Tooltip label={`${row.player} · ${shortDate(schedule.days[i])}: ${CELL[cell].label}`}>
                        <Box className={`${classes.cell} ${CELL[cell].className}`} />
                      </Tooltip>
                    ) : (
                      <Box className={classes.empty} />
                    )}
                  </Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Section>
  )
}
