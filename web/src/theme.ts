import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core'

/* The whole look is defined here: one accent, neutral surfaces, calm status colors.
   Component CSS reads Mantine variables plus the --fbb-* ones from `cssVariablesResolver`. */

// The only accent. Shade 6 is the light-mode fill, shade 4 the dark-mode one.
const accent: MantineColorsTuple = [
  '#eff4fd', '#dde7fa', '#bccdf3', '#97b1ea', '#7898e2', '#5f84da', '#2f5fc7', '#2753ab', '#1f4390', '#183574',
]

// Cool neutrals for light mode.
const gray: MantineColorsTuple = [
  '#f7f8fa', '#f1f3f5', '#e6e9ed', '#dde1e6', '#b3b9c2', '#8b929d', '#6b727d', '#4f5661', '#363c46', '#1f242c',
]

// Dark mode is its own scale, not an inversion: 7 is the page, 6 the panels, 4 the hairlines.
const dark: MantineColorsTuple = [
  '#d7dbe2', '#b4bbc6', '#8d96a4', '#6b7482', '#2c323c', '#242a33', '#1a1f26', '#111418', '#0c0e11', '#08090b',
]

// Status colors only (good / bad / caution); muted so they never compete with the accent.
const teal: MantineColorsTuple = [
  '#eaf6f0', '#d3ece0', '#a8d8c0', '#7bc29f', '#55b088', '#3da274', '#2b8a5e', '#23704c', '#1b573b', '#133e2a',
]
const red: MantineColorsTuple = [
  '#fcefee', '#f8dcd9', '#f0b8b2', '#e8918a', '#e07169', '#d95b52', '#c4423a', '#a33530', '#822a26', '#611f1c',
]
const yellow: MantineColorsTuple = [
  '#fbf5e3', '#f5ead0', '#ead69f', '#dfc16c', '#d5ae43', '#cc9f26', '#b5871a', '#946d15', '#735411', '#523b0c',
]
const orange: MantineColorsTuple = [
  '#fcf0e6', '#f8e0cc', '#f0c399', '#e8a56a', '#e18c47', '#db7a2e', '#c4651e', '#a05219', '#7e4015', '#5c2f10',
]

export const ME_COLOR = 'accent.6'
export const OPP_COLOR = 'gray.5'

export const theme = createTheme({
  primaryColor: 'accent',
  primaryShade: { light: 6, dark: 4 },
  colors: { accent, gray, dark, teal, red, yellow, orange },
  black: '#1f242c',
  fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
  fontFamilyMonospace: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  headings: {
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '1.375rem', lineHeight: '1.3' },
      h2: { fontSize: '1.125rem', lineHeight: '1.3' },
      h3: { fontSize: '1rem', lineHeight: '1.35' },
      h4: { fontSize: '0.875rem', lineHeight: '1.4' },
      h5: { fontSize: '0.8125rem', lineHeight: '1.4' },
      h6: { fontSize: '0.75rem', lineHeight: '1.4' },
    },
  },
  fontSizes: { xs: '0.6875rem', sm: '0.8125rem', md: '0.875rem', lg: '1rem', xl: '1.125rem' },
  spacing: { xs: '0.375rem', sm: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem' },
  radius: { xs: '2px', sm: '4px', md: '6px', lg: '8px', xl: '12px' },
  defaultRadius: 'sm',
  shadows: {
    xs: 'none',
    sm: '0 1px 2px rgba(16, 24, 40, 0.06)',
    md: '0 2px 8px rgba(16, 24, 40, 0.10)',
    lg: '0 4px 16px rgba(16, 24, 40, 0.12)',
    xl: '0 8px 24px rgba(16, 24, 40, 0.14)',
  },
  cursorType: 'pointer',
  components: {
    Paper: { defaultProps: { withBorder: true, radius: 'md', p: 'md' } },
    Card: { defaultProps: { withBorder: true, radius: 'md' } },
    Badge: { defaultProps: { radius: 'sm' } },
    Button: { defaultProps: { fw: 500 } },
    Tooltip: { defaultProps: { withArrow: false } },
    Table: { defaultProps: { verticalSpacing: 4, horizontalSpacing: 'sm' } },
    Alert: { defaultProps: { radius: 'md' } },
    Loader: { defaultProps: { type: 'oval', size: 'sm' } },
  },
})

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-body': '#f6f7f9',
    '--mantine-color-default': '#ffffff',
    '--mantine-color-default-border': '#dde1e6',
    '--mantine-color-default-hover': '#f1f3f5',
    '--fbb-surface': '#ffffff',
    '--fbb-surface-muted': '#f7f8fa',
    '--fbb-border': '#dde1e6',
    '--fbb-border-subtle': '#e9ecf0',
    '--fbb-row-hover': '#f4f6f9',
    '--fbb-accent-soft': 'var(--mantine-color-accent-0)',
  },
  dark: {
    '--mantine-color-body': '#111418',
    '--mantine-color-default': '#1a1f26',
    '--mantine-color-default-border': '#2c323c',
    '--mantine-color-default-hover': '#242a33',
    '--fbb-surface': '#1a1f26',
    '--fbb-surface-muted': '#151a20',
    '--fbb-border': '#2c323c',
    '--fbb-border-subtle': '#232830',
    '--fbb-row-hover': '#202630',
    '--fbb-accent-soft': 'rgba(111, 149, 232, 0.12)',
  },
})
