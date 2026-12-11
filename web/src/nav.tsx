import {
  IconArrowsExchange,
  IconChartBar,
  IconFileText,
  IconFlask,
  IconShoppingCart,
  IconTrophy,
  IconUsers,
} from '@tabler/icons-react'
import type { ComponentType } from 'react'

export interface NavItem {
  path: string
  label: string
  icon: ComponentType<{ size?: number; stroke?: number }>
}

export const NAV: NavItem[] = [
  { path: '/', label: 'Matchup', icon: IconChartBar },
  { path: '/roster', label: 'Roster', icon: IconUsers },
  { path: '/free-agents', label: 'Free agents', icon: IconShoppingCart },
  { path: '/simulator', label: 'Simulator', icon: IconFlask },
  { path: '/trades', label: 'Trades', icon: IconArrowsExchange },
  { path: '/league', label: 'League', icon: IconTrophy },
  { path: '/report', label: 'Report', icon: IconFileText },
]

/** Icons are always 16px at stroke 1.5, in the muted text color. */
export const ICON = { size: 16, stroke: 1.5 } as const

export function navLabel(pathname: string): string {
  const item = NAV.find((n) => (n.path === '/' ? pathname === '/' : pathname.startsWith(n.path)))
  return item?.label ?? 'Not found'
}
