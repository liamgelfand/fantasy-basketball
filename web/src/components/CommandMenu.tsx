import { Modal, Text, UnstyledButton } from '@mantine/core'
import { IconMessage, IconRefresh, IconSearch, IconSettings, IconSun } from '@tabler/icons-react'
import { useMemo, useState, type ComponentType, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { useIsMobile } from '../lib/useIsMobile'
import { ICON, NAV } from '../nav'
import classes from './CommandMenu.module.css'

interface Command {
  id: string
  label: string
  group: 'Go to' | 'Actions'
  icon: ComponentType<{ size?: number; stroke?: number }>
  run: () => void
  hint?: string
}

interface Props {
  opened: boolean
  onClose: () => void
  onToggleTheme: () => void
  onRefresh: () => void
  onSettings: () => void
  onAssistant: () => void
}

/** Cmd/Ctrl+K: jump to a page or run a common action. */
export function CommandMenu({ opened, onClose, onToggleTheme, onRefresh, onSettings, onAssistant }: Props) {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const commands = useMemo<Command[]>(
    () => [
      ...NAV.map((n) => ({
        id: n.path,
        label: n.label,
        group: 'Go to' as const,
        icon: n.icon,
        run: () => navigate(n.path),
      })),
      { id: 'assistant', label: 'Toggle assistant', group: 'Actions', icon: IconMessage, run: onAssistant, hint: 'Ctrl J' },
      { id: 'theme', label: 'Toggle light / dark', group: 'Actions', icon: IconSun, run: onToggleTheme },
      { id: 'refresh', label: 'Refresh from ESPN', group: 'Actions', icon: IconRefresh, run: onRefresh },
      { id: 'settings', label: 'Open settings', group: 'Actions', icon: IconSettings, run: onSettings },
    ],
    [navigate, onToggleTheme, onRefresh, onSettings, onAssistant],
  )
  const results = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))
  const current = Math.min(active, Math.max(results.length - 1, 0))

  const close = () => {
    setQuery('')
    setActive(0)
    onClose()
  }
  const choose = (c: Command) => {
    close()
    c.run()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((current + 1) % Math.max(results.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((current - 1 + results.length) % Math.max(results.length, 1))
    } else if (e.key === 'Enter' && results[current]) {
      e.preventDefault()
      choose(results[current])
    }
  }

  return (
    <Modal
      opened={opened}
      onClose={close}
      withCloseButton={false}
      padding={0}
      size={520}
      yOffset="14vh"
      fullScreen={isMobile}
      transitionProps={{ transition: 'fade', duration: 120 }}
      aria-label="Command menu"
    >
      <div className={classes.search}>
        <IconSearch {...ICON} className={classes.searchIcon} />
        <input
          autoFocus
          className={classes.input}
          placeholder="Go to a page or run an action"
          aria-label="Search commands"
          value={query}
          onChange={(e) => {
            setQuery(e.currentTarget.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className={classes.list} role="listbox">
        {results.length === 0 && (
          <Text size="sm" c="dimmed" p="md">
            Nothing matches "{query}".
          </Text>
        )}
        {results.map((c, i) => (
          <div key={c.id}>
            {(i === 0 || results[i - 1].group !== c.group) && <div className={classes.group}>{c.group}</div>}
            <UnstyledButton
              role="option"
              aria-selected={i === current}
              className={classes.item}
              data-active={i === current || undefined}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(c)}
            >
              <c.icon {...ICON} />
              <span className={classes.label}>{c.label}</span>
              {c.hint && <span className={classes.hint}>{c.hint}</span>}
            </UnstyledButton>
          </div>
        ))}
      </div>
    </Modal>
  )
}
