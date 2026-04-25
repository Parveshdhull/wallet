import { useFocusEffect } from '@react-navigation/native'
import { useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useWalletManager } from '@tetherto/wdk-react-native-core'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { consumePendingScannedRecipientAddress } from '../../services/sendScanBridge'
import { sendScreenStyles as styles } from './styles'

type SendAsset = 'ETH' | 'USDT'
type FeeEstimateStatus = 'idle' | 'loading' | 'ready' | 'error'
type SendSubmitStatus = 'idle' | 'submitting' | 'success' | 'error'
type SendValidationError =
  | 'wallet_unavailable'
  | 'recipient_invalid'
  | 'amount_format_invalid'
  | 'amount_not_positive'
  | 'amount_precision_invalid'

const SEND_ASSETS: SendAsset[] = ['ETH', 'USDT']
const ASSET_DECIMALS: Record<SendAsset, number> = {
  ETH: 18,
  USDT: 6,
}
const ETHEREUM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/
const DECIMAL_AMOUNT_PATTERN = /^\d+(?:\.\d+)?$/

export function SendScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const { wallets, activeWalletId } = useWalletManager()
  const [sendAsset, setSendAsset] = useState<SendAsset>('ETH')
  const [recipientAddress, setRecipientAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [feeEstimateStatus, setFeeEstimateStatus] = useState<FeeEstimateStatus>('idle')
  const [feeEstimateValue, setFeeEstimateValue] = useState<string | null>(null)
  const [submitStatus, setSubmitStatus] = useState<SendSubmitStatus>('idle')
  const feeEstimateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hasWalletContext = useMemo(() => {
    if (!activeWalletId) {
      return false
    }
    return wallets.some((wallet) => wallet.identifier === activeWalletId && wallet.exists)
  }, [activeWalletId, wallets])

  const normalizedRecipient = recipientAddress.trim()
  const normalizedAmount = amount.trim()
  const assetDecimals = ASSET_DECIMALS[sendAsset]

  const hasCompleteDraft = normalizedRecipient.length > 0 && normalizedAmount.length > 0
  const validationError: SendValidationError | null = useMemo(
    () =>
      getSendValidationError({
        hasWalletContext,
        recipient: normalizedRecipient,
        amount: normalizedAmount,
        assetDecimals,
      }),
    [assetDecimals, hasWalletContext, normalizedAmount, normalizedRecipient],
  )

  const canEstimateFee = hasCompleteDraft && validationError === null
  const canContinue =
    canEstimateFee && feeEstimateStatus === 'ready' && submitStatus !== 'submitting'

  const clearTimers = () => {
    if (feeEstimateTimerRef.current) {
      clearTimeout(feeEstimateTimerRef.current)
      feeEstimateTimerRef.current = null
    }
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current)
      submitTimerRef.current = null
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

  const handleContinue = () => {
    if (!canContinue) {
      return
    }

    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current)
    }
    setSubmitStatus('submitting')
    submitTimerRef.current = setTimeout(() => {
      const shouldSimulateError = amount.trim() === '0.13'
      setSubmitStatus(shouldSimulateError ? 'error' : 'success')
      submitTimerRef.current = null
    }, 850)
  }

  useEffect(() => {
    setSubmitStatus('idle')
  }, [sendAsset, recipientAddress, amount])

  useEffect(() => {
    if (feeEstimateTimerRef.current) {
      clearTimeout(feeEstimateTimerRef.current)
      feeEstimateTimerRef.current = null
    }

    if (!canEstimateFee) {
      setFeeEstimateStatus('idle')
      setFeeEstimateValue(null)
      return
    }

    setFeeEstimateStatus('loading')
    feeEstimateTimerRef.current = setTimeout(() => {
      const parsedAmountForSimulation = Number(normalizedAmount)
      if (Number.isFinite(parsedAmountForSimulation) && parsedAmountForSimulation > 1000000) {
        setFeeEstimateValue(null)
        setFeeEstimateStatus('error')
        feeEstimateTimerRef.current = null
        return
      }
      const feeLabel = sendAsset === 'ETH' ? '~0.00042 ETH' : '~0.00038 ETH'
      setFeeEstimateValue(feeLabel)
      setFeeEstimateStatus('ready')
      feeEstimateTimerRef.current = null
    }, 500)

    return () => {
      if (feeEstimateTimerRef.current) {
        clearTimeout(feeEstimateTimerRef.current)
        feeEstimateTimerRef.current = null
      }
    }
  }, [canEstimateFee, normalizedAmount, recipientAddress, sendAsset])

  useEffect(() => () => clearTimers(), [])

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

  const feeMessageColor =
    feeEstimateStatus === 'error'
      ? colors.destructiveText
      : feeEstimateStatus === 'ready'
        ? colors.primaryText
        : colors.secondaryText

  const submitInfoMessage = getSubmitInfoMessage({
    submitStatus,
    validationError,
    sendAsset,
    canContinue,
  })

  const submitInfoColor =
    submitStatus === 'error' || validationError !== null
      ? colors.destructiveText
      : submitStatus === 'success'
        ? colors.primaryText
        : colors.secondaryText

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primaryText }]}>{getString('sendFundsTitle')}</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={[styles.closeText, { color: colors.secondaryText }]}>
              {getString('closeAction')}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.fieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendAssetLabel')}
            </Text>
            <View style={styles.assetSelector}>
              {SEND_ASSETS.map((asset) => {
                const isSelected = asset === sendAsset
                return (
                  <Pressable
                    key={asset}
                    style={[
                      styles.assetButton,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryButtonBackground
                          : colors.inputBackground,
                        borderColor: isSelected ? colors.primaryButtonBackground : colors.borderSubtle,
                      },
                    ]}
                    onPress={() => applySendAsset(asset)}
                  >
                    <Text
                      style={[
                        styles.assetButtonText,
                        { color: isSelected ? colors.primaryButtonText : colors.primaryText },
                      ]}
                    >
                      {asset}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendRecipientAddressLabel')}
            </Text>
            <TextInput
              value={recipientAddress}
              onChangeText={applyRecipientAddress}
              placeholder={getString('sendRecipientAddressPlaceholder')}
              placeholderTextColor={colors.secondaryText}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                  color: colors.primaryText,
                },
              ]}
            />
            <Pressable
              onPress={() => router.push('/send-scan')}
              style={[
                styles.secondaryButton,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.primaryText }]}>
                {getString('sendScanQrAction')}
              </Text>
            </Pressable>
            <Text style={[styles.infoText, { color: colors.secondaryText }]}>
              {getString('sendScanPlaceholderDescription')}
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendAmountLabel')}
            </Text>
            <TextInput
              value={amount}
              onChangeText={applyAmount}
              placeholder={getString('sendAmountPlaceholder')}
              placeholderTextColor={colors.secondaryText}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                  color: colors.primaryText,
                },
              ]}
            />
          </View>

          <View
            style={[
              styles.feeCard,
              { backgroundColor: colors.inputBackground, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendFeeEstimateLabel')}
            </Text>
            <Text style={[styles.feeValue, { color: feeMessageColor }]}>{feeMessage}</Text>
          </View>

          {!hasWalletContext ? (
            <Text style={[styles.infoText, { color: colors.destructiveText }]}>
              {getString('walletUnavailableMessage')}
            </Text>
          ) : null}

          <Text style={[styles.infoText, { color: submitInfoColor }]}>{submitInfoMessage}</Text>
          <Text style={[styles.infoText, { color: colors.secondaryText }]}>
            {getString('sendDeferredNote')}
          </Text>

          <Pressable
            disabled={!canContinue}
            onPress={handleContinue}
            style={[
              styles.primaryButton,
              {
                backgroundColor: colors.primaryButtonBackground,
                borderColor: colors.primaryButtonBackground,
                opacity: canContinue ? 1 : 0.65,
              },
            ]}
          >
            <Text style={[styles.actionButtonText, { color: colors.primaryButtonText }]}>
              {submitStatus === 'submitting'
                ? getString('sendSubmittingAction')
                : getString('continueAction')}
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

type SendValidationParams = {
  hasWalletContext: boolean
  recipient: string
  amount: string
  assetDecimals: number
}

function getSendValidationError({
  hasWalletContext,
  recipient,
  amount,
  assetDecimals,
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
  const numericAmount = Number(amount)
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return 'amount_not_positive'
  }
  const decimalPart = amount.split('.')[1] ?? ''
  if (decimalPart.length > assetDecimals) {
    return 'amount_precision_invalid'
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
    default:
      return null
  }
}
