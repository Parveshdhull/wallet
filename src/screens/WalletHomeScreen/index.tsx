import { useRouter } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { MissingWalletCard, WalletDetailsContent } from './components/WalletBody'
import { ReceiveAddressModal } from './components/ReceiveAddressModal'
import { SendFlowModal, type SendAsset } from './components/SendFlowModal'
import { SendQrScanEntryModal } from './components/SendQrScanEntryModal'
import { WalletFooterActions } from './components/WalletFooterActions'
import { WalletHeader } from './components/WalletHeader'
import { walletHomeStyles as styles } from './styles'
import { useWalletHomeData } from './useWalletHomeData'

export function WalletHomeScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const {
    selectedWallet,
    addressLabel,
    fullAddress,
    isBalanceLoading,
    balanceError,
    balances,
    isActivityLoading,
    activityError,
    transactions,
  } = useWalletHomeData()
  const [isReceiveOpen, setIsReceiveOpen] = useState(false)
  const [isSendOpen, setIsSendOpen] = useState(false)
  const [isSendScanEntryOpen, setIsSendScanEntryOpen] = useState(false)
  const [sendAsset, setSendAsset] = useState<SendAsset>('ETH')
  const [sendRecipientAddress, setSendRecipientAddress] = useState('')
  const [sendAmount, setSendAmount] = useState('')
  const walletName = selectedWallet?.identifier ?? getString('walletHome')

  const resetSendDraft = () => {
    setSendAsset('ETH')
    setSendRecipientAddress('')
    setSendAmount('')
  }

  const openSend = () => {
    if (!selectedWallet) {
      return
    }
    setIsSendOpen(true)
  }

  const closeSend = () => {
    setIsSendOpen(false)
    setIsSendScanEntryOpen(false)
    resetSendDraft()
  }

  const openSendScanEntry = () => setIsSendScanEntryOpen(true)
  const closeSendScanEntry = () => setIsSendScanEntryOpen(false)
  const openReceive = () => setIsReceiveOpen(true)
  const closeReceive = () => setIsReceiveOpen(false)

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.content}>
        <WalletHeader walletName={walletName} colors={colors} onClose={() => router.back()} />

        {!selectedWallet ? (
          <MissingWalletCard colors={colors} />
        ) : (
          <WalletDetailsContent
            addressLabel={addressLabel}
            isBalanceLoading={isBalanceLoading}
            balanceError={balanceError}
            balances={balances}
            isActivityLoading={isActivityLoading}
            activityError={activityError}
            transactions={transactions}
            colors={colors}
          />
        )}
      </View>

      <WalletFooterActions
        colors={colors}
        onSend={openSend}
        onReceive={openReceive}
      />
      {isReceiveOpen ? (
        <ReceiveAddressModal
          visible={isReceiveOpen}
          address={selectedWallet ? fullAddress : null}
          colors={colors}
          onClose={closeReceive}
        />
      ) : null}
      {isSendOpen ? (
        <SendFlowModal
          visible={isSendOpen}
          colors={colors}
          selectedAsset={sendAsset}
          recipientAddress={sendRecipientAddress}
          amount={sendAmount}
          onSelectAsset={setSendAsset}
          onRecipientAddressChange={setSendRecipientAddress}
          onAmountChange={setSendAmount}
          onOpenScan={openSendScanEntry}
          onClose={closeSend}
        />
      ) : null}
      {isSendScanEntryOpen ? (
        <SendQrScanEntryModal
          visible={isSendScanEntryOpen}
          colors={colors}
          onClose={closeSendScanEntry}
        />
      ) : null}
    </SafeAreaView>
  )
}
