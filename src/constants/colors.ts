export const COLORS = {
  light: {
    screenBackground: '#F8FAFC',
    primaryText: '#0F172A',
    primaryButtonBackground: '#0F172A',
    primaryButtonText: '#F8FAFC',
  },
  dark: {
    screenBackground: '#020617',
    primaryText: '#E2E8F0',
    primaryButtonBackground: '#E2E8F0',
    primaryButtonText: '#020617',
  },
} as const

export type ColorScheme = keyof typeof COLORS
