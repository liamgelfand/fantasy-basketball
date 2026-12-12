import { ActionIcon, Tooltip } from '@mantine/core'
import { IconLayoutSidebarRight, IconX } from '@tabler/icons-react'
import { useState } from 'react'
import { ICON } from '../../nav'
import { ChatPanel } from '../chat/ChatPanel'
import classes from './Home.module.css'
import { Snapshot } from './Snapshot'

/** Home: the assistant fills the page; the week's snapshot sits beside it (behind a toggle when narrow). */
export function HomePage() {
  const [snapshotOpen, setSnapshotOpen] = useState(false)
  return (
    <div className={classes.home} data-home data-snapshot-open={snapshotOpen || undefined}>
      <div className={classes.chat}>
        <ChatPanel />
        <Tooltip label="Matchup snapshot" position="left">
          <ActionIcon
            className={classes.snapToggle}
            onClick={() => setSnapshotOpen(true)}
            aria-label="Show matchup snapshot"
          >
            <IconLayoutSidebarRight {...ICON} />
          </ActionIcon>
        </Tooltip>
      </div>
      <aside className={classes.side} aria-label="Matchup snapshot">
        <ActionIcon
          className={classes.snapClose}
          onClick={() => setSnapshotOpen(false)}
          aria-label="Hide matchup snapshot"
        >
          <IconX {...ICON} />
        </ActionIcon>
        <Snapshot />
      </aside>
    </div>
  )
}
