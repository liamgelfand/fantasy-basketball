import { ActionIcon, Button, Tooltip } from '@mantine/core'
import { IconArrowLeft, IconLayoutSidebarRight, IconMessage, IconX } from '@tabler/icons-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useIsMobile } from '../../lib/useIsMobile'
import { ICON } from '../../nav'
import { ChatPanel } from '../chat/ChatPanel'
import classes from './Home.module.css'
import { Snapshot } from './Snapshot'

/** Home: the assistant fills the page; the week's snapshot sits beside it (behind a toggle when narrow). */
export function HomePage() {
  const isMobile = useIsMobile()
  return isMobile ? <MobileHome /> : <DesktopHome />
}

/** Phones: the snapshot stacks on its own; the assistant is a full-screen view behind `?chat=1`. */
function MobileHome() {
  const [params, setParams] = useSearchParams()
  if (params.has('chat')) {
    return (
      <div className={classes.mobileChat}>
        <div className={classes.mobileChatHead}>
          <ActionIcon
            className={classes.mobileBack}
            onClick={() => setParams({}, { replace: true })}
            aria-label="Back to Home"
          >
            <IconArrowLeft {...ICON} />
          </ActionIcon>
          <span>Assistant</span>
        </div>
        <div className={classes.mobileChatBody}>
          <ChatPanel />
        </div>
      </div>
    )
  }
  return (
    <div className={classes.mobileHome}>
      <Button
        fullWidth
        size="md"
        leftSection={<IconMessage {...ICON} />}
        onClick={() => setParams({ chat: '1' })}
      >
        Ask the assistant
      </Button>
      <Snapshot />
    </div>
  )
}

function DesktopHome() {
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
