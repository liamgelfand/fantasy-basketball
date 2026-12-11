import { Box, Collapse, Loader, Text, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react'
import { Markdown } from '../../components/Markdown'
import classes from './Chat.module.css'
import type { ChatTurn } from './useChat'

/** User messages sit on a subtle surface; assistant text sits directly on the page. */
export function ChatMessage({ turn }: { turn: ChatTurn }) {
  if (turn.role === 'notice') {
    return <Text className={classes.notice}>{turn.text}</Text>
  }
  if (turn.role === 'user') {
    return <div className={classes.userMessage}>{turn.text}</div>
  }
  return (
    <div className={classes.assistant}>
      <ToolTrail tools={turn.tools} pending={turn.status === 'pending'} />
      {turn.status === 'pending' && !turn.text ? null : turn.status === 'error' ? (
        <Text size="sm" className="neg">
          {turn.text}
        </Text>
      ) : (
        <Markdown>{turn.text}</Markdown>
      )}
    </div>
  )
}

function ToolTrail({ tools, pending }: { tools: string[]; pending: boolean }) {
  const [opened, { toggle }] = useDisclosure(false)
  if (!pending && !tools.length) return null
  const Chevron = opened ? IconChevronDown : IconChevronRight
  const latest = tools[tools.length - 1]
  return (
    <Box>
      <UnstyledButton onClick={toggle} disabled={!tools.length} className={classes.toolToggle}>
        {pending && <Loader size={12} type="oval" />}
        <span>
          {pending
            ? latest
              ? `Checking ${latest}...`
              : 'Thinking...'
            : `Looked at ${tools.length} data source${tools.length === 1 ? '' : 's'}`}
        </span>
        {tools.length > 0 && <Chevron size={12} stroke={1.5} />}
      </UnstyledButton>
      <Collapse expanded={opened}>
        <div className={classes.toolList}>
          {tools.map((t, i) => (
            <Text key={i} size="xs" c="dimmed" ff="monospace">
              {t}
            </Text>
          ))}
        </div>
      </Collapse>
    </Box>
  )
}
