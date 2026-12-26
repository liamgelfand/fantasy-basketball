import { IconArrowsExchange, IconHome, IconShoppingCart, IconTrophy, IconUsers } from '@tabler/icons-react'
import type { ComponentType } from 'react'

export interface NavItem {
  path: string
  label: string
  icon: ComponentType<{ size?: number; stroke?: number }>
  /** Other paths that light this item up (the full matchup belongs to Home). */
  also?: string[]
}

export const NAV: NavItem[] = [
  { path: '/', label: 'Home', icon: IconHome, also: ['/matchup'] },
  { path: '/roster', label: 'Roster', icon: IconUsers },
  { path: '/pickups', label: 'Pickups', icon: IconShoppingCart },
  { path: '/trades', label: 'Trades', icon: IconArrowsExchange },
  { path: '/league', label: 'League', icon: IconTrophy },
]

/** Icons are always 16px at stroke 1.5, in the muted text color. */
export const ICON = { size: 16, stroke: 1.5 } as const
export const ICON_LG = { size: 18, stroke: 1.5 } as const

export const isNavActive = (item: NavItem, pathname: string) =>
  item.path === '/'
    ? pathname === '/' || !!item.also?.some((p) => pathname.startsWith(p))
    : pathname.startsWith(item.path)
