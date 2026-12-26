import { fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithTheme } from '../../test/render'
import { LoginScreen } from './AuthGate'

describe('LoginScreen', () => {
  afterEach(() => vi.restoreAllMocks())

  it('signs in with the typed password', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
    const onLogin = vi.fn()
    renderWithTheme(<LoginScreen onLogin={onLogin} />)
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'hunter2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(onLogin).toHaveBeenCalled())
    expect(fetchMock.mock.calls[0][0]).toBe('/api/login')
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({ password: 'hunter2' })
  })

  it('shows the server message on a wrong password', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Wrong password' }), { status: 401 }),
    )
    const onLogin = vi.fn()
    renderWithTheme(<LoginScreen onLogin={onLogin} />)
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'x' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Wrong password')).toBeInTheDocument()
    expect(onLogin).not.toHaveBeenCalled()
  })
})
