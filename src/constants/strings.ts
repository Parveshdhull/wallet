export const STRINGS = {
  en: {
    appName: 'Luma Wallet',
    wallets: 'Wallets',
    createNewWallet: 'Create new wallet',
    importSeedPhrase: 'Import seed phrase',
    noWalletsAvailableYet: 'No wallets available yet.',
    walletName: 'Wallet name',
    enterWalletName: 'Enter wallet name',
    seedPhrase: 'Seed phrase',
    enterSeedPhrase: 'Enter seed phrase',
    seedPhrasePreview: 'Seed phrase preview',
    continueAction: 'Continue',
    activeBadge: '(Active)',
    loadingWallets: 'Loading wallets...',
    walletsUnavailableMessage: 'We could not load wallets. Please try again.',
    walletNameRequiredMessage: 'Wallet name is required.',
    invalidSeedPhraseMessage: 'Enter a valid 12 or 24 word seed phrase.',
    creatingWallet: 'Creating wallet...',
    importingWallet: 'Importing wallet...',
    walletCreationFailedTitle: 'Wallet creation failed',
    walletCreationFailedMessage: 'We could not create the wallet. Please try a different name.',
    importFailedTitle: 'Import failed',
    importFailedMessage: 'We could not import this seed phrase. Check details and try again.',
    closeAction: 'Close',
    notImplementedNotice: 'This flow is not available in this iteration.',
    checkingBiometricSecurity: 'Checking biometric security...',
    biometricSetupRequiredDescription: 'Biometric authentication is required to secure your wallet.',
    enableBiometricToContinue: 'Enable biometric authentication to continue',
    biometricUnlockRequiredDescription: 'Authenticate with biometrics to unlock your wallet.',
    retryBiometricAuthentication: 'Retry biometric authentication',
    checking: 'Checking...',
    biometricUnavailableTitle: 'Biometric unavailable',
    biometricUnavailableMessage: 'Biometric authentication is required. Enroll biometrics in device settings and try again.',
    authenticationFailedTitle: 'Authentication failed',
    authenticationFailedMessage: 'Biometric verification did not complete. Please try again.',
    securityCheckFailedTitle: 'Security check failed',
    securityCheckFailedMessage: 'We could not complete biometric verification. Please try again.',
    walletHome: 'Wallet home',
    address: 'Address',
    balances: 'Balances (ETH and USDT)',
    ethBalance: 'ETH balance',
    transactionHistory: 'USDT Transaction history',
    sepoliaSupportNote: 'Supports Sepolia testnet only',
    walletUnavailableMessage: 'This wallet is unavailable. Return and select another wallet.',
    loadingAddress: 'Loading address...',
    loadingBalance: 'Loading balance...',
    balanceUnavailableMessage: 'Balance is unavailable right now.',
    loadingActivity: 'Loading activity...',
    noTransactionsFoundMessage: 'No transactions found for this wallet yet.',
    transactionHistoryUnavailableMessage: 'Transaction history is unavailable right now. Reopen wallet screen.',
    missingIndexerApiKeyMessage: 'Set WDK_INDEXER_API_KEY to load transaction history.',
    sentTransactionType: 'Sent',
    receivedTransactionType: 'Received',
    send: 'Send',
    receive: 'Receive',
    receiveAddressTitle: 'Receive funds',
    receiveAddressUnavailableMessage: 'Address is unavailable right now.',
    addressCopiedMessage: 'Address copied to clipboard.',
    sendFundsTitle: 'Send funds',
    sendAssetLabel: 'Asset',
    sendRecipientAddressLabel: 'Recipient address',
    sendRecipientAddressPlaceholder: 'Paste wallet address',
    sendScanQrAction: 'Scan QR code',
    sendAmountLabel: 'Amount',
    sendAmountPlaceholder: '0.0',
    sendDeferredNote: 'Fee estimation and submit will be available in a later iteration.',
    sendFeeEstimateLabel: 'Estimated network fee',
    sendFeeEstimateIdleMessage: 'Enter recipient and amount to estimate fee.',
    sendFeeEstimateLoadingMessage: 'Estimating fee...',
    sendFeeEstimateErrorMessage: 'Fee is unavailable for this draft. Review recipient and amount.',
    sendReadyToSubmitMessage: 'Review details and continue when ready.',
    sendSubmitDisabledMessage: 'Complete a valid draft to continue.',
    sendSubmittingAction: 'Preparing send...',
    sendSubmitSuccessMessage: 'Send request prepared (UI preview only).',
    sendSubmitErrorMessage: 'We could not prepare this send request. Please retry.',
    sendScanTitle: 'Scan recipient QR',
    sendScanPlaceholderDescription:
      'Scan a wallet QR code to autofill the recipient address. Review the address before continuing.',
    sendScanPermissionTitle: 'Camera permission required',
    sendScanPermissionPromptMessage:
      'Allow camera access to scan recipient QR codes. You can still enter an address manually.',
    sendScanPermissionDeniedMessage:
      'Camera access is denied. Enable it in device settings or enter the address manually.',
    sendScanPermissionRequestAction: 'Allow camera access',
    sendScanPermissionRetryAction: 'Retry permission request',
    sendScanHintTitle: 'Align QR code in frame',
    sendScanHintDescription:
      'Only Ethereum recipient address QR payloads are supported.',
    sendScanWaitingMessage: 'Waiting for a QR code...',
    sendScanInvalidPayloadMessage:
      'Unsupported QR content. Scan a valid Ethereum recipient address.',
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
