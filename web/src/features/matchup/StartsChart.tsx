import { BarChart } from '@mantine/charts'
import type { StartsDay } from '../../api/types'
import { Section } from '../../components/Section'
import { shortDate } from '../../lib/format'
import { ME_COLOR, OPP_COLOR } from '../../theme'

export function StartsChart({ days, opponent, maxStarts }: { days: StartsDay[]; opponent: string; maxStarts: number }) {
  if (!days.length) return null
  const data = days.map((d) => ({ day: shortDate(d.date), You: d.mine_starts, [opponent]: d.opp_starts }))
  const openSlots = days.reduce((n, d) => n + d.mine_open_slots, 0)
  const benched = days.reduce((n, d) => n + d.mine_benched.length, 0)
  return (
    <Section title="Starts per day" meta={`${openSlots} open slots, ${benched} benched games`}>
      <BarChart
        h={220}
        data={data}
        dataKey="day"
        series={[
          { name: 'You', color: ME_COLOR },
          { name: opponent, color: OPP_COLOR },
        ]}
        withLegend
        legendProps={{ verticalAlign: 'top', height: 28 }}
        yAxisProps={{ domain: [0, maxStarts], allowDecimals: false }}
        gridAxis="y"
        tickLine="none"
        maxBarWidth={20}
        barProps={{ radius: [3, 3, 0, 0] }}
      />
    </Section>
  )
}
