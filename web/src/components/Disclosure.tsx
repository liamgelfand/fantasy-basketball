import { Collapse, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { ICON } from '../nav'
import classes from './Disclosure.module.css'

interface Props {
  title: ReactNode
  /** Quiet text next to the title (a count, a summary). */
  meta?: ReactNode
  defaultOpen?: boolean
  children: ReactNode
}

/** Secondary detail behind a one-line toggle, so a page shows one primary thing at a time. */
export function Disclosure({ title, meta, defaultOpen = false, children }: Props) {
  const [opened, { toggle }] = useDisclosure(defaultOpen)
  const Chevron = opened ? IconChevronDown : IconChevronRight
  return (
    <div className={classes.root}>
      <UnstyledButton className={classes.toggle} onClick={toggle} aria-expanded={opened}>
        <Chevron {...ICON} />
        <span className={classes.title}>{title}</span>
        {meta && <span className={classes.meta}>{meta}</span>}
      </UnstyledButton>
      <Collapse expanded={opened}>
        <div className={classes.body}>{children}</div>
      </Collapse>
    </div>
  )
}
