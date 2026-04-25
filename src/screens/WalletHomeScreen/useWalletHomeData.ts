import { useEffect, useMemo, useRef, useState } from 'react'
import { BaseAsset, useAccount, useBalancesForWallet, useWalletManager } from '@tetherto/wdk-react-native-core'
import type { Transaction } from '@tetherto/wdk-uikit-react-native'
import { wdkConfigs } from '../../config/wdk'
import { getString } from '../../constants/strings'
import { fetchWalletActivity } from '../../services/indexer'
import { truncateAddress } from '../../services/wallet'

const ETHEREUM_NETWORK = 'ethereum'
const DEFAULT_ACCOUNT_INDEX = 0
const MAX_FRACTION_DIGITS = 18
const BALANCE_REFRESH_INTERVAL_MS = 30000

const ETH_ASSET_DEFINITION = {
  id: 'eth',
  network: ETHEREUM_NETWORK,
  symbol: 'ETH',
  name: 'Ether',
  decimals: 18,
  isNative: true,
} as const

const ethereumNetworkConfig = wdkConfigs.networks.ethereum.config as {
  paymasterToken?: { address?: string }
}
const USDT_ADDRESS = ethereumNetworkConfig.paymasterToken?.address ?? ''

const USDT_ASSET_DEFINITION = {
  id: 'usdt-ethereum',
  network: ETHEREUM_NETWORK,
  symbol: 'USDT',
  name: 'Tether USD',
  decimals: 6,
  isNative: false,
  address: USDT_ADDRESS,
} as const

const ETH_ASSET = new BaseAsset(ETH_ASSET_DEFINITION)
const USDT_ASSET = new BaseAsset(USDT_ASSET_DEFINITION)
const HOME_ASSETS = [ETH_ASSET, USDT_ASSET]

type HomeAssetDefinition = {
  id: string
  symbol: string
  decimals: number
  asset: BaseAsset
}

const HOME_ASSET_DEFINITIONS: HomeAssetDefinition[] = [
  {
    id: ETH_ASSET_DEFINITION.id,
    symbol: ETH_ASSET_DEFINITION.symbol,
    decimals: ETH_ASSET_DEFINITION.decimals,
    asset: ETH_ASSET,
  },
  {
    id: USDT_ASSET_DEFINITION.id,
    symbol: USDT_ASSET_DEFINITION.symbol,
    decimals: USDT_ASSET_DEFINITION.decimals,
    asset: USDT_ASSET,
  },
]

type BalanceResultLike = {
  assetId?: string
  success?: boolean
  balance?: string | null
}

export type WalletAssetBalance = {
  assetId: string
  symbol: string
  formattedBalance: string
  hasBalance: boolean
  hasError: boolean
}

export function useWalletHomeData() {
  const { wallets, activeWalletId, setActiveWalletId, status } = useWalletManager()
  const account = useAccount({
    accountIndex: DEFAULT_ACCOUNT_INDEX,
    network: ETHEREUM_NETWORK,
  })

  const {
    data: balanceResults,
    isLoading: isBalanceLoading,
    error: balanceError,
    refetch: refetchBalances,
  } = useBalancesForWallet(DEFAULT_ACCOUNT_INDEX, HOME_ASSETS, {
    enabled: status === 'UNLOCKED',
    refetchInterval: status === 'UNLOCKED' ? BALANCE_REFRESH_INTERVAL_MS : false,
  })

  const [isActivityLoading, setIsActivityLoading] = useState(false)
  const [activityError, setActivityError] = useState<string | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const lastBalanceRefetchKeyRef = useRef<string>('')

  const availableWallets = useMemo(
    () => wallets.filter((wallet) => wallet.exists),
    [wallets],
  )

  const selectedWallet = useMemo(() => {
    if (!activeWalletId) {
      return null
    }
    return availableWallets.find((wallet) => wallet.identifier === activeWalletId) ?? null
  }, [activeWalletId, availableWallets])

  useEffect(() => {
    if (activeWalletId || availableWallets.length === 0) {
      return
    }
    setActiveWalletId(availableWallets[0].identifier)
  }, [activeWalletId, availableWallets, setActiveWalletId])

  useEffect(() => {
    let isMounted = true

    async function loadWalletActivity() {
      if (!account.address || status !== 'UNLOCKED') {
        if (isMounted) {
          setTransactions([])
          setActivityError(null)
          setIsActivityLoading(false)
        }
        return
      }

      setIsActivityLoading(true)
      const activityResult = await fetchWalletActivity(account.address)

      if (!isMounted) {
        return
      }

      if (activityResult.success) {
        setTransactions(activityResult.transactions)
        setActivityError(null)
      } else if (activityResult.errorType === 'missing_api_key') {
        setTransactions([])
        setActivityError(getString('missingIndexerApiKeyMessage'))
      } else {
        setTransactions([])
        setActivityError(getString('transactionHistoryUnavailableMessage'))
      }

      setIsActivityLoading(false)
    }

    void loadWalletActivity()

    return () => {
      isMounted = false
    }
  }, [account.address, status])

  useEffect(() => {
    if (status !== 'UNLOCKED' || !account.address) {
      lastBalanceRefetchKeyRef.current = ''
      return
    }

    const refetchKey = `${activeWalletId ?? 'none'}:${account.address.toLowerCase()}`
    if (!lastBalanceRefetchKeyRef.current) {
      lastBalanceRefetchKeyRef.current = refetchKey
      return
    }

    if (lastBalanceRefetchKeyRef.current === refetchKey) {
      return
    }

    lastBalanceRefetchKeyRef.current = refetchKey
    void refetchBalances()
  }, [account.address, activeWalletId, refetchBalances, status])

  const fullAddress = status === 'UNLOCKED' ? account.address ?? null : null
  const addressLabel = fullAddress ? truncateAddress(fullAddress) : getString('loadingAddress')

  const balances = useMemo<WalletAssetBalance[]>(() => {
    return HOME_ASSET_DEFINITIONS.map((assetDefinition, index) =>
      toWalletAssetBalance(
        assetDefinition,
        getAssetBalanceResult(balanceResults, assetDefinition.id, index),
      ),
    )
  }, [balanceResults])

  return {
    selectedWallet,
    addressLabel,
    fullAddress,
    isBalanceLoading,
    balanceError,
    balances,
    isActivityLoading,
    activityError,
    transactions,
  }
}

function toWalletAssetBalance(
  asset: HomeAssetDefinition,
  result: BalanceResultLike | null,
): WalletAssetBalance {
  const hasBalance = Boolean(
    result?.success &&
      result.balance !== null &&
      result.balance !== undefined,
  )
  const formattedBalance = hasBalance ? formatBaseUnits(result?.balance ?? '0', asset.decimals, 6) : '0'

  return {
    assetId: asset.id,
    symbol: asset.symbol,
    formattedBalance,
    hasBalance,
    hasError: Boolean(result && result.success === false),
  }
}

function getAssetBalanceResult(
  balanceResults: unknown,
  assetId: string,
  fallbackIndex: number,
): BalanceResultLike | null {
  if (!Array.isArray(balanceResults)) {
    return null
  }

  const resultById = balanceResults.find((entry) => {
    if (!isBalanceResultLike(entry)) {
      return false
    }
    return entry.assetId === assetId
  })
  if (isBalanceResultLike(resultById)) {
    return resultById
  }

  const fallbackResult = balanceResults[fallbackIndex]
  return isBalanceResultLike(fallbackResult) ? fallbackResult : null
}

function isBalanceResultLike(value: unknown): value is BalanceResultLike {
  return typeof value === 'object' && value !== null
}

function formatBaseUnits(baseUnitValue: string, decimals: number, fractionDigits: number): string {
  const parsedValue = parseBaseUnitValue(baseUnitValue)
  if (parsedValue === null) {
    return '0'
  }

  const safeDecimals = normalizeDecimals(decimals)
  const base = 10n ** BigInt(safeDecimals)
  const safeFractionDigits = normalizeFractionDigits(fractionDigits, safeDecimals)
  const isNegative = parsedValue < 0n
  const absoluteValue = isNegative ? -parsedValue : parsedValue
  const whole = absoluteValue / base
  const fraction = absoluteValue % base

  if (safeFractionDigits === 0) {
    return `${isNegative ? '-' : ''}${whole.toString()}`
  }

  const fullFraction = fraction.toString().padStart(safeDecimals, '0')
  const trimmedFraction = fullFraction.slice(0, safeFractionDigits).replace(/0+$/, '')

  if (!trimmedFraction) {
    return `${isNegative ? '-' : ''}${whole.toString()}`
  }

  return `${isNegative ? '-' : ''}${whole.toString()}.${trimmedFraction}`
}

function parseBaseUnitValue(value: string): bigint | null {
  if (!value) {
    return null
  }

  try {
    return BigInt(value)
  } catch {
    return null
  }
}

function normalizeDecimals(decimals: number): number {
  if (!Number.isFinite(decimals)) {
    return 0
  }

  const boundedValue = Math.floor(decimals)
  if (boundedValue <= 0) {
    return 0
  }

  return Math.min(boundedValue, MAX_FRACTION_DIGITS)
}

function normalizeFractionDigits(fractionDigits: number, decimals: number): number {
  if (!Number.isFinite(fractionDigits)) {
    return 0
  }

  const boundedValue = Math.floor(fractionDigits)
  if (boundedValue <= 0) {
    return 0
  }

  return Math.min(boundedValue, decimals)
}
