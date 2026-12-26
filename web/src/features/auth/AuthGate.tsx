import { Button, Center, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ApiError, UNAUTHORIZED_EVENT } from '../../api/client'
import { api } from '../../api/endpoints'
import { Auth } from './useAuth'

const AUTH_KEY = ['auth']

/** Shows the login screen when the server has APP_PASSWORD set and there is no valid session. */
export function AuthGate({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const status = useQuery({ queryKey: AUTH_KEY, queryFn: ({ signal }) => api.authStatus(signal), staleTime: Infinity })

  useEffect(() => {
    const onUnauthorized = () => queryClient.setQueryData(AUTH_KEY, { required: true, authenticated: false })
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [queryClient])

  if (status.isPending) return null
  // If the status call itself fails, fall through: the pages show their own errors.
  const data = status.data
  if (data?.required && !data.authenticated) {
    return (
      <LoginScreen
        onLogin={() => {
          queryClient.clear()
          queryClient.setQueryData(AUTH_KEY, { required: true, authenticated: true })
        }}
      />
    )
  }
  const logout = data?.required
    ? () => {
        void api.logout().finally(() => {
          queryClient.clear()
          queryClient.setQueryData(AUTH_KEY, { required: true, authenticated: false })
        })
      }
    : null
  return <Auth.Provider value={{ logout }}>{children}</Auth.Provider>
}

export function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.login(password)
      onLogin()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server')
      setBusy(false)
    }
  }

  return (
    <Center mih="100vh" p="md">
      <Paper component="form" onSubmit={submit} withBorder p="lg" w={340} maw="100%">
        <Stack>
          <Title order={3}>Fantasy HQ</Title>
          <Text size="sm" c="dimmed">
            Enter the password to continue.
          </Text>
          <PasswordInput
            label="Password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            error={error}
          />
          <Button type="submit" loading={busy} disabled={!password}>
            Sign in
          </Button>
        </Stack>
      </Paper>
    </Center>
  )
}
