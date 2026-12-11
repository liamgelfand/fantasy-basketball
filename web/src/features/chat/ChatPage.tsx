import { Alert, Button, Center, Group, ScrollArea, SimpleGrid, Stack, Text, ThemeIcon, Title, UnstyledButton } from '@mantine/core'
import { IconMessageChatbot, IconPlus } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'
import { useMeta } from '../../api/queries'
import classes from './Chat.module.css'
import { ChatComposer } from './ChatComposer'
import { ChatMessage } from './ChatMessage'
import { useChat } from './useChat'

const SUGGESTIONS = [
  { text: 'Who should I pick up this week and who do I drop?' },
  { text: 'Any injury news I should act on?' },
  { text: 'Find me a trade that fixes my weakest spot.' },
]
const CATEGORY_SUGGESTION = { text: 'Which categories should I chase or concede this week?' }
const POINTS_SUGGESTION = { text: 'Where can I squeeze in extra starts this week?' }

export function ChatPage() {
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
    <div className={classes.page}>
      <Group justify="space-between" px="lg" py="sm" className={classes.toolbar}>
        <Group gap="xs">
          <ThemeIcon variant="light" radius="sm">
            <IconMessageChatbot size={18} />
          </ThemeIcon>
          <div>
            <Text fw={700} size="sm">
              Ask Claude
            </Text>
            <Text size="xs" c="dimmed">
              Reads your live league, simulates moves, checks the news{meta.data && ` · ${meta.data.model}`}
            </Text>
          </div>
        </Group>
        <Button variant="default" size="xs" leftSection={<IconPlus size={14} />} onClick={reset} disabled={!turns.length}>
          New chat
        </Button>
      </Group>

      <ScrollArea className={classes.messages} viewportRef={viewport} type="auto" offsetScrollbars>
        <Stack className={classes.thread} gap="lg">
          {meta.data && !meta.data.chat_enabled && (
            <Alert color="yellow" variant="light" title="Claude isn't set up">
              Install Claude Code and log in (run claude, then /login), then restart the server.
            </Alert>
          )}
          {turns.length === 0 ? (
            <Center className={classes.empty}>
              <Stack align="center" gap="md" maw={640}>
                <Title order={2} ta="center">
                  Ask about your team
                </Title>
                <Text c="dimmed" size="sm" ta="center">
                  Ask anything about your team. Claude pulls rosters, projections, free agents and news before answering.
                </Text>
                <SimpleGrid cols={{ base: 1, sm: 2 }} w="100%">
                  {suggestions.map((s) => (
                    <UnstyledButton
                      key={s.text}
                      className={classes.suggestion}
                      onClick={() => send(s.text)}
                      disabled={disabled}
                    >
                      <Text span size="sm">
                        {s.text}
                      </Text>
                    </UnstyledButton>
                  ))}
                </SimpleGrid>
              </Stack>
            </Center>
          ) : (
            turns.map((t) => <ChatMessage key={t.id} turn={t} />)
          )}
        </Stack>
      </ScrollArea>

      <ChatComposer onSend={send} onStop={stop} busy={busy} disabled={disabled} />
    </div>
  )
}
