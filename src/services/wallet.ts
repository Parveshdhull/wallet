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

  try {
    return validateMnemonic(normalizedSeedPhrase)
  } catch {
    return false
  }
}

const WEI_DECIMALS = 18n
const WEI_BASE = 10n ** WEI_DECIMALS
const MAX_ETH_FRACTION_DIGITS = 18

export function formatWeiToEth(weiValue: string, fractionDigits: number = 6): string {
  const parsedWei = parseWeiValue(weiValue)
  if (parsedWei === null) {
    return '0'
  }

  const isNegative = parsedWei < 0n
  const absoluteWei = isNegative ? -parsedWei : parsedWei
  const whole = absoluteWei / WEI_BASE
  const fraction = absoluteWei % WEI_BASE

  const safeFractionDigits = normalizeFractionDigits(fractionDigits)
  if (safeFractionDigits === 0) {
    return `${isNegative ? '-' : ''}${whole.toString()}`
  }

  const fullFraction = fraction.toString().padStart(Number(WEI_DECIMALS), '0')
  const trimmedFraction = fullFraction.slice(0, safeFractionDigits).replace(/0+$/, '')

  if (!trimmedFraction) {
    return `${isNegative ? '-' : ''}${whole.toString()}`
  }

  return `${isNegative ? '-' : ''}${whole.toString()}.${trimmedFraction}`
}

export function toEthNumber(weiValue: string): number {
  const ethString = formatWeiToEth(weiValue, 8)
  const numericValue = Number(ethString)
  if (Number.isFinite(numericValue)) {
    return numericValue
  }
  return 0
}

export function truncateAddress(address: string, start: number = 6, end: number = 4): string {
  const normalizedAddress = address.trim()
  if (!normalizedAddress) {
    return ''
  }

  const safeStart = Math.max(1, Math.floor(start))
  const safeEnd = Math.max(1, Math.floor(end))
  if (normalizedAddress.length <= safeStart + safeEnd + 3) {
    return normalizedAddress
  }

  return `${normalizedAddress.slice(0, safeStart)}...${normalizedAddress.slice(-safeEnd)}`
}

function parseWeiValue(weiValue: string): bigint | null {
  if (!weiValue) {
    return null
  }

  try {
    return BigInt(weiValue)
  } catch {
    return null
  }
}

function normalizeFractionDigits(fractionDigits: number): number {
  if (!Number.isFinite(fractionDigits)) {
    return 0
  }

  const boundedDigits = Math.floor(fractionDigits)
  if (boundedDigits <= 0) {
    return 0
  }

  return Math.min(boundedDigits, MAX_ETH_FRACTION_DIGITS)
}
