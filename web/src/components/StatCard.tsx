import { Group, Paper, Text, ThemeIcon } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './StatCard.module.css'

interface Props {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
}

export function StatCard({ label, value, hint, icon }: Props) {
  return (
    <Paper>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text size="xs" tt="uppercase" fw={600} c="dimmed" className={classes.label}>
            {label}
          </Text>
          <Text className={classes.value}>{value}</Text>
          {hint && (
            <Text size="xs" c="dimmed" mt={2}>
              {hint}
            </Text>
          )}
        </div>
        {icon && (
          <ThemeIcon size={32} radius="sm" variant="light">
            {icon}
          </ThemeIcon>
        )}
      </Group>
    </Paper>
  )
}
