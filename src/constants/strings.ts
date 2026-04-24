export const STRINGS = {
  en: {
    walletName: 'Luma Wallet',
    biometricCheckingStatus: 'Checking biometric security...',
    enableBiometricDescription: 'Biometric authentication is required to secure your wallet.',
    enableBiometricToContinue: 'Enable biometric authentication to continue',
    biometricUnlockRequiredDescription: 'Authenticate with biometrics to unlock your wallet.',
    retryBiometricAuthentication: 'Retry biometric authentication',
    processingBiometricRequest: 'Checking...',
    biometricNotSupportedTitle: 'Biometric unavailable',
    biometricNotSupportedMessage: 'Biometric authentication is required. Enroll biometrics in device settings and try again.',
    biometricAuthenticationFailedTitle: 'Authentication failed',
    biometricAuthenticationFailedMessage: 'Biometric verification did not complete. Please try again.',
    biometricUnexpectedErrorTitle: 'Security check failed',
    biometricUnexpectedErrorMessage: 'We could not complete biometric verification. Please try again.',
  },
} as const

export const DEFAULT_LOCALE = 'en' as const

export type SupportedLocale = keyof typeof STRINGS

type DefaultLocaleStrings = (typeof STRINGS)[typeof DEFAULT_LOCALE]

export type StringKey = keyof DefaultLocaleStrings

export function getString(
  key: StringKey,
  locale: SupportedLocale = DEFAULT_LOCALE,
): string {
  return STRINGS[locale][key]
}
