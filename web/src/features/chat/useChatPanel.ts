import { createContext, useContext } from 'react'

export interface ChatPanelValue {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

export const ChatPanelContext = createContext<ChatPanelValue | null>(null)

export function useChatPanel(): ChatPanelValue {
  const ctx = useContext(ChatPanelContext)
  if (!ctx) throw new Error('useChatPanel must be used inside <ChatPanelProvider>')
  return ctx
}
