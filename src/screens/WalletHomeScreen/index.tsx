import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { MissingWalletCard, WalletDetailsContent } from './components/WalletBody'
import { ReceiveAddressModal } from './components/ReceiveAddressModal'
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
    hasBalance,
    isBalanceLoading,
    balanceError,
    formattedEthBalance,
    isActivityLoading,
    activityError,
    transactions,
  } = useWalletHomeData()
  const [isReceiveOpen, setIsReceiveOpen] = useState(false)
  const walletName = selectedWallet?.identifier ?? getString('walletHome')
  const showNotImplementedAlert = () => Alert.alert(getString('notImplementedNotice'))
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
            hasBalance={hasBalance}
            isBalanceLoading={isBalanceLoading}
            balanceError={balanceError}
            formattedEthBalance={formattedEthBalance}
            isActivityLoading={isActivityLoading}
            activityError={activityError}
            transactions={transactions}
            colors={colors}
          />
        )}
      </View>

      <WalletFooterActions
        colors={colors}
        onSend={showNotImplementedAlert}
        onReceive={openReceive}
      />
      <ReceiveAddressModal
        visible={isReceiveOpen}
        address={selectedWallet ? fullAddress : null}
        colors={colors}
        onClose={closeReceive}
      />
    </SafeAreaView>
  )
}
