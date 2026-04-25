import { validateMnemonic } from '@tetherto/wdk-react-native-core'

export function normalizeWalletName(walletName: string): string {
  return walletName.trim()
}

export function isWalletNameValid(walletName: string): boolean {
  return normalizeWalletName(walletName).length > 0
}

export function normalizeSeedPhrase(seedPhrase: string): string {
  return seedPhrase
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(' ')
}

export function isSeedPhraseValid(seedPhrase: string): boolean {
  const normalizedSeedPhrase = normalizeSeedPhrase(seedPhrase)
  const seedWords = normalizedSeedPhrase.split(' ').filter(Boolean)

  if (seedWords.length !== 12 && seedWords.length !== 24) {
    return false
  }

  try {
    return validateMnemonic(normalizedSeedPhrase)
  } catch {
    return false
  }
}
