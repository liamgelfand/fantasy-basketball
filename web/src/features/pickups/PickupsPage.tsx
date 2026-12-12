import { SegmentedControl } from '@mantine/core'
import { useSearchParams } from 'react-router'
import { PageHeader } from '../../components/PageHeader'
import { FreeAgentsPanel } from '../free-agents/FreeAgentsPage'
import { SimulatorPanel } from '../simulator/SimulatorPage'

const VIEWS = [
  { value: 'free-agents', label: 'Free agents' },
  { value: 'simulator', label: 'Simulator' },
]

const SUBTITLES: Record<string, string> = {
  'free-agents': 'Each pickup is simulated on its next game day against your weakest roster spots',
  simulator: 'Re-projects this matchup, lineup-aware, after the moves you pick',
}

/** Free agents and the move simulator share one page; `?view=simulator` picks the second. */
export function PickupsPage() {
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'simulator' ? 'simulator' : 'free-agents'
  return (
    <>
      <PageHeader
        title="Pickups"
        subtitle={SUBTITLES[view]}
        right={
          <SegmentedControl
            value={view}
            onChange={(v) => setParams(v === 'free-agents' ? {} : { view: v }, { replace: true })}
            data={VIEWS}
          />
        }
      />
      {view === 'simulator' ? <SimulatorPanel /> : <FreeAgentsPanel />}
    </>
  )
}
