import { useMediaQuery } from '@mantine/hooks'

/** Below Mantine's `sm` breakpoint (48em): phones get the bottom tab bar and stacked layouts. */
export const MOBILE_QUERY = '(max-width: 47.99em)'

export function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_QUERY, false, { getInitialValueInEffect: false })
}
