import { ScrollArea, Table, Text, UnstyledButton } from '@mantine/core'
import { IconChevronDown, IconChevronUp, IconSelector } from '@tabler/icons-react'
import { useMemo, useState, type ReactNode } from 'react'
import classes from './DataTable.module.css'

export interface Column<T> {
  key: string
  label: ReactNode
  render: (row: T) => ReactNode
  /** Provide to make the column sortable. */
  sortValue?: (row: T) => number | string
  align?: 'left' | 'right' | 'center'
  sticky?: boolean
  title?: string
}

interface Props<T> {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string | number
  initialSort?: { key: string; desc: boolean }
  highlight?: (row: T) => boolean
  minWidth?: number
  /** The table scrolls inside this height with its header pinned. */
  maxHeight?: number
  /** Shown when there are no rows, e.g. "No free agents match these filters." */
  emptyLabel?: string
}

/** Dense sortable table: 34px rows, 1px dividers, sticky 12px headers, optional sticky first column. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  initialSort,
  highlight,
  minWidth = 640,
  maxHeight = 560,
  emptyLabel = 'Nothing to show yet.',
}: Props<T>) {
  const [sort, setSort] = useState(initialSort ?? null)

  const sorted = useMemo(() => {
    const col = sort && columns.find((c) => c.key === sort.key)
    if (!col?.sortValue) return rows
    const get = col.sortValue
    return [...rows].sort((a, b) => {
      const x = get(a)
      const y = get(b)
      const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
      return sort!.desc ? -cmp : cmp
    })
  }, [rows, columns, sort])

  const toggle = (key: string) =>
    setSort((s) => (s?.key === key ? { key, desc: !s.desc } : { key, desc: true }))

  if (!rows.length) {
    return (
      <Text size="sm" c="dimmed" p="lg">
        {emptyLabel}
      </Text>
    )
  }

  return (
    <ScrollArea.Autosize mah={maxHeight} type="auto" offsetScrollbars>
      <Table className={classes.table} miw={minWidth} stickyHeader>
        <Table.Thead>
          <Table.Tr>
            {columns.map((c) => {
              const active = sort?.key === c.key
              const Icon = active ? (sort.desc ? IconChevronDown : IconChevronUp) : IconSelector
              return (
                <Table.Th
                  key={c.key}
                  ta={c.align}
                  className={c.sticky ? classes.sticky : undefined}
                  title={c.title}
                  aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : undefined}
                >
                  {c.sortValue ? (
                    <UnstyledButton
                      onClick={() => toggle(c.key)}
                      className={classes.sortButton}
                      data-active={active || undefined}
                      data-align={c.align}
                    >
                      <span>{c.label}</span>
                      <Icon size={12} stroke={1.5} />
                    </UnstyledButton>
                  ) : (
                    c.label
                  )}
                </Table.Th>
              )
            })}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {sorted.map((row) => (
            <Table.Tr key={rowKey(row)} data-highlight={highlight?.(row) || undefined}>
              {columns.map((c) => (
                <Table.Td key={c.key} ta={c.align} className={c.sticky ? classes.sticky : undefined}>
                  {c.render(row)}
                </Table.Td>
              ))}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </ScrollArea.Autosize>
  )
}
