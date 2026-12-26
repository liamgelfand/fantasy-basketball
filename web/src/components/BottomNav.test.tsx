import { screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { renderWithTheme } from '../test/render'
import { useIsMobile } from '../lib/useIsMobile'
import { BottomNav } from './BottomNav'

const realMatchMedia = window.matchMedia
afterEach(() => {
  window.matchMedia = realMatchMedia
})

function setViewport(mobile: boolean) {
  window.matchMedia = ((query: string) => ({
    ...realMatchMedia(query),
    matches: mobile,
  })) as typeof window.matchMedia
}

function Probe() {
  return <span>{useIsMobile() ? 'mobile' : 'desktop'}</span>
}

describe('BottomNav', () => {
  it('renders the five destinations with labels and marks the active one', () => {
    renderWithTheme(
      <MemoryRouter initialEntries={['/roster']}>
        <BottomNav pathname="/roster" />
      </MemoryRouter>,
    )
    const links = screen.getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(['Home', 'Roster', 'Pickups', 'Trades', 'League'])
    expect(screen.getByRole('link', { name: 'Roster' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('lights Home up on the full matchup page', () => {
    renderWithTheme(
      <MemoryRouter>
        <BottomNav pathname="/matchup" />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
  })

  it('useIsMobile follows the viewport query', () => {
    setViewport(true)
    const { unmount } = renderWithTheme(<Probe />)
    expect(screen.getByText('mobile')).toBeInTheDocument()
    unmount()
    setViewport(false)
    renderWithTheme(<Probe />)
    expect(screen.getByText('desktop')).toBeInTheDocument()
  })
})
