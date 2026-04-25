export const COLORS = {
  light: {
    screenBackground: '#F8FAFC',
    primaryText: '#0F172A',
    primaryButtonBackground: '#0F172A',
    primaryButtonText: '#F8FAFC',
    secondaryText: '#334155',
    destructiveText: '#B91C1C',
    surfaceBackground: '#FFFFFF',
    borderSubtle: '#E2E8F0',
    inputBackground: '#FFFFFF',
    inputBorder: '#CBD5E1',
    infoBackground: '#EEF2FF',
  },
  dark: {
    screenBackground: '#020617',
    primaryText: '#E2E8F0',
    primaryButtonBackground: '#E2E8F0',
    primaryButtonText: '#020617',
    secondaryText: '#94A3B8',
    destructiveText: '#FCA5A5',
    surfaceBackground: '#0F172A',
    borderSubtle: '#334155',
    inputBackground: '#0F172A',
    inputBorder: '#334155',
    infoBackground: '#1E293B',
  },
} as const

export type ColorScheme = keyof typeof COLORS
export type AppColors = (typeof COLORS)[ColorScheme]
