import { useFocusEffect } from '@react-navigation/native'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BaseAsset, useAccount, useBalancesForWallet, useWalletManager } from '@tetherto/wdk-react-native-core'
import { wdkConfigs } from '../../config/wdk'
import { getString } from '../../constants/strings'
import { consumePendingScannedRecipientAddress } from '../../services/sendScanBridge'
import { convertDecimalAmountToBaseUnits, formatWeiToEth } from '../../services/wallet'

export type SendAsset = 'ETH' | 'USDT'
type FeeEstimateStatus = 'idle' | 'loading' | 'ready' | 'error'
type SendSubmitStatus = 'idle' | 'submitting' | 'success' | 'error'
type SendValidationError =
  | 'wallet_unavailable'
  | 'recipient_invalid'
  | 'amount_format_invalid'
  | 'amount_not_positive'
  | 'amount_precision_invalid'
  | 'insufficient_funds'
type MessageTone = 'neutral' | 'error' | 'success'

const SEND_ASSETS: SendAsset[] = ['ETH', 'USDT']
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
const ethereumNetworkConfig = wdkConfigs.networks.ethereum.config as {
  paymasterToken?: { address?: string }
}
const USDT_ASSET = new BaseAsset({
  id: 'usdt-ethereum',
  network: ETHEREUM_NETWORK,
  symbol: 'USDT',
  name: 'Tether USD',
  decimals: 6,
  isNative: false,
  address: ethereumNetworkConfig.paymasterToken?.address ?? '',
})
const SEND_ASSET_CONFIG: Record<SendAsset, { asset: BaseAsset; assetId: string; decimals: number }> = {
  ETH: {
    asset: ETH_ASSET,
    assetId: 'eth',
    decimals: 18,
  },
  USDT: {
    asset: USDT_ASSET,
    assetId: 'usdt-ethereum',
    decimals: 6,
  },
}
const SEND_BALANCE_ASSETS = [ETH_ASSET, USDT_ASSET]
const ETHEREUM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/
const DECIMAL_AMOUNT_PATTERN = /^\d+(?:\.\d+)?$/
const SEND_SUCCESS_CLOSE_DELAY_MS = 1000

type UseSendFlowParams = {
  onSuccessClose: () => void
}

export type SendFlowState = {
  sendAssets: SendAsset[]
  sendAsset: SendAsset
  recipientAddress: string
  amount: string
  hasWalletContext: boolean
  feeMessage: string
  feeMessageTone: MessageTone
  submitInfoMessage: string
  submitInfoTone: MessageTone
  canContinue: boolean
  isSubmitting: boolean
  applySendAsset: (asset: SendAsset) => void
  applyRecipientAddress: (value: string) => void
  applyAmount: (value: string) => void
  handleContinue: () => Promise<void>
}

export function useSendFlow({ onSuccessClose }: UseSendFlowParams): SendFlowState {
  const { wallets, activeWalletId, status } = useWalletManager()
  const account = useAccount({
    accountIndex: DEFAULT_ACCOUNT_INDEX,
    network: ETHEREUM_NETWORK,
  })
  const [sendAsset, setSendAsset] = useState<SendAsset>('USDT')
  const [recipientAddress, setRecipientAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [feeEstimateStatus, setFeeEstimateStatus] = useState<FeeEstimateStatus>('idle')
  const [feeEstimateValue, setFeeEstimateValue] = useState<string | null>(null)
  const [submitStatus, setSubmitStatus] = useState<SendSubmitStatus>('idle')
  const [hasInsufficientFundsFromQuote, setHasInsufficientFundsFromQuote] = useState(false)
  const feeRequestIdRef = useRef(0)
  const submitRequestIdRef = useRef(0)
  const successCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hasWalletContext = useMemo(() => {
    if (!activeWalletId) {
      return false
    }
    const hasSelectedWallet = wallets.some(
      (wallet) => wallet.identifier === activeWalletId && wallet.exists,
    )
    return hasSelectedWallet && status === 'UNLOCKED' && Boolean(account.address) && account.account !== null
  }, [account.account, account.address, activeWalletId, status, wallets])

  const normalizedRecipient = recipientAddress.trim()
  const normalizedAmount = amount.trim()
  const selectedAssetConfig = SEND_ASSET_CONFIG[sendAsset]
  const assetDecimals = selectedAssetConfig.decimals

  const { data: sendBalanceResults } = useBalancesForWallet(
    DEFAULT_ACCOUNT_INDEX,
    SEND_BALANCE_ASSETS,
    {
      enabled: hasWalletContext,
    },
  )

  const normalizedBaseUnitAmount = useMemo(
    () => convertDecimalAmountToBaseUnits(normalizedAmount, assetDecimals),
    [assetDecimals, normalizedAmount],
  )

  const selectedAssetBalanceBaseUnits = useMemo(
    () => getSuccessfulAssetBalance(sendBalanceResults, selectedAssetConfig.assetId),
    [sendBalanceResults, selectedAssetConfig.assetId],
  )

  const hasInsufficientFunds = useMemo(() => {
    if (hasInsufficientFundsFromQuote) {
      return true
    }
    if (!normalizedBaseUnitAmount || normalizedBaseUnitAmount === '0') {
      return false
    }
    if (!selectedAssetBalanceBaseUnits) {
      return false
    }

    return isBaseUnitAmountGreaterThan(normalizedBaseUnitAmount, selectedAssetBalanceBaseUnits)
  }, [hasInsufficientFundsFromQuote, normalizedBaseUnitAmount, selectedAssetBalanceBaseUnits])

  const hasCompleteDraft = normalizedRecipient.length > 0 && normalizedAmount.length > 0
  const validationError: SendValidationError | null = useMemo(
    () =>
      getSendValidationError({
        hasWalletContext,
        recipient: normalizedRecipient,
        amount: normalizedAmount,
        assetDecimals,
        hasInsufficientFunds,
      }),
    [assetDecimals, hasInsufficientFunds, hasWalletContext, normalizedAmount, normalizedRecipient],
  )

  const canEstimateFee = hasCompleteDraft && validationError === null
  const canContinue =
    canEstimateFee &&
    feeEstimateStatus === 'ready' &&
    (submitStatus === 'idle' || submitStatus === 'error')

  const clearSuccessCloseTimeout = () => {
    if (successCloseTimeoutRef.current !== null) {
      clearTimeout(successCloseTimeoutRef.current)
      successCloseTimeoutRef.current = null
    }
  }

  const applySendAsset = (asset: SendAsset) => {
    setSendAsset(asset)
    setSubmitStatus('idle')
  }

  const applyRecipientAddress = (value: string) => {
    setRecipientAddress(value)
    setSubmitStatus('idle')
  }

  const applyAmount = (value: string) => {
    setAmount(value)
    setSubmitStatus('idle')
  }

  const handleContinue = async () => {
    if (!canContinue) {
      return
    }

    clearSuccessCloseTimeout()
    if (!normalizedBaseUnitAmount || normalizedBaseUnitAmount === '0') {
      setSubmitStatus('error')
      return
    }

    const requestId = submitRequestIdRef.current + 1
    submitRequestIdRef.current = requestId
    setSubmitStatus('submitting')
    try {
      const submitResult = await account.send({
        to: normalizedRecipient,
        asset: selectedAssetConfig.asset,
        amount: normalizedBaseUnitAmount,
      })

      if (submitRequestIdRef.current !== requestId) {
        return
      }

      if (submitResult.success) {
        setSubmitStatus('success')
        successCloseTimeoutRef.current = setTimeout(() => {
          if (submitRequestIdRef.current !== requestId) {
            return
          }
          onSuccessClose()
        }, SEND_SUCCESS_CLOSE_DELAY_MS)
        return
      }

      if (isInsufficientFundsFailure(submitResult)) {
        setHasInsufficientFundsFromQuote(true)
        setSubmitStatus('idle')
        return
      }

      setSubmitStatus('error')
    } catch (error: unknown) {
      if (submitRequestIdRef.current !== requestId) {
        return
      }
      if (isInsufficientFundsFailure(error)) {
        setHasInsufficientFundsFromQuote(true)
        setSubmitStatus('idle')
        return
      }
      setSubmitStatus('error')
    }
  }

  useEffect(() => {
    submitRequestIdRef.current += 1
    clearSuccessCloseTimeout()
    setHasInsufficientFundsFromQuote(false)
    setSubmitStatus('idle')
  }, [sendAsset, recipientAddress, amount])

  useEffect(
    () => () => {
      clearSuccessCloseTimeout()
    },
    [],
  )

  useEffect(() => {
    if (!canEstimateFee) {
      feeRequestIdRef.current += 1
      setFeeEstimateStatus('idle')
      setFeeEstimateValue(null)
      return
    }

    const requestId = feeRequestIdRef.current + 1
    feeRequestIdRef.current = requestId
    setFeeEstimateStatus('loading')

    void (async () => {
      if (!normalizedBaseUnitAmount || normalizedBaseUnitAmount === '0') {
        if (feeRequestIdRef.current !== requestId) {
          return
        }
        setFeeEstimateValue(null)
        setFeeEstimateStatus('error')
        return
      }

      try {
        const feeResult = await account.estimateFee({
          to: normalizedRecipient,
          asset: selectedAssetConfig.asset,
          amount: normalizedBaseUnitAmount,
        })

        if (feeRequestIdRef.current !== requestId) {
          return
        }

        if (!feeResult.success) {
          if (isInsufficientFundsFailure(feeResult)) {
            setHasInsufficientFundsFromQuote(true)
            setFeeEstimateValue(null)
            setFeeEstimateStatus('idle')
            return
          }
          setFeeEstimateValue(null)
          setFeeEstimateStatus('error')
          return
        }

        const formattedFee = formatWeiToEth(feeResult.fee, 12)
        const feeLabel =
          formattedFee === '0' && feeResult.fee !== '0'
            ? '<0.000000000001 ETH'
            : `${formattedFee} ETH`
        setFeeEstimateValue(feeLabel)
        setFeeEstimateStatus('ready')
      } catch (error: unknown) {
        if (feeRequestIdRef.current !== requestId) {
          return
        }
        if (isInsufficientFundsFailure(error)) {
          setHasInsufficientFundsFromQuote(true)
          setFeeEstimateValue(null)
          setFeeEstimateStatus('idle')
          return
        }
        setFeeEstimateValue(null)
        setFeeEstimateStatus('error')
      }
    })()
  }, [account, canEstimateFee, normalizedBaseUnitAmount, normalizedRecipient, selectedAssetConfig.asset])

  useFocusEffect(
    useCallback(() => {
      const scannedRecipient = consumePendingScannedRecipientAddress()
      if (!scannedRecipient) {
        return
      }
      setRecipientAddress(scannedRecipient)
      setSubmitStatus('idle')
      setFeeEstimateStatus('idle')
      setFeeEstimateValue(null)
    }, []),
  )

  const feeMessage =
    feeEstimateStatus === 'loading'
      ? getString('sendFeeEstimateLoadingMessage')
      : feeEstimateStatus === 'error'
        ? getString('sendFeeEstimateErrorMessage')
        : feeEstimateStatus === 'ready'
          ? feeEstimateValue ?? getString('sendFeeEstimateErrorMessage')
          : getString('sendFeeEstimateIdleMessage')

  const feeMessageTone: MessageTone =
    feeEstimateStatus === 'error'
      ? 'error'
      : feeEstimateStatus === 'ready'
        ? 'success'
        : 'neutral'

  const submitInfoMessage = getSubmitInfoMessage({
    submitStatus,
    validationError,
    sendAsset,
    canContinue,
  })

  const submitInfoTone: MessageTone =
    submitStatus === 'error' || validationError !== null
      ? 'error'
      : submitStatus === 'success'
        ? 'success'
        : 'neutral'

  return {
    sendAssets: SEND_ASSETS,
    sendAsset,
    recipientAddress,
    amount,
    hasWalletContext,
    feeMessage,
    feeMessageTone,
    submitInfoMessage,
    submitInfoTone,
    canContinue,
    isSubmitting: submitStatus === 'submitting',
    applySendAsset,
    applyRecipientAddress,
    applyAmount,
    handleContinue,
  }
}

type SendValidationParams = {
  hasWalletContext: boolean
  recipient: string
  amount: string
  assetDecimals: number
  hasInsufficientFunds: boolean
}

function getSendValidationError({
  hasWalletContext,
  recipient,
  amount,
  assetDecimals,
  hasInsufficientFunds,
}: SendValidationParams): SendValidationError | null {
  if (!hasWalletContext) {
    return 'wallet_unavailable'
  }
  if (recipient.length === 0 || amount.length === 0) {
    return null
  }
  if (!ETHEREUM_ADDRESS_PATTERN.test(recipient)) {
    return 'recipient_invalid'
  }
  if (!DECIMAL_AMOUNT_PATTERN.test(amount)) {
    return 'amount_format_invalid'
  }
  const baseUnitAmount = convertDecimalAmountToBaseUnits(amount, assetDecimals)
  if (baseUnitAmount === null) {
    return 'amount_precision_invalid'
  }
  if (baseUnitAmount === '0') {
    return 'amount_not_positive'
  }
  if (hasInsufficientFunds) {
    return 'insufficient_funds'
  }
  return null
}

type SubmitInfoParams = {
  submitStatus: SendSubmitStatus
  validationError: SendValidationError | null
  sendAsset: SendAsset
  canContinue: boolean
}

function getSubmitInfoMessage({
  submitStatus,
  validationError,
  sendAsset,
  canContinue,
}: SubmitInfoParams): string {
  if (submitStatus === 'submitting') {
    return getString('sendSubmittingAction')
  }
  if (submitStatus === 'success') {
    return getString('sendSubmitSuccessMessage')
  }
  if (submitStatus === 'error') {
    return getString('sendSubmitErrorMessage')
  }

  const validationMessage = getValidationMessage(validationError, sendAsset)
  if (validationMessage) {
    return validationMessage
  }

  if (canContinue) {
    return getString('sendReadyToSubmitMessage')
  }
  return getString('sendSubmitDisabledMessage')
}

function getValidationMessage(
  validationError: SendValidationError | null,
  sendAsset: SendAsset,
): string | null {
  switch (validationError) {
    case 'wallet_unavailable':
      return getString('walletUnavailableMessage')
    case 'recipient_invalid':
      return getString('sendInvalidRecipientAddressMessage')
    case 'amount_format_invalid':
      return getString('sendInvalidAmountFormatMessage')
    case 'amount_not_positive':
      return getString('sendAmountMustBeGreaterThanZeroMessage')
    case 'amount_precision_invalid':
      return sendAsset === 'ETH'
        ? getString('sendAmountPrecisionExceededEthMessage')
        : getString('sendAmountPrecisionExceededUsdtMessage')
    case 'insufficient_funds':
      return getString('sendInsufficientFundsMessage')
    default:
      return null
  }
}

type BalanceResultLike = {
  assetId?: string
  success?: boolean
  balance?: string | null
}

function getSuccessfulAssetBalance(balanceResults: unknown, assetId: string): string | null {
  if (!Array.isArray(balanceResults) || balanceResults.length === 0) {
    return null
  }

  const matchedResult = balanceResults.find((entry) => {
    if (!isBalanceResultLike(entry)) {
      return false
    }
    return entry.assetId === assetId
  })

  if (!isBalanceResultLike(matchedResult) || matchedResult.success !== true) {
    return null
  }

  if (typeof matchedResult.balance !== 'string' || matchedResult.balance.length === 0) {
    return null
  }

  return matchedResult.balance
}

function isBalanceResultLike(value: unknown): value is BalanceResultLike {
  return typeof value === 'object' && value !== null
}

function isBaseUnitAmountGreaterThan(leftValue: string, rightValue: string): boolean {
  try {
    return BigInt(leftValue) > BigInt(rightValue)
  } catch {
    return false
  }
}

function isInsufficientFundsFailure(value: unknown): boolean {
  const normalizedText = extractErrorText(value).toLowerCase()
  if (normalizedText.length === 0) {
    return false
  }

  return (
    normalizedText.includes('insufficient funds') ||
    normalizedText.includes('transfer amount exceeds balance') ||
    normalizedText.includes('erc20: transfer amount exceeds balance') ||
    normalizedText.includes('insufficient_funds') ||
    normalizedText.includes('account_balances')
  )
}

function extractErrorText(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }
  if (value instanceof Error) {
    return value.message
  }
  if (typeof value === 'object' && value !== null) {
    try {
      return JSON.stringify(value)
    } catch {
      return ''
    }
  }
  return ''
}
