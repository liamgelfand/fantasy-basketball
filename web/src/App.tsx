import { Button, Center, Skeleton, Stack, Text, Title } from '@mantine/core'
import { lazy, Suspense, type ComponentType } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout'

// Each page is its own chunk, so the first load only ships the page you land on.
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(() => load().then((m) => ({ default: m[name] })))
}

const HomePage = page(() => import('./features/home/HomePage'), 'HomePage')
const MatchupPage = page(() => import('./features/matchup/MatchupPage'), 'MatchupPage')
const RosterPage = page(() => import('./features/roster/RosterPage'), 'RosterPage')
const PickupsPage = page(() => import('./features/pickups/PickupsPage'), 'PickupsPage')
const TradesPage = page(() => import('./features/trades/TradesPage'), 'TradesPage')
const LeaguePage = page(() => import('./features/league/LeaguePage'), 'LeaguePage')

const routes: [string | undefined, ComponentType][] = [
  [undefined, HomePage],
  ['matchup', MatchupPage],
  ['roster', RosterPage],
  ['pickups', PickupsPage],
  ['trades', TradesPage],
  ['league', LeaguePage],
]

// The old eight pages folded into five: these paths still work.
const redirects: [string, string][] = [
  ['free-agents', '/pickups'],
  ['simulator', '/pickups?view=simulator'],
  ['report', '/league?view=report'],
]

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {routes.map(([path, Page]) => {
          const element = (
            <Suspense fallback={<PageLoader />}>
              <Page />
            </Suspense>
          )
          return path ? <Route key={path} path={path} element={element} /> : <Route key="index" index element={element} />
        })}
        {redirects.map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function PageLoader() {
  return (
    <Stack gap={1} aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} h={30} opacity={1 - i * 0.12} />
      ))}
    </Stack>
  )
}

function NotFound() {
  return (
    <Center mih={400}>
      <Stack align="center">
        <Title order={2}>Page not found</Title>
        <Text c="dimmed">That page doesn't exist.</Text>
        <Button component={Link} to="/">
          Back home
        </Button>
      </Stack>
    </Center>
  )
}
