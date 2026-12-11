import { titleCase } from '../lib/format'

const TONE: Record<string, string> = {
  OUT: 'neg',
  INJURY_RESERVE: 'neg',
  DOUBTFUL: 'warn',
  QUESTIONABLE: 'warn',
  DAY_TO_DAY: 'warn',
}

const SHORT: Record<string, string> = { DAY_TO_DAY: 'DTD', INJURY_RESERVE: 'IR', QUESTIONABLE: 'Q', DOUBTFUL: 'D' }

/** Injury status as a small colored text tag, not a pill. */
export function StatusBadge({ status }: { status: string }) {
  if (!status || status === 'ACTIVE') return null
  return (
    <span
      className={TONE[status] ?? undefined}
      title={titleCase(status)}
      style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.02em', color: TONE[status] ? undefined : 'var(--mantine-color-dimmed)' }}
    >
      {SHORT[status] ?? titleCase(status)}
    </span>
  )
}
