import { Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAppColors } from '../src/hooks/useAppColors'

export default function MainScreen() {
  const { colors } = useAppColors()

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screenBackground, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: colors.primaryText, fontSize: 24, fontWeight: '700' }}>Main Screen</Text>
    </SafeAreaView>
  )
}
