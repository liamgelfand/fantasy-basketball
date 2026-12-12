import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core'

/* The whole look is defined here, once: OKLCH colors, a 4px spacing scale, 6/8px radii and three font
   weights. Components read Mantine variables plus the --fbb-* ones from `cssVariablesResolver`.
   One page background everywhere (rail, page, chat); regions are separated by hairlines. `surface` is the
   only other fill, for raised things: inputs, menus, the composer, the active rail item, row hover.
   The single accent (cool teal, hue 200) marks the primary action, the focus ring and the active state.
   Green / red / amber appear only on data and always come with a sign or a word. Tuples use the `L% C H`
   form because Mantine's contrast helpers read lightness from it. */

const accent: MantineColorsTuple = [
  'oklch(97% 0.02 200)',
  'oklch(94% 0.04 200)',
  'oklch(89% 0.07 200)',
  'oklch(82% 0.1 200)',
  'oklch(72% 0.14 200)',
  'oklch(64% 0.13 200)',
  'oklch(55% 0.12 200)',
  'oklch(47% 0.1 200)',
  'oklch(40% 0.09 200)',
  'oklch(33% 0.07 200)',
]

// Light-mode neutrals (warm tint).
const gray: MantineColorsTuple = [
  'oklch(98% 0.003 90)',
  'oklch(96% 0.004 90)',
  'oklch(92% 0.004 90)',
  'oklch(88% 0.005 90)',
  'oklch(76% 0.007 90)',
  'oklch(62% 0.01 260)',
  'oklch(52% 0.012 260)',
  'oklch(42% 0.012 260)',
  'oklch(32% 0.012 260)',
  'oklch(22% 0.01 260)',
]

// Dark mode is its own scale: 0 is text, 2 muted text, 4 line, 6 surface, 7 page. Lighter = higher.
const dark: MantineColorsTuple = [
  'oklch(96% 0 0)',
  'oklch(86% 0.006 260)',
  'oklch(66% 0.01 260)',
  'oklch(52% 0.01 260)',
  'oklch(30% 0.008 260)',
  'oklch(24% 0.006 260)',
  'oklch(20% 0.005 260)',
  'oklch(16% 0.004 260)',
  'oklch(13% 0.004 260)',
  'oklch(10% 0.004 260)',
]

// Data colors only (good / bad / caution): low saturation, 6 on light, 4 on dark.
const teal: MantineColorsTuple = [
  'oklch(96% 0.02 150)',
  'oklch(92% 0.04 150)',
  'oklch(86% 0.07 150)',
  'oklch(79% 0.09 150)',
  'oklch(74% 0.11 150)',
  'oklch(62% 0.11 150)',
  'oklch(52% 0.11 150)',
  'oklch(44% 0.1 150)',
  'oklch(36% 0.08 150)',
  'oklch(28% 0.06 150)',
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

// Chart series: the accent for you, a quiet neutral for them.
export const ME_COLOR = 'var(--fbb-chart-me)'
export const OPP_COLOR = 'var(--fbb-chart-opp)'

export const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

const FONT = 'Geist, system-ui, -apple-system, "Segoe UI", sans-serif'

export const theme = createTheme({
  primaryColor: 'accent',
  primaryShade: { light: 6, dark: 4 },
  autoContrast: true,
  colors: { accent, gray, dark, teal, red, yellow, orange },
  white: 'oklch(99.5% 0.002 90)',
  black: 'oklch(22% 0.01 260)',
  fontFamily: FONT,
  fontFamilyMonospace: '"Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  headings: {
    fontFamily: FONT,
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '1.125rem', lineHeight: '1.3' },
      h2: { fontSize: '1.125rem', lineHeight: '1.3' },
      h3: { fontSize: '0.875rem', lineHeight: '1.4' },
      h4: { fontSize: '0.8125rem', lineHeight: '1.4' },
      h5: { fontSize: '0.8125rem', lineHeight: '1.4' },
      h6: { fontSize: '0.75rem', lineHeight: '1.4' },
    },
  },
  fontSizes: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem', lg: '1rem', xl: '1.125rem' },
  lineHeights: { xs: '1.33', sm: '1.4', md: '1.45', lg: '1.5', xl: '1.4' },
  spacing: { xs: '0.25rem', sm: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem' },
  radius: { xs: '2px', sm: '4px', md: '6px', lg: '8px', xl: '8px' },
  defaultRadius: 'md',
  // Shadows are for popovers only; everything else is separated by hairlines.
  shadows: {
    xs: 'none',
    sm: 'none',
    md: '0 8px 24px oklch(0 0 0 / 0.22), 0 0 0 1px var(--fbb-border)',
    lg: 'none',
    xl: 'none',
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
    Modal: { defaultProps: { radius: 'lg', shadow: 'md' } },
    Drawer: { defaultProps: { shadow: 'none' } },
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
    '--fbb-page-pad': '1.75rem',
    '--fbb-row-h': '1.875rem',
    '--fbb-rail-w': '3.5rem',
    '--mantine-font-weight-bold': '600',
  },
  light: {
    '--mantine-color-body': 'oklch(0.985 0.003 90)',
    '--mantine-color-text': 'oklch(0.22 0.01 260)',
    '--mantine-color-dimmed': 'oklch(0.5 0.012 260)',
    '--mantine-color-default': 'oklch(0.985 0.003 90)',
    '--mantine-color-default-border': 'oklch(0 0 0 / 0.12)',
    '--mantine-color-default-hover': 'oklch(0.955 0.004 90)',
    '--mantine-color-anchor': 'oklch(0.5 0.12 200)',
    '--fbb-bg': 'oklch(0.985 0.003 90)',
    '--fbb-surface': 'oklch(0.955 0.004 90)',
    '--fbb-border': 'oklch(0 0 0 / 0.09)',
    '--fbb-border-subtle': 'oklch(0 0 0 / 0.055)',
    '--fbb-row-hover': 'oklch(0.965 0.004 90)',
    '--fbb-selected': 'oklch(0.94 0.005 90)',
    '--fbb-text-strong': 'oklch(0.22 0.01 260)',
    '--fbb-accent-soft': 'oklch(0.93 0.04 200)',
    '--fbb-good': 'oklch(0.5 0.11 150)',
    '--fbb-bad': 'oklch(0.52 0.16 25)',
    '--fbb-warn': 'oklch(0.55 0.12 75)',
    '--fbb-good-fill': 'oklch(0.72 0.11 150)',
    '--fbb-bad-fill': 'oklch(0.72 0.12 25)',
    '--fbb-warn-fill': 'oklch(0.82 0.12 85)',
    '--fbb-chart-me': 'oklch(0.55 0.12 200)',
    '--fbb-chart-opp': 'oklch(0.82 0.006 260)',
    '--fbb-scrim': 'oklch(0.2 0.01 260 / 0.3)',
  },
  dark: {
    '--mantine-color-body': 'oklch(0.16 0.004 260)',
    '--mantine-color-text': 'oklch(0.96 0 0)',
    '--mantine-color-dimmed': 'oklch(0.66 0.01 260)',
    '--mantine-color-default': 'oklch(0.16 0.004 260)',
    '--mantine-color-default-border': 'oklch(1 0 0 / 0.12)',
    '--mantine-color-default-hover': 'oklch(0.2 0.005 260)',
    '--mantine-color-anchor': 'oklch(0.78 0.12 200)',
    '--fbb-bg': 'oklch(0.16 0.004 260)',
    '--fbb-surface': 'oklch(0.2 0.005 260)',
    '--fbb-border': 'oklch(1 0 0 / 0.07)',
    '--fbb-border-subtle': 'oklch(1 0 0 / 0.045)',
    '--fbb-row-hover': 'oklch(0.2 0.005 260)',
    '--fbb-selected': 'oklch(0.235 0.006 260)',
    '--fbb-text-strong': 'oklch(0.96 0 0)',
    '--fbb-accent-soft': 'oklch(0.3 0.05 200)',
    '--fbb-good': 'oklch(0.76 0.12 150)',
    '--fbb-bad': 'oklch(0.74 0.13 25)',
    '--fbb-warn': 'oklch(0.8 0.12 85)',
    '--fbb-good-fill': 'oklch(0.6 0.1 150)',
    '--fbb-bad-fill': 'oklch(0.58 0.13 25)',
    '--fbb-warn-fill': 'oklch(0.7 0.11 80)',
    '--fbb-chart-me': 'oklch(0.72 0.14 200)',
    '--fbb-chart-opp': 'oklch(0.42 0.01 260)',
    '--fbb-scrim': 'oklch(0 0 0 / 0.5)',
  },
})
