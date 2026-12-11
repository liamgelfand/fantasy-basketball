import { Table, Text } from '@mantine/core'
import type { CategoryOutlook } from '../../api/types'
import { Section } from '../../components/Section'
import { formatStat, pct } from '../../lib/format'
import classes from './CategoryBoard.module.css'

const tone = (p: number) => (p >= 0.55 ? 'pos' : p <= 0.45 ? 'neg' : 'warn')

export function CategoryBoard({ categories, punts }: { categories: CategoryOutlook[]; punts: string[] }) {
  return (
    <Section title="Categories" meta="Now, projected final, and your odds" flush>
      <Table className={classes.table}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Cat</Table.Th>
            <Table.Th ta="right">Now</Table.Th>
            <Table.Th ta="right">Projected</Table.Th>
            <Table.Th ta="right" colSpan={2}>
              Win
            </Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {categories.map((c) => {
            const punted = punts.includes(c.stat)
            return (
              <Table.Tr key={c.stat} style={{ opacity: punted ? 0.5 : 1 }}>
                <Table.Td fw={500}>
                  {c.stat}
                  {punted && (
                    <Text span size="xs" c="dimmed">
                      {' '}
                      punt
                    </Text>
                  )}
                </Table.Td>
                <Table.Td ta="right">
                  {formatStat(c.stat, c.mine_now)} - {formatStat(c.stat, c.theirs_now)}
                </Table.Td>
                <Table.Td ta="right">
                  {formatStat(c.stat, c.mine_final)} - {formatStat(c.stat, c.theirs_final)}
                </Table.Td>
                <Table.Td ta="right" className={`${classes.prob} ${tone(c.win_prob)}`}>
                  {pct(c.win_prob)}
                </Table.Td>
                <Table.Td className={`${classes.barCell} ${tone(c.win_prob)}`} aria-hidden>
                  <div className={classes.track}>
                    <div className={classes.fill} style={{ width: `${c.win_prob * 100}%` }} />
                  </div>
                </Table.Td>
              </Table.Tr>
            )
          })}
        </Table.Tbody>
      </Table>
    </Section>
  )
}
