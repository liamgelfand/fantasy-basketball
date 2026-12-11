import {
  ActionIcon,
  Alert,
  Drawer,
  Kbd,
  Skeleton,
  Text,
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import { useLocalStorage } from '@mantine/hooks'
import { notifications } from '@mantine/notifications'
import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMenu2,
  IconMessage,
  IconMoon,
  IconPlugConnectedX,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconSun,
} from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { useMeta, useRefresh } from '../api/queries'
import { ChatDock } from '../features/chat/ChatDock'
import { ChatPanelProvider } from '../features/chat/ChatPanelProvider'
import { useChatPanel } from '../features/chat/useChatPanel'
import { ICON, NAV, navLabel } from '../nav'
import { useSettings } from '../state/useSettings'
import classes from './AppLayout.module.css'
import { CommandMenu } from './CommandMenu'
import { SettingsPanel } from './SettingsPanel'

export function AppLayout() {
  return (
    <ChatPanelProvider>
      <Shell />
    </ChatPanelProvider>
  )
}

function Shell() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const meta = useMeta()
  const refresh = useRefresh()
  const chatPanel = useChatPanel()
  const { setColorScheme } = useMantineColorScheme()
  const scheme = useComputedColorScheme('light')
  const { params, reset } = useSettings()
  const [collapsed, setCollapsed] = useLocalStorage({ key: 'fantasy-hq:sidebar-collapsed', defaultValue: false })
  const [mobileNav, setMobileNav] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const isHome = pathname === '/'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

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

  const loadedAt = meta.data
    ? new Date(meta.data.loaded_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : null
  const team = meta.data?.my_team

  return (
    <div className={classes.shell} data-collapsed={collapsed || undefined} data-mobile-open={mobileNav || undefined}>
      <aside className={classes.sidebar} aria-label="Primary">
        <div className={classes.team}>
          {team ? (
            <>
              <Text className={classes.abbrev}>{team.abbrev.slice(0, 3)}</Text>
              <div className={classes.teamText}>
                <Text className={classes.teamName} truncate>
                  {team.name}
                </Text>
                <Text className={classes.teamMeta} truncate>
                  {team.record} · #{team.standing} of {meta.data!.teams.length}
                </Text>
              </div>
            </>
          ) : (
            <Skeleton h={32} />
          )}
        </div>

        <nav className={classes.nav}>
          {NAV.map((item) => (
            <Tooltip key={item.path} label={item.label} position="right" disabled={!collapsed}>
              <NavLink to={item.path} end={item.path === '/'} className={classes.item} onClick={() => setMobileNav(false)}>
                <item.icon {...ICON} />
                <span className={classes.itemLabel}>{item.label}</span>
              </NavLink>
            </Tooltip>
          ))}
        </nav>

        <div className={classes.sidebarFoot}>
          <Tooltip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} position="right" disabled={!collapsed}>
            <UnstyledButton className={classes.item} onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? <IconLayoutSidebarLeftExpand {...ICON} /> : <IconLayoutSidebarLeftCollapse {...ICON} />}
              <span className={classes.itemLabel}>Collapse</span>
            </UnstyledButton>
          </Tooltip>
        </div>
      </aside>
      <div className={classes.scrim} onClick={() => setMobileNav(false)} />

      <div className={classes.body}>
        <header className={classes.topbar}>
          <ActionIcon
            className={classes.menuButton}
            aria-label="Open navigation"
            onClick={() => setMobileNav(true)}
          >
            <IconMenu2 {...ICON} />
          </ActionIcon>
          <nav className={classes.crumbs} aria-label="Breadcrumb">
            {meta.data && (
              <>
                <span className={classes.crumbRoot}>{meta.data.name}</span>
                <span className={classes.crumbSep}>/</span>
              </>
            )}
            <span className={classes.crumbCurrent}>{navLabel(pathname)}</span>
          </nav>

          <div className={classes.actions}>
            {loadedAt && (
              <Text className={classes.asOf} visibleFrom="md">
                Data as of {loadedAt}
              </Text>
            )}
            <UnstyledButton className={classes.search} onClick={() => setCommandOpen(true)} aria-label="Open command menu">
              <IconSearch {...ICON} />
              <span className={classes.searchLabel}>Search</span>
              <Kbd size="xs">Ctrl K</Kbd>
            </UnstyledButton>
            <Tooltip label="Refresh from ESPN">
              <ActionIcon onClick={onRefresh} loading={refresh.isPending} aria-label="Refresh from ESPN">
                <IconRefresh {...ICON} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={scheme === 'dark' ? 'Light mode' : 'Dark mode'}>
              <ActionIcon onClick={toggleTheme} aria-label="Toggle color scheme">
                {scheme === 'dark' ? <IconSun {...ICON} /> : <IconMoon {...ICON} />}
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Settings">
              <ActionIcon onClick={() => setSettingsOpen(true)} aria-label="Settings">
                <IconSettings {...ICON} />
              </ActionIcon>
            </Tooltip>
            {isHome && (
              <Tooltip label={chatPanel.open ? 'Hide assistant (Ctrl J)' : 'Show assistant (Ctrl J)'}>
                <ActionIcon
                  onClick={chatPanel.toggle}
                  aria-label="Toggle assistant"
                  aria-pressed={chatPanel.open}
                  data-active={chatPanel.open || undefined}
                  className={classes.toggle}
                >
                  <IconMessage {...ICON} />
                </ActionIcon>
              </Tooltip>
            )}
          </div>
        </header>

        <div className={classes.content}>
          <main className={classes.main}>
            {meta.isError && !staleSettings && (
              <Alert color="red" variant="light" icon={<IconPlugConnectedX {...ICON} />} title="Can't reach your league" mb="lg">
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
          {isHome && <ChatDock />}
        </div>
      </div>

      <CommandMenu
        opened={commandOpen}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={toggleTheme}
        onRefresh={onRefresh}
        onSettings={() => setSettingsOpen(true)}
        onAssistant={() => {
          if (isHome) chatPanel.toggle()
          else {
            navigate('/')
            chatPanel.setOpen(true)
          }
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
