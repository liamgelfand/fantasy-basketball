import { Button, Group, Text, Textarea } from '@mantine/core'
import { useState } from 'react'
import { useNotes, useSaveNotes } from '../api/queries'

export const MAX_NOTES_CHARS = 4000

/** Free-text league notes the assistant reads with every question. */
export function LeagueNotes() {
  const notes = useNotes()
  const save = useSaveNotes()
  if (!notes.data) return null
  return (
    <NotesEditor
      key={notes.data.text}
      saved={notes.data.text}
      saving={save.isPending}
      error={save.isError ? save.error.message : null}
      onSave={(text) => save.mutate(text)}
    />
  )
}

export function NotesEditor({
  saved,
  saving,
  error,
  onSave,
}: {
  saved: string
  saving: boolean
  error: string | null
  onSave: (text: string) => void
}) {
  const [text, setText] = useState(saved)
  const dirty = text.trim() !== saved
  return (
    <div>
      <Textarea
        size="xs"
        label="League notes"
        description="Rules, habits and preferences. Claude reads them with every question."
        placeholder="e.g. Never drop my rookies. Max 3 adds a week even if the league allows more."
        autosize
        minRows={4}
        maxRows={10}
        maxLength={MAX_NOTES_CHARS}
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        error={error}
      />
      <Group justify="space-between" mt={4}>
        <Text size="xs" c="dimmed">
          {text.length} / {MAX_NOTES_CHARS}
        </Text>
        <Button size="xs" variant="default" disabled={!dirty} loading={saving} onClick={() => onSave(text)}>
          Save notes
        </Button>
      </Group>
    </div>
  )
}
