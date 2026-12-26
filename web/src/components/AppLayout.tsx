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
import { useCallback, useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { useMeta, useRefresh } from '../api/queries'
import { focusChatInput } from '../features/chat/focus'
import { useIsMobile } from '../lib/useIsMobile'
import { ICON_LG, isNavActive, NAV } from '../nav'
import { useSettings } from '../state/useSettings'
import classes from './AppLayout.module.css'
import { BottomNav } from './BottomNav'
import { CommandMenu } from './CommandMenu'
import { SettingsPanel } from './SettingsPanel'

/** The shell: a slim icon rail beside the page (no top bar; theme and settings live at its foot).
 *  On phones the rail becomes a bottom tab bar and the foot actions move to a slim top row. */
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
  const isMobile = useIsMobile()

  // On phones the assistant is its own full-screen view of Home.
  const openAssistant = useCallback(() => {
    navigate(isMobile ? '/?chat=1' : '/')
    focusChatInput()
  }, [navigate, isMobile])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
        const key = e.key.toLowerCase()
        if (key === 'k') {
          e.preventDefault()
          setCommandOpen((o) => !o)
        } else if (key === 'j') {
          e.preventDefault()
          openAssistant()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openAssistant])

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

  const actions = [
    { label: 'Search', tip: 'Search (Ctrl K)', icon: IconSearch, onClick: () => setCommandOpen(true) },
    { label: 'Refresh from ESPN', icon: IconRefresh, onClick: onRefresh, loading: refresh.isPending },
    {
      label: 'Toggle color scheme',
      tip: scheme === 'dark' ? 'Light mode' : 'Dark mode',
      icon: scheme === 'dark' ? IconSun : IconMoon,
      onClick: toggleTheme,
    },
    { label: 'Settings', icon: IconSettings, onClick: () => setSettingsOpen(true) },
  ]

  return (
    <div className={classes.shell} data-mobile={isMobile || undefined}>
      {isMobile ? (
        <header className={classes.topbar}>
          <Text className={classes.teamName} truncate>
            {team?.name ?? 'Fantasy HQ'}
          </Text>
          {actions.map((a) => (
            <ActionIcon key={a.label} className={classes.item} onClick={a.onClick} loading={a.loading} aria-label={a.label}>
              <a.icon {...ICON_LG} />
            </ActionIcon>
          ))}
        </header>
      ) : (
        <aside className={classes.rail}>
          <nav className={classes.nav} aria-label="Primary">
            {NAV.map((item) => (
              <Tooltip key={item.path} label={item.label} position="right">
                <Link
                  to={item.path}
                  className={classes.item}
                  aria-label={item.label}
                  aria-current={isNavActive(item, pathname) ? 'page' : undefined}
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
            {actions.map((a) => (
              <Tooltip key={a.label} label={a.tip ?? a.label} position="right">
                <ActionIcon className={classes.item} onClick={a.onClick} loading={a.loading} aria-label={a.label}>
                  <a.icon {...ICON_LG} />
                </ActionIcon>
              </Tooltip>
            ))}
          </div>
        </aside>
      )}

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
      {isMobile && <BottomNav pathname={pathname} />}

      <CommandMenu
        opened={commandOpen}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={toggleTheme}
        onRefresh={onRefresh}
        onSettings={() => setSettingsOpen(true)}
        onAssistant={openAssistant}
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
