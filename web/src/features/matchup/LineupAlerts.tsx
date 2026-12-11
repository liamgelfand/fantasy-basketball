import { Alert, Stack } from '@mantine/core'
import { IconFirstAidKit, IconSwitchHorizontal } from '@tabler/icons-react'
import type { Matchup } from '../../api/types'

export function LineupAlerts({ lineup }: { lineup: Matchup['lineup'] }) {
  if (!lineup.swaps.length && !lineup.ir_candidates.length) return null
  return (
    <Stack gap="xs">
      {lineup.swaps.length > 0 && (
        <Alert
          color="accent"
          variant="light"
          icon={<IconSwitchHorizontal />}
          title={lineup.games_started ? "Today's lineup (games already started)" : "Fix today's lineup"}
        >
          <Stack gap={2}>
            {lineup.swaps.map((w) => (
              <div key={w.start}>
                Start <b>{w.start}</b>
                {w.replaces ? (
                  <>
                    {' '}
                    in place of {w.replaces}
                    {w.slot && ` (${w.slot})`}
                    {w.why && `: ${w.why}`}
                  </>
                ) : (
                  ' in an open slot'
                )}
                .
              </div>
            ))}
          </Stack>
        </Alert>
      )}
      {lineup.ir_candidates.map((name) => (
        <Alert key={name} color="red" variant="light" icon={<IconFirstAidKit />}>
          <b>{name}</b> is out. Move to IR if your slot is open.
        </Alert>
      ))}
    </Stack>
  )
}
