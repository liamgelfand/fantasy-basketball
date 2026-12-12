import {
  ActionIcon,
  Alert,
  Drawer,
  Skeleton,
  Text,
  Tooltip,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconMoon, IconPlugConnectedX, IconRefresh, IconSearch, IconSettings, IconSun } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { useMeta, useRefresh } from '../api/queries'
import { focusChatInput } from '../features/chat/focus'
import { ICON_LG, NAV, type NavItem } from '../nav'
import { useSettings } from '../state/useSettings'
import classes from './AppLayout.module.css'
import { CommandMenu } from './CommandMenu'
import { SettingsPanel } from './SettingsPanel'

const isActive = (item: NavItem, pathname: string) =>
  item.path === '/'
    ? pathname === '/' || !!item.also?.some((p) => pathname.startsWith(p))
    : pathname.startsWith(item.path)

/** The shell: a slim icon rail beside the page. No top bar; theme and settings live at the foot of the rail. */
export function AppLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const meta = useMeta()
  const refresh = useRefresh()
  const { setColorScheme } = useMantineColorScheme()
  const scheme = useComputedColorScheme('dark')
  const { params, reset } = useSettings()
  const [commandOpen, setCommandOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const isHome = pathname === '/'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
        const key = e.key.toLowerCase()
        if (key === 'k') {
          e.preventDefault()
          setCommandOpen((o) => !o)
        } else if (key === 'j') {
          e.preventDefault()
          navigate('/')
          focusChatInput()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  // Settings saved in this browser can go stale (e.g. a window the server no longer accepts):
  // fall back to the server defaults instead of failing every page.
  const staleSettings = meta.error instanceof ApiError && meta.error.status === 422
  useEffect(() => {
    if (staleSettings && (params.window !== null || params.punts !== null)) reset()
  }, [staleSettings, params, reset])

  const onRefresh = () =>
    refresh.mutate(undefined, {
      onSuccess: () => notifications.show({ message: 'Pulling fresh data from ESPN' }),
      onError: (e) => notifications.show({ title: 'Refresh failed', message: e.message, color: 'red' }),
    })
  const toggleTheme = () => setColorScheme(scheme === 'dark' ? 'light' : 'dark')
  const team = meta.data?.my_team

  return (
    <div className={classes.shell}>
      <aside className={classes.rail}>
        <nav className={classes.nav} aria-label="Primary">
          {NAV.map((item) => (
            <Tooltip key={item.path} label={item.label} position="right">
              <Link
                to={item.path}
                className={classes.item}
                aria-label={item.label}
                aria-current={isActive(item, pathname) ? 'page' : undefined}
              >
                <item.icon {...ICON_LG} />
              </Link>
            </Tooltip>
          ))}
        </nav>

        <div className={classes.foot}>
          {team && (
            <Tooltip
              label={`${team.name} · ${team.record} · #${team.standing} of ${meta.data!.teams.length}`}
              position="right"
            >
              <Text className={classes.abbrev}>{team.abbrev.slice(0, 3)}</Text>
            </Tooltip>
          )}
          <Tooltip label="Search (Ctrl K)" position="right">
            <ActionIcon className={classes.item} onClick={() => setCommandOpen(true)} aria-label="Search">
              <IconSearch {...ICON_LG} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Refresh from ESPN" position="right">
            <ActionIcon
              className={classes.item}
              onClick={onRefresh}
              loading={refresh.isPending}
              aria-label="Refresh from ESPN"
            >
              <IconRefresh {...ICON_LG} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={scheme === 'dark' ? 'Light mode' : 'Dark mode'} position="right">
            <ActionIcon className={classes.item} onClick={toggleTheme} aria-label="Toggle color scheme">
              {scheme === 'dark' ? <IconSun {...ICON_LG} /> : <IconMoon {...ICON_LG} />}
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Settings" position="right">
            <ActionIcon className={classes.item} onClick={() => setSettingsOpen(true)} aria-label="Settings">
              <IconSettings {...ICON_LG} />
            </ActionIcon>
          </Tooltip>
        </div>
      </aside>

      <main className={classes.main} data-bleed={isHome || undefined}>
        {meta.isError && !staleSettings && (
          <Alert
            color="red"
            variant="light"
            icon={<IconPlugConnectedX {...ICON_LG} />}
            title="Can't reach your league"
            m={isHome ? 'md' : undefined}
            mb="lg"
          >
            <Text size="sm">{meta.error.message}</Text>
            <Text size="xs" c="dimmed" mt={4}>
              If ESPN returns 401, your espn_s2 / SWID cookies expired: copy fresh ones into .env and restart.
            </Text>
          </Alert>
        )}
        <div className={classes.page}>
          <Outlet />
        </div>
      </main>

      <CommandMenu
        opened={commandOpen}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={toggleTheme}
        onRefresh={onRefresh}
        onSettings={() => setSettingsOpen(true)}
        onAssistant={() => {
          navigate('/')
          focusChatInput()
        }}
      />
      <Drawer
        opened={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        position="right"
        size={380}
        title={<Text fw={600}>Settings</Text>}
      >
        {meta.data ? <SettingsPanel meta={meta.data} /> : <Skeleton h={120} />}
      </Drawer>
    </div>
  )
}
