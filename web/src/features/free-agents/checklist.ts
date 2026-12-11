import type { PlannedMove } from '../../api/types'

const STORAGE_KEY = 'fbb.plan.done'
const KEEP_MS = 14 * 24 * 3600 * 1000

/** Ticked steps by key, with the time they were ticked (so old ones can expire). */
export type Done = Record<string, number>

/** One step of the plan: the same move on the same day keeps its tick across reloads and refreshes. */
export function stepKey(m: PlannedMove): string {
  return `${m.date ?? 'later'}|${m.add_id}|${m.drop ?? ''}`
}

export function loadDone(storage: Pick<Storage, 'getItem'> = localStorage, now = Date.now()): Done {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}') as Done
    return Object.fromEntries(Object.entries(raw).filter(([, at]) => typeof at === 'number' && now - at < KEEP_MS))
  } catch {
    return {}
  }
}

export function saveDone(done: Done, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(done))
  } catch {
    // Storage full or blocked: the ticks just won't survive a reload.
  }
}

export function toggled(done: Done, key: string, now = Date.now()): Done {
  const { [key]: was, ...rest } = done
  return was === undefined ? { ...rest, [key]: now } : rest
}
