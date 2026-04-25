import { useWalletManager } from '@tetherto/wdk-react-native-core'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { switchWalletSession } from '../../services/wallet'
import { walletsStyles as styles } from './styles'

export function WalletsScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const { wallets, activeWalletId, setActiveWalletId, status, lock, unlock } =
    useWalletManager()
  const [switchingWalletId, setSwitchingWalletId] = useState<string | null>(null)
  const availableWallets = useMemo(
    () => wallets.filter((wallet) => wallet.exists),
    [wallets],
  )

  const hasNoWallets = availableWallets.length === 0
  const isLoading = status === 'LOADING' && hasNoWallets
  const hasWalletError = status === 'ERROR' && hasNoWallets
  const isSwitchingWallet = switchingWalletId !== null

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.primaryText }]}>{getString('wallets')}</Text>

        <View style={styles.listSection}>
          {isLoading ? (
            <Text style={[styles.emptyText, { color: colors.secondaryText }]}>{getString('loadingWallets')}</Text>
          ) : hasWalletError ? (
            <Text style={[styles.emptyText, { color: colors.secondaryText }]}>{getString('walletsUnavailableMessage')}</Text>
          ) : availableWallets.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.secondaryText }]}>{getString('noWalletsAvailableYet')}</Text>
          ) : (
            availableWallets.map((wallet) => {
              const isActive = wallet.identifier === activeWalletId

              return (
                <Pressable
                  key={wallet.identifier}
                  style={[styles.walletRow, { backgroundColor: colors.surfaceBackground, borderColor: colors.borderSubtle }]}
                  disabled={isSwitchingWallet}
                  onPress={() => {
                    if (isSwitchingWallet) {
                      return
                    }

                    const handleWalletSelect = async () => {
                      setSwitchingWalletId(wallet.identifier)

                      try {
                        const switched = await switchWalletSession({
                          isActive,
                          nextWalletId: wallet.identifier,
                          status,
                          setActiveWalletId,
                          lock,
                          unlock,
                        })

                        if (!switched) {
                          return
                        }

                        router.push('/wallet-home')
                      } finally {
                        setSwitchingWalletId(null)
                      }
                    }

                    void handleWalletSelect()
                  }}
                >
                  <Text style={[styles.walletRowText, { color: colors.primaryText }]}>{wallet.identifier}</Text>
                  {isActive ? (
                    <Text style={[styles.activeBadge, { color: colors.secondaryText }]}>
                      {getString('activeBadge')}
                    </Text>
                  ) : null}
                </Pressable>
              )
            })
          )}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={[styles.primaryButton, { backgroundColor: colors.primaryButtonBackground }]}
            onPress={() => router.push('/create-wallet')}
          >
            <Text style={[styles.primaryButtonText, { color: colors.primaryButtonText }]}>
              {getString('createNewWallet')}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.secondaryButton, { borderColor: colors.borderSubtle, backgroundColor: colors.surfaceBackground }]}
            onPress={() => router.push('/import-seed')}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.primaryText }]}>
              {getString('importSeedPhrase')}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  )
}
