import { Alert, Button, Skeleton, Stack, Text } from '@mantine/core'
import { IconAlertTriangle } from '@tabler/icons-react'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ICON } from '../nav'

interface Props<T> {
  query: UseQueryResult<T>
  children: (data: T) => ReactNode
  loadingLabel?: string
  /** Skeleton rows to show while loading (34px each, like a table row). */
  rows?: number
}

/** Rows shaped like the content that is coming, instead of a spinner. */
export function RowSkeleton({ rows = 6, label }: { rows?: number; label?: string }) {
  return (
    <Stack gap={1} aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} h={34} radius="sm" opacity={1 - i * 0.1} />
      ))}
    </Stack>
  )
}

/** Uniform loading / error / data rendering for a React Query result. */
export function QueryState<T>({ query, children, loadingLabel = 'Pulling your league from ESPN', rows = 6 }: Props<T>) {
  if (query.isPending) return <RowSkeleton rows={rows} label={loadingLabel} />
  if (query.isError) {
    return (
      <Alert color="red" variant="light" icon={<IconAlertTriangle {...ICON} />} title="Couldn't load this">
        <Stack gap="sm" align="flex-start">
          <Text size="sm">{query.error.message}</Text>
          <Button size="xs" variant="default" onClick={() => query.refetch()}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }
  return <>{children(query.data)}</>
}
