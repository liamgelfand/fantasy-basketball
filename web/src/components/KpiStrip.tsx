import type { ReactNode } from 'react'
import classes from './KpiStrip.module.css'

export interface Kpi {
  label: string
  value: ReactNode
  /** Small line under the value: a signed delta or context. */
  sub?: ReactNode
  /** The one hero stat on a page gets the larger size. */
  hero?: boolean
}

/**
 * Up to four stats in one bordered strip, split by hairlines. Real numbers with context, not a row of
 * identical cards.
 */
export function KpiStrip({ items }: { items: Kpi[] }) {
  return (
    <dl className={classes.strip}>
      {items.slice(0, 4).map((k) => (
        <div key={k.label} className={classes.cell}>
          <dt className={classes.label}>{k.label}</dt>
          <dd className={k.hero ? `${classes.value} ${classes.hero}` : classes.value}>{k.value}</dd>
          {k.sub && <div className={classes.sub}>{k.sub}</div>}
        </div>
      ))}
    </dl>
  )
}
