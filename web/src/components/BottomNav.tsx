import { Link } from 'react-router'
import { ICON_LG, isNavActive, NAV } from '../nav'
import classes from './BottomNav.module.css'

/** Phone navigation: the five destinations as a fixed tab bar, clear of the home indicator. */
export function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav className={classes.bar} aria-label="Primary">
      {NAV.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={classes.tab}
          aria-current={isNavActive(item, pathname) ? 'page' : undefined}
        >
          <item.icon {...ICON_LG} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  )
}
