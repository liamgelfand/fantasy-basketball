import { Text, type TextProps } from '@mantine/core'
import { IconArrowDownRight, IconArrowUpRight } from '@tabler/icons-react'
import type { ReactNode } from 'react'

/** A signed change as small colored text with an arrow: green when it helps you, red when it hurts. */
export function Delta({ value, children, ...props }: { value: number; children: ReactNode } & TextProps) {
  const color = value > 0 ? 'var(--fbb-good)' : value < 0 ? 'var(--fbb-bad)' : 'var(--mantine-color-dimmed)'
  const Icon = value >= 0 ? IconArrowUpRight : IconArrowDownRight
  return (
    <Text
      component="span"
      fw={500}
      size="xs"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color }}
      {...props}
    >
      {value !== 0 && <Icon size={12} stroke={1.5} />}
      {children}
    </Text>
  )
}
