import { ActionIcon, Alert, ScrollArea, Text, Tooltip, UnstyledButton } from '@mantine/core'
import { IconEdit, IconLayoutSidebarRightCollapse } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'
import { useMeta } from '../../api/queries'
import { ICON } from '../../nav'
import classes from './Chat.module.css'
import { ChatComposer } from './ChatComposer'
import { ChatMessage } from './ChatMessage'
import { useChat } from './useChat'
import { useChatPanel } from './useChatPanel'

const SUGGESTIONS = [
  'Who should I pick up this week and who do I drop?',
  'Any injury news I should act on?',
  'Find me a trade that fixes my weakest spot.',
]
const CATEGORY_SUGGESTION = 'Which categories should I chase or concede this week?'
const POINTS_SUGGESTION = 'Where can I squeeze in extra starts this week?'

/** The assistant, docked to the right of the home page. Collapses with the toggle or Ctrl/Cmd+J. */
export function ChatDock() {
  const { open, setOpen } = useChatPanel()
  const meta = useMeta()
  const { turns, busy, send, reset, stop } = useChat()
  const viewport = useRef<HTMLDivElement>(null)
  const last = turns[turns.length - 1]

  // Follow the conversation: keep the newest message (and live tool progress) in view.
  useEffect(() => {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: 'smooth' })
  }, [turns.length, last?.tools.length, last?.text])

  const disabled = meta.data ? !meta.data.chat_enabled : true
  const suggestions = [...SUGGESTIONS, meta.data?.is_points ? POINTS_SUGGESTION : CATEGORY_SUGGESTION]

  return (
    <aside className={classes.dock} data-open={open || undefined} aria-label="Assistant" inert={!open}>
      <div className={classes.dockInner}>
        <div className={classes.header}>
          <div className={classes.headerTitle}>
            <Text className={classes.title}>Assistant</Text>
            {meta.data && <Text className={classes.model}>{meta.data.model}</Text>}
          </div>
          <Tooltip label="New chat">
            <ActionIcon onClick={reset} disabled={!turns.length} aria-label="New chat">
              <IconEdit {...ICON} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Hide (Ctrl J)">
            <ActionIcon onClick={() => setOpen(false)} aria-label="Hide assistant">
              <IconLayoutSidebarRightCollapse {...ICON} />
            </ActionIcon>
          </Tooltip>
        </div>

        <ScrollArea className={classes.messages} viewportRef={viewport} type="auto">
          <div className={classes.thread}>
            {meta.data && !meta.data.chat_enabled && (
              <Alert color="yellow" variant="light" title="Claude isn't set up">
                Install Claude Code and log in (run claude, then /login), then restart the server.
              </Alert>
            )}
            {turns.length === 0 ? (
              <div className={classes.empty}>
                <Text size="sm" c="dimmed">
                  Reads your live league, simulates moves and checks the news before it answers.
                </Text>
                <div className={classes.chips}>
                  {suggestions.map((s) => (
                    <UnstyledButton key={s} className={classes.chip} onClick={() => send(s)} disabled={disabled}>
                      {s}
                    </UnstyledButton>
                  ))}
                </div>
              </div>
            ) : (
              turns.map((t) => <ChatMessage key={t.id} turn={t} />)
            )}
          </div>
        </ScrollArea>

        <ChatComposer onSend={send} onStop={stop} busy={busy} disabled={disabled} />
      </div>
    </aside>
  )
}
