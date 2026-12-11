import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ChatPanelContext, type ChatPanelValue } from './useChatPanel'

const STORAGE_KEY = 'fantasy-hq:chat-panel'

function load(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null) return saved === '1'
  } catch {
    /* storage blocked */
  }
  // First visit: open on screens wide enough to hold it next to the content.
  return window.innerWidth >= 1280
}

/**
 * Open/closed state of the docked assistant on the home page, plus its Cmd/Ctrl+J shortcut.
 * From any other page the shortcut goes home and opens the panel.
 */
export function ChatPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpenState] = useState(load)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
    } catch {
      /* non-essential */
    }
  }, [])
  const toggle = useCallback(() => setOpen(!open), [open, setOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        if (pathname !== '/') {
          navigate('/')
          setOpen(true)
        } else setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, pathname, navigate, setOpen])

  const value = useMemo<ChatPanelValue>(() => ({ open, setOpen, toggle }), [open, setOpen, toggle])
  return <ChatPanelContext.Provider value={value}>{children}</ChatPanelContext.Provider>
}
