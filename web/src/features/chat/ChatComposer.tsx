import { ActionIcon, Textarea, Tooltip } from '@mantine/core'
import { IconArrowUp, IconPlayerStopFilled } from '@tabler/icons-react'
import { useState, type KeyboardEvent } from 'react'
import classes from './Chat.module.css'

// Matches the server's ChatMessage limit.
const MAX_LENGTH = 4000

interface Props {
  onSend: (text: string) => void
  onStop: () => void
  busy: boolean
  disabled: boolean
}

/** Pinned to the bottom of the assistant panel. Enter sends, Shift+Enter adds a new line. */
export function ChatComposer({ onSend, onStop, busy, disabled }: Props) {
  const [text, setText] = useState('')
  const canSend = !busy && !disabled && text.trim().length > 0

  const submit = () => {
    if (!canSend) return
    onSend(text)
    setText('')
  }
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className={classes.composerBar}>
      <div className={classes.composer}>
        <Textarea
          aria-label="Message Claude"
          placeholder={disabled ? 'Claude is not configured' : 'Ask about your team'}
          value={text}
          onChange={(e) => setText(e.currentTarget.value)}
          onKeyDown={onKeyDown}
          autosize
          minRows={1}
          maxRows={6}
          maxLength={MAX_LENGTH}
          variant="unstyled"
          size="sm"
          disabled={disabled}
          className={classes.input}
        />
        {busy ? (
          <Tooltip label="Stop">
            <ActionIcon size="md" variant="filled" color="gray" onClick={onStop} aria-label="Stop">
              <IconPlayerStopFilled size={14} />
            </ActionIcon>
          </Tooltip>
        ) : (
          <ActionIcon size="md" variant="filled" color="accent" onClick={submit} disabled={!canSend} aria-label="Send">
            <IconArrowUp size={16} stroke={1.5} />
          </ActionIcon>
        )}
      </div>
      <div className={classes.hint}>Enter to send. Suggestions only: you make the moves in ESPN.</div>
    </div>
  )
}
