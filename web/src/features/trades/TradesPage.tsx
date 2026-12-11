import { Alert, Button, MultiSelect, Select } from '@mantine/core'
import { IconArrowsExchange } from '@tabler/icons-react'
import { useState } from 'react'
import { useEvaluateTrade, useMeta, useRoster, useTeamRoster } from '../../api/queries'
import type { TradeResult } from '../../api/types'
import { Delta } from '../../components/Delta'
import { DeltaBars } from '../../components/DeltaBars'
import { KpiStrip, type Kpi } from '../../components/KpiStrip'
import { PageHeader } from '../../components/PageHeader'
import { Section } from '../../components/Section'
import { isRatio, signed } from '../../lib/format'
import { ICON } from '../../nav'
import classes from './TradesPage.module.css'

export function TradesPage() {
  const meta = useMeta()
  const roster = useRoster()
  const [partnerId, setPartnerId] = useState<number | null>(null)
  const [give, setGive] = useState<string[]>([])
  const [get, setGet] = useState<string[]>([])
  const partner = useTeamRoster(partnerId)
  const evaluate = useEvaluateTrade()

  const partners = meta.data?.teams.filter((t) => t.id !== meta.data?.my_team.id) ?? []
  const pickPartner = (id: string | null) => {
    setPartnerId(id ? Number(id) : null)
    setGet([])
    evaluate.reset()
  }

  return (
    <>
      <PageHeader title="Trade analyzer" subtitle="See what a deal does to your categories, schedule and this matchup" />
      <div className={classes.layout}>
        <Section title="Deal">
          <div className={classes.form}>
            <Select
              label="Trade partner"
              placeholder="Pick a team"
              data={partners.map((t) => ({ value: String(t.id), label: `${t.name} (${t.record})` }))}
              value={partnerId === null ? null : String(partnerId)}
              onChange={pickPartner}
              searchable
            />
            <MultiSelect
              label="You give"
              data={roster.data?.players.map((p) => p.name) ?? []}
              value={give}
              onChange={setGive}
              searchable
            />
            <MultiSelect
              label="You get"
              data={partner.data?.players ?? []}
              value={get}
              onChange={setGet}
              disabled={partnerId === null}
              placeholder={partnerId === null ? 'Pick a partner first' : undefined}
              searchable
            />
            <Button
              leftSection={<IconArrowsExchange {...ICON} />}
              disabled={partnerId === null || !give.length || !get.length}
              loading={evaluate.isPending}
              onClick={() => partnerId !== null && evaluate.mutate({ partnerId, give, get })}
            >
              Evaluate trade
            </Button>
          </div>
        </Section>
        <div className={classes.result}>
          {evaluate.isError && (
            <Alert color="red" variant="light" title="Couldn't evaluate">
              {evaluate.error.message}
            </Alert>
          )}
          {evaluate.data && meta.data ? (
            <TradeView
              result={evaluate.data}
              isPoints={meta.data.is_points}
              reverse={['TO', ...meta.data.categories.filter((c) => c.reverse).map((c) => c.stat)]}
            />
          ) : (
            !evaluate.isError && (
              <Section title="Result">
                <p className={classes.hint}>
                  Choose a partner and the players on each side. The verdict and the per-game change show up here.
                </p>
              </Section>
            )
          )}
        </div>
      </div>
    </>
  )
}

function TradeView({ result, isPoints, reverse }: { result: TradeResult; isPoints: boolean; reverse: string[] }) {
  const rows = Object.entries(result.per_game_change).map(([stat, value]) => ({ stat, value }))
  const verdict =
    result.ros_value_change > 0.5
      ? 'You win this trade'
      : result.ros_value_change < -0.5
        ? 'You lose this trade'
        : 'Pretty even'

  const kpis: Kpi[] = [
    {
      label: 'Rest-of-season value',
      value: signed(result.ros_value_change, 2),
      sub: <Delta value={result.ros_value_change}>{verdict}</Delta>,
      hero: true,
    },
    { label: 'Rest-of-season games', value: signed(result.ros_games_change, 0) },
    {
      label: isPoints ? 'This matchup (FPTS)' : 'This matchup (cats)',
      value: result.matchup_change === null ? '-' : signed(result.matchup_change, isPoints ? 1 : 2),
    },
  ]

  return (
    <>
      <KpiStrip items={kpis} />
      {result.roster_overflow > 0 && (
        <Alert color="yellow" variant="light">
          You'd need to drop {result.roster_overflow} player{result.roster_overflow > 1 ? 's' : ''} to make room.
        </Alert>
      )}
      <Section title="Per-game change" meta="What you get minus what you give, per game">
        <DeltaBars rows={rows} format={(v, stat) => signed(v, isRatio(stat) ? 3 : 2)} reverse={reverse} />
      </Section>
    </>
  )
}
