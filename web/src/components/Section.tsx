import type { ReactNode } from 'react'
import classes from './Section.module.css'

interface Props {
  title: ReactNode
  /** Quiet text next to the title (a date, a count). */
  meta?: ReactNode
  /** Controls or legend on the right of the header. */
  right?: ReactNode
  /** A hairline above the content, for tables that run edge to edge. */
  flush?: boolean
  children: ReactNode
}

/** A 14px/600 title row over its content. Hairline dividers, never boxes or nested cards. */
export function Section({ title, meta, right, flush, children }: Props) {
  return (
    <section className={classes.section}>
      <header className={classes.header}>
        <h3 className={classes.title}>{title}</h3>
        {meta && <span className={classes.meta}>{meta}</span>}
        {right && <div className={classes.right}>{right}</div>}
      </header>
      <div className={flush ? classes.flush : undefined}>{children}</div>
    </section>
  )
}

/** One row inside a Section body: a label column and content, separated from its neighbours by a hairline. */
export function Row({ label, narrow, children }: { label?: ReactNode; narrow?: boolean; children: ReactNode }) {
  return (
    <div className={classes.row}>
      {label !== undefined && <div className={narrow ? `${classes.rowLabel} ${classes.narrow}` : classes.rowLabel}>{label}</div>}
      <div className={classes.rowBody}>{children}</div>
    </div>
  )
}
