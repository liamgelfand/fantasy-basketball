import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core'

/* The whole look is defined here, once: OKLCH colors, a 4px spacing scale, 6/8/12px radii and three
   font weights. Components read Mantine variables plus the --fbb-* ones from `cssVariablesResolver`.
   Hue 265 tints every neutral; the accent (hue 262) is reserved for primary buttons, the focus ring,
   links and selected state. Green / red / amber appear only on data and always come with a sign or
   an arrow. Tuples use the `L% C H` form because Mantine's contrast helpers read lightness from it. */

const accent: MantineColorsTuple = [
  'oklch(97% 0.015 262)',
  'oklch(94% 0.03 262)',
  'oklch(88% 0.06 262)',
  'oklch(80% 0.1 262)',
  'oklch(72% 0.14 262)',
  'oklch(63% 0.17 262)',
  'oklch(55% 0.19 262)',
  'oklch(48% 0.18 262)',
  'oklch(41% 0.15 262)',
  'oklch(34% 0.12 262)',
]

// Light-mode neutrals.
const gray: MantineColorsTuple = [
  'oklch(98% 0.003 265)',
  'oklch(96% 0.004 265)',
  'oklch(92% 0.004 265)',
  'oklch(88% 0.005 265)',
  'oklch(76% 0.007 265)',
  'oklch(62% 0.01 265)',
  'oklch(52% 0.012 265)',
  'oklch(42% 0.012 265)',
  'oklch(32% 0.012 265)',
  'oklch(22% 0.01 265)',
]

// Dark mode is its own scale: 0 is text, 2 muted text, 4 hairlines, 6 surface, 7 page. Lighter = higher.
const dark: MantineColorsTuple = [
  'oklch(97% 0 0)',
  'oklch(86% 0.006 265)',
  'oklch(70% 0.01 265)',
  'oklch(55% 0.01 265)',
  'oklch(27% 0.008 265)',
  'oklch(22% 0.007 265)',
  'oklch(18% 0.006 265)',
  'oklch(14.5% 0.005 265)',
  'oklch(12% 0.004 265)',
  'oklch(10% 0.004 265)',
]

// Data colors only (good / bad / caution): low saturation, 6 on light, 4 on dark.
const teal: MantineColorsTuple = [
  'oklch(96% 0.02 160)',
  'oklch(92% 0.04 160)',
  'oklch(86% 0.07 160)',
  'oklch(79% 0.09 160)',
  'oklch(74% 0.11 160)',
  'oklch(62% 0.11 160)',
  'oklch(52% 0.11 160)',
  'oklch(44% 0.1 160)',
  'oklch(36% 0.08 160)',
  'oklch(28% 0.06 160)',
]
const red: MantineColorsTuple = [
  'oklch(96% 0.02 25)',
  'oklch(92% 0.04 25)',
  'oklch(86% 0.07 25)',
  'oklch(78% 0.1 25)',
  'oklch(72% 0.13 25)',
  'oklch(62% 0.15 25)',
  'oklch(54% 0.16 25)',
  'oklch(46% 0.14 25)',
  'oklch(38% 0.11 25)',
  'oklch(30% 0.08 25)',
]
const yellow: MantineColorsTuple = [
  'oklch(97% 0.03 85)',
  'oklch(94% 0.06 85)',
  'oklch(89% 0.09 85)',
  'oklch(84% 0.12 85)',
  'oklch(80% 0.13 85)',
  'oklch(72% 0.13 80)',
  'oklch(58% 0.12 75)',
  'oklch(48% 0.1 75)',
  'oklch(40% 0.08 75)',
  'oklch(32% 0.06 75)',
]
const orange: MantineColorsTuple = [
  'oklch(97% 0.02 60)',
  'oklch(94% 0.04 60)',
  'oklch(88% 0.07 60)',
  'oklch(82% 0.1 60)',
  'oklch(76% 0.13 55)',
  'oklch(68% 0.14 55)',
  'oklch(58% 0.14 50)',
  'oklch(49% 0.12 50)',
  'oklch(40% 0.1 50)',
  'oklch(32% 0.07 50)',
]

// Chart series: strong neutral for you, quiet neutral for them.
export const ME_COLOR = 'var(--fbb-chart-me)'
export const OPP_COLOR = 'var(--fbb-chart-opp)'

export const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

export const theme = createTheme({
  primaryColor: 'accent',
  primaryShade: { light: 6, dark: 6 },
  colors: { accent, gray, dark, teal, red, yellow, orange },
  white: 'oklch(99.5% 0.002 265)',
  black: 'oklch(20% 0.01 265)',
  fontFamily: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
  fontFamilyMonospace: '"Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  headings: {
    fontFamily: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '1.5rem', lineHeight: '1.25' },
      h2: { fontSize: '1.25rem', lineHeight: '1.3' },
      h3: { fontSize: '1rem', lineHeight: '1.4' },
      h4: { fontSize: '0.875rem', lineHeight: '1.43' },
      h5: { fontSize: '0.8125rem', lineHeight: '1.4' },
      h6: { fontSize: '0.75rem', lineHeight: '1.4' },
    },
  },
  fontSizes: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem', lg: '1rem', xl: '1.25rem' },
  lineHeights: { xs: '1.33', sm: '1.4', md: '1.43', lg: '1.5', xl: '1.4' },
  spacing: { xs: '0.25rem', sm: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem' },
  radius: { xs: '2px', sm: '4px', md: '6px', lg: '8px', xl: '12px' },
  defaultRadius: 'md',
  shadows: {
    xs: 'none',
    sm: 'none',
    md: '0 4px 12px oklch(0.2 0.01 265 / 0.1), 0 0 0 1px oklch(0.2 0.01 265 / 0.06)',
    lg: '0 8px 24px oklch(0.2 0.01 265 / 0.14), 0 0 0 1px oklch(0.2 0.01 265 / 0.06)',
    xl: '0 12px 32px oklch(0.2 0.01 265 / 0.18), 0 0 0 1px oklch(0.2 0.01 265 / 0.06)',
  },
  cursorType: 'pointer',
  focusRing: 'auto',
  components: {
    Paper: { defaultProps: { withBorder: true, radius: 'lg', p: 'lg', shadow: 'none' } },
    Card: { defaultProps: { withBorder: true, radius: 'lg' } },
    Badge: { defaultProps: { radius: 'sm', variant: 'default' } },
    Button: { defaultProps: { fw: 500, size: 'xs' } },
    ActionIcon: { defaultProps: { variant: 'subtle', color: 'gray', size: 'md' } },
    Tooltip: { defaultProps: { withArrow: false, openDelay: 300, fz: 'xs' } },
    Table: { defaultProps: { verticalSpacing: 0, horizontalSpacing: 'md' } },
    Alert: { defaultProps: { radius: 'lg', p: 'md' } },
    Loader: { defaultProps: { type: 'oval', size: 'sm' } },
    Modal: { defaultProps: { radius: 'xl', shadow: 'lg' } },
    Drawer: { defaultProps: { shadow: 'lg' } },
    Popover: { defaultProps: { shadow: 'md', radius: 'lg' } },
    Menu: { defaultProps: { shadow: 'md', radius: 'lg' } },
    Select: { defaultProps: { size: 'xs' } },
    MultiSelect: { defaultProps: { size: 'xs' } },
    TagsInput: { defaultProps: { size: 'xs' } },
    TextInput: { defaultProps: { size: 'xs' } },
    Textarea: { defaultProps: { size: 'xs' } },
    SegmentedControl: { defaultProps: { size: 'xs' } },
    Switch: { defaultProps: { size: 'xs' } },
    Checkbox: { defaultProps: { size: 'xs' } },
    Skeleton: { defaultProps: { radius: 'sm' } },
  },
})

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    '--fbb-ease': EASE,
    '--fbb-hairline': '1px',
    '--fbb-page-pad': '1.5rem',
    '--fbb-row-h': '2.125rem',
    '--mantine-font-weight-bold': '600',
  },
  light: {
    '--mantine-color-body': 'oklch(0.99 0.002 265)',
    '--mantine-color-text': 'oklch(0.2 0.01 265)',
    '--mantine-color-dimmed': 'oklch(0.5 0.012 265)',
    '--mantine-color-default': 'oklch(1 0 0)',
    '--mantine-color-default-border': 'oklch(0.92 0.004 265)',
    '--mantine-color-default-hover': 'oklch(0.965 0.004 265)',
    '--mantine-color-anchor': 'oklch(0.5 0.19 262)',
    '--fbb-surface': 'oklch(1 0 0)',
    '--fbb-surface-muted': 'oklch(0.975 0.003 265)',
    '--fbb-border': 'oklch(0.92 0.004 265)',
    '--fbb-border-subtle': 'oklch(0.945 0.004 265)',
    '--fbb-row-hover': 'oklch(0.97 0.004 265)',
    '--fbb-selected': 'oklch(0.955 0.006 265)',
    '--fbb-text-strong': 'oklch(0.2 0.01 265)',
    '--fbb-accent-soft': 'oklch(0.96 0.02 262)',
    '--fbb-good': 'oklch(0.5 0.11 160)',
    '--fbb-bad': 'oklch(0.52 0.16 25)',
    '--fbb-warn': 'oklch(0.55 0.12 75)',
    '--fbb-good-fill': 'oklch(0.72 0.11 160)',
    '--fbb-bad-fill': 'oklch(0.72 0.12 25)',
    '--fbb-warn-fill': 'oklch(0.82 0.12 85)',
    '--fbb-chart-me': 'oklch(0.32 0.012 265)',
    '--fbb-chart-opp': 'oklch(0.8 0.006 265)',
    '--fbb-scrim': 'oklch(0.2 0.01 265 / 0.3)',
  },
  dark: {
    '--mantine-color-body': 'oklch(0.145 0.005 265)',
    '--mantine-color-text': 'oklch(0.97 0 0)',
    '--mantine-color-dimmed': 'oklch(0.7 0.01 265)',
    '--mantine-color-default': 'oklch(0.18 0.006 265)',
    '--mantine-color-default-border': 'oklch(0.27 0.008 265)',
    '--mantine-color-default-hover': 'oklch(0.22 0.007 265)',
    '--mantine-color-anchor': 'oklch(0.76 0.12 262)',
    '--fbb-surface': 'oklch(0.18 0.006 265)',
    '--fbb-surface-muted': 'oklch(0.165 0.006 265)',
    '--fbb-border': 'oklch(0.27 0.008 265)',
    '--fbb-border-subtle': 'oklch(0.225 0.007 265)',
    '--fbb-row-hover': 'oklch(0.215 0.007 265)',
    '--fbb-selected': 'oklch(0.235 0.008 265)',
    '--fbb-text-strong': 'oklch(0.97 0 0)',
    '--fbb-accent-soft': 'oklch(0.26 0.05 262)',
    '--fbb-good': 'oklch(0.76 0.12 160)',
    '--fbb-bad': 'oklch(0.74 0.13 25)',
    '--fbb-warn': 'oklch(0.8 0.12 85)',
    '--fbb-good-fill': 'oklch(0.6 0.1 160)',
    '--fbb-bad-fill': 'oklch(0.58 0.13 25)',
    '--fbb-warn-fill': 'oklch(0.7 0.11 80)',
    '--fbb-chart-me': 'oklch(0.9 0.006 265)',
    '--fbb-chart-opp': 'oklch(0.42 0.01 265)',
    '--fbb-scrim': 'oklch(0 0 0 / 0.5)',
  },
})
