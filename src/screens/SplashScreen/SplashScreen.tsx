import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useCallback } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { splashStyles as styles } from './SplashScreen.styles'
import { useSplashBiometricGate } from './useSplashBiometricGate'

export function SplashScreen() {
  const router = useRouter()
  const { colorScheme, colors } = useAppColors()
  const walletName = getString('walletName')
  const navigateToMain = useCallback(() => {
    router.replace('/main')
  }, [router])

  const { showContinueButton, buttonLabel, instructionText, isProcessing, handleEnableBiometric } =
    useSplashBiometricGate({
      onAuthenticated: navigateToMain,
    })

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <StatusBar
        style={colorScheme === 'dark' ? 'light' : 'dark'}
        backgroundColor={colors.screenBackground}
      />
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.primaryText }]}>{walletName}</Text>
        <Text style={[styles.instructionText, { color: colors.primaryText }]}>{instructionText}</Text>
        <View style={styles.bottomSection}>
          {showContinueButton ? (
            <Pressable
              style={[styles.continueButton, { backgroundColor: colors.primaryButtonBackground }]}
              disabled={isProcessing}
              onPress={handleEnableBiometric}
            >
              <Text style={[styles.continueButtonText, { color: colors.primaryButtonText }]}>
                {isProcessing ? getString('processingBiometricRequest') : buttonLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  )
}
