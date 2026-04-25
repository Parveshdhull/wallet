import { useEffect, useMemo, useState } from 'react'
import { BaseAsset, useAccount, useBalance, useWalletManager } from '@tetherto/wdk-react-native-core'
import type { Transaction } from '@tetherto/wdk-uikit-react-native'
import { getString } from '../../constants/strings'
import { fetchWalletActivity } from '../../services/indexer'
import { formatWeiToEth, truncateAddress } from '../../services/wallet'

const ETHEREUM_NETWORK = 'ethereum'
const DEFAULT_ACCOUNT_INDEX = 0

const ETH_ASSET = new BaseAsset({
  id: 'eth',
  network: ETHEREUM_NETWORK,
  symbol: 'ETH',
  name: 'Ether',
  decimals: 18,
  isNative: true,
})

export function useWalletHomeData() {
  const { wallets, activeWalletId, setActiveWalletId, status } = useWalletManager()
  const account = useAccount({
    accountIndex: DEFAULT_ACCOUNT_INDEX,
    network: ETHEREUM_NETWORK,
  })

  const {
    data: balanceResult,
    isLoading: isBalanceLoading,
    error: balanceError,
    refetch: refetchBalance,
  } = useBalance(DEFAULT_ACCOUNT_INDEX, ETH_ASSET, {
    enabled: status === 'UNLOCKED',
  })

  const [isActivityLoading, setIsActivityLoading] = useState(false)
  const [activityError, setActivityError] = useState<string | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])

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
      return
    }

    void refetchBalance()
  }, [account.address, activeWalletId, refetchBalance, status])

  const fullAddress = status === 'UNLOCKED' ? account.address ?? null : null
  const addressLabel = fullAddress ? truncateAddress(fullAddress) : getString('loadingAddress')

  const hasBalance = Boolean(
    balanceResult?.success &&
      balanceResult.balance !== null &&
      balanceResult.balance !== undefined,
  )
  const formattedEthBalance = hasBalance ? formatWeiToEth(balanceResult?.balance ?? '0') : '0'

  return {
    selectedWallet,
    addressLabel,
    fullAddress,
    hasBalance,
    isBalanceLoading,
    balanceError,
    formattedEthBalance,
    isActivityLoading,
    activityError,
    transactions,
  }
}
