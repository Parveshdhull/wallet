import { StatusBar } from 'expo-status-bar'
import { Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../constants/strings'
import { useAppColors } from '../hooks/useAppColors'
import { splashStyles as styles } from './SplashScreen.styles'

export function SplashScreen() {
  const { colorScheme, colors } = useAppColors()
  const walletName = getString('walletName')

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <StatusBar
        style={colorScheme === 'dark' ? 'light' : 'dark'}
        backgroundColor={colors.screenBackground}
      />
      <Text style={[styles.title, { color: colors.primaryText }]}>{walletName}</Text>
    </SafeAreaView>
  )
}
