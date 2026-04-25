import { useRouter } from 'expo-router'
import { Alert, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { walletsStyles as styles } from './styles'

const STORED_WALLETS = ['Primary Wallet', 'Savings Wallet']

export function WalletsScreen() {
  const router = useRouter()
  const { colors } = useAppColors()

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.primaryText }]}>{getString('walletsTitle')}</Text>

        <View style={styles.listSection}>
          {STORED_WALLETS.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.secondaryText }]}>{getString('noWalletsAvailable')}</Text>
          ) : (
            STORED_WALLETS.map((walletName) => (
              <Pressable
                key={walletName}
                style={[styles.walletRow, { backgroundColor: colors.surfaceBackground, borderColor: colors.borderSubtle }]}
                onPress={() => Alert.alert(walletName, getString('notImplementedNotice'))}
              >
                <Text style={[styles.walletRowText, { color: colors.primaryText }]}>{walletName}</Text>
              </Pressable>
            ))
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
