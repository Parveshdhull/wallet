export const COLORS = {
  light: {
    screenBackground: '#F8FAFC',
    primaryText: '#0F172A',
  },
  dark: {
    screenBackground: '#020617',
    primaryText: '#E2E8F0',
  },
} as const

export type ColorScheme = keyof typeof COLORS
