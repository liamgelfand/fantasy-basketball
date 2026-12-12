import { ActionIcon, Alert, Text, Tooltip, UnstyledButton } from '@mantine/core'
import { IconEdit } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'
import { useMeta } from '../../api/queries'
import { ICON } from '../../nav'
import classes from './Chat.module.css'
import { ChatComposer } from './ChatComposer'
import { ChatMessage } from './ChatMessage'
import { useChat } from './useChat'

const SUGGESTIONS = [
  'Who should I pick up this week and who do I drop?',
  'Any injury news I should act on?',
  'Find me a trade that fixes my weakest spot.',
]
const CATEGORY_SUGGESTION = 'Which categories should I chase or concede this week?'
const POINTS_SUGGESTION = 'Where can I squeeze in extra starts this week?'

/** The assistant is the Home page: a centered column, the thread scrolling, the composer pinned below it. */
export function ChatPanel() {
  const meta = useMeta()
  const { turns, busy, send, reset, stop } = useChat()
  const viewport = useRef<HTMLDivElement>(null)
  const last = turns[turns.length - 1]

  // Follow the conversation: keep the newest message (and live tool progress) in view.
  useEffect(() => {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: 'smooth' })
  }, [turns.length, last?.tools.length, last?.text])

  const disabled = meta.data ? !meta.data.chat_enabled : true
  const suggestions = [...SUGGESTIONS.slice(0, 2), meta.data?.is_points ? POINTS_SUGGESTION : CATEGORY_SUGGESTION]

  return (
    <section className={classes.panel} aria-label="Assistant">
      <Tooltip label="New chat" position="left">
        <ActionIcon className={classes.newChat} onClick={reset} disabled={!turns.length} aria-label="New chat">
          <IconEdit {...ICON} />
        </ActionIcon>
      </Tooltip>

      <div className={classes.messages} ref={viewport}>
        <div className={classes.thread}>
          {meta.data && !meta.data.chat_enabled && (
            <Alert color="yellow" variant="light" title="Claude isn't set up">
              Install Claude Code and log in (run claude, then /login), then restart the server.
            </Alert>
          )}
          {turns.length === 0 ? (
            <div className={classes.empty}>
              <Text className={classes.emptyTitle}>Ask about your team</Text>
              <Text size="sm" c="dimmed">
                Reads your live league, simulates moves and checks the news before it answers.
              </Text>
            </div>
          ) : (
            turns.map((t) => <ChatMessage key={t.id} turn={t} />)
          )}
        </div>
      </div>

      <div className={classes.bottom}>
        {turns.length === 0 && (
          <div className={classes.chips}>
            {suggestions.map((s) => (
              <UnstyledButton key={s} className={classes.chip} onClick={() => send(s)} disabled={disabled}>
                {s}
              </UnstyledButton>
            ))}
          </div>
        )}
        <ChatComposer onSend={send} onStop={stop} busy={busy} disabled={disabled} autoFocus />
        <div className={classes.hint}>
          Enter to send. Suggestions only: you make the moves in ESPN.
          {meta.data && <span className={classes.model}> {meta.data.model}</span>}
        </div>
      </div>
    </section>
  )
}
