export const STRINGS = {
  en: {
    walletName: 'Luma Wallet',
    walletsTitle: 'Wallets',
    createNewWallet: 'Create new wallet',
    importSeedPhrase: 'Import seed phrase',
    noWalletsAvailable: 'No wallets available yet.',
    createWalletTitle: 'Create new wallet',
    importSeedTitle: 'Import seed phrase',
    walletNameLabel: 'Wallet name',
    walletNamePlaceholder: 'Enter wallet name',
    seedPhraseLabel: 'Seed phrase',
    seedPhrasePlaceholder: 'Enter seed phrase',
    seedPhrasePreviewLabel: 'Seed phrase preview',
    submitCreateWallet: 'Continue',
    submitImportWallet: 'Continue',
    activeWalletBadge: '(Active)',
    walletsLoadingMessage: 'Loading wallets...',
    walletsLoadFailedMessage: 'We could not load wallets. Please try again.',
    walletNameRequiredMessage: 'Wallet name is required.',
    seedPhraseInvalidMessage: 'Enter a valid 12 or 24 word seed phrase.',
    creatingWalletInProgress: 'Creating wallet...',
    importingWalletInProgress: 'Importing wallet...',
    createWalletFailedTitle: 'Wallet creation failed',
    createWalletFailedMessage: 'We could not create the wallet. Please try a different name.',
    importSeedFailedTitle: 'Import failed',
    importSeedFailedMessage: 'We could not import this seed phrase. Check details and try again.',
    closeModal: 'Close',
    notImplementedNotice: 'This flow is not available in this iteration.',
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
