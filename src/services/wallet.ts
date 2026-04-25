import { validateMnemonic } from '@tetherto/wdk-react-native-core'

export function normalizeWalletName(walletName: string): string {
  return walletName
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9._+\-@]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[._+\-@]+|[._+\-@]+$/g, '')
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

type WalletManagerStatus = 'LOCKED' | 'UNLOCKED' | 'NO_WALLET' | 'LOADING' | 'ERROR'

type SwitchWalletSessionParams = {
  isActive: boolean
  nextWalletId: string
  status: WalletManagerStatus
  setActiveWalletId: (walletId: string) => void
  lock: () => void
  unlock: (walletId?: string) => Promise<void>
}

export async function switchWalletSession({
  isActive,
  nextWalletId,
  status,
  setActiveWalletId,
  lock,
  unlock,
}: SwitchWalletSessionParams): Promise<boolean> {
  if (isActive) {
    if (status === 'LOCKED') {
      try {
        await unlock(nextWalletId)
      } catch {
        return false
      }
    }

    return true
  }

  const shouldReinitialize = status === 'UNLOCKED'
  const shouldUnlockAfterSelection = status === 'UNLOCKED' || status === 'LOCKED'

  if (shouldReinitialize) {
    lock()
  }

  setActiveWalletId(nextWalletId)

  if (!shouldUnlockAfterSelection) {
    return true
  }

  try {
    await unlock(nextWalletId)
    return true
  } catch {
    return false
  }
}

const WEI_DECIMALS = 18n
const WEI_BASE = 10n ** WEI_DECIMALS
const MAX_ETH_FRACTION_DIGITS = 18
const DECIMAL_AMOUNT_PATTERN = /^\d+(?:\.\d+)?$/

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

export function convertDecimalAmountToBaseUnits(
  amount: string,
  decimals: number,
): string | null {
  const normalizedAmount = amount.trim()
  if (!DECIMAL_AMOUNT_PATTERN.test(normalizedAmount)) {
    return null
  }

  const safeDecimals = normalizeFractionDigits(decimals)
  const [wholePartRaw, fractionPartRaw = ''] = normalizedAmount.split('.')
  if (fractionPartRaw.length > safeDecimals) {
    return null
  }

  const wholePart = wholePartRaw.replace(/^0+(?=\d)/, '')
  const paddedFraction = `${fractionPartRaw}${'0'.repeat(safeDecimals)}`.slice(0, safeDecimals)
  const baseUnitAmount = `${wholePart}${paddedFraction}`.replace(/^0+(?=\d)/, '')

  try {
    return BigInt(baseUnitAmount || '0').toString()
  } catch {
    return null
  }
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
