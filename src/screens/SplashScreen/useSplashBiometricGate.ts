import * as LocalAuthentication from 'expo-local-authentication'
import { useCallback, useEffect, useState } from 'react'
import { Alert } from 'react-native'
import { getString } from '../../constants/strings'
import {
  getStoredAuthState,
  setStoredAuthState,
  STORED_AUTH_STATES,
} from '../../services/authState'

type UseSplashBiometricGateParams = {
  onAuthenticated: () => void
}

type BiometricGateMode = 'checking' | 'setup' | 'unlock'

export function useSplashBiometricGate({ onAuthenticated }: UseSplashBiometricGateParams) {
  const [mode, setMode] = useState<BiometricGateMode>('checking')
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    let isMounted = true

    const checkStartupBiometricFlow = async () => {
      setIsProcessing(true)

      try {
        const authState = await getStoredAuthState()
        if (!isMounted) {
          return
        }

        if (authState === STORED_AUTH_STATES.biometricUnlockRequired) {
          setMode('unlock')

          const isAuthenticated = await tryBiometricAuthentication()
          if (isMounted && isAuthenticated) {
            onAuthenticated()
            return
          }

          return
        }

        setMode('setup')
      } catch {
        if (!isMounted) {
          return
        }
        setMode('unlock')
        Alert.alert(
          getString('biometricUnexpectedErrorTitle'),
          getString('biometricUnexpectedErrorMessage'),
        )
      } finally {
        if (isMounted) {
          setIsProcessing(false)
        }
      }
    }

    void checkStartupBiometricFlow()

    return () => {
      isMounted = false
    }
  }, [onAuthenticated])

  const handleEnableBiometric = useCallback(async () => {
    if (mode === 'checking') {
      return
    }

    setIsProcessing(true)

    try {
      if (mode === 'setup') {
        const supported = await isBiometricSupported()
        if (!supported) {
          Alert.alert(
            getString('biometricNotSupportedTitle'),
            getString('biometricNotSupportedMessage'),
          )
          return
        }
      }

      const isAuthenticated = await tryBiometricAuthentication()
      if (!isAuthenticated) {
        Alert.alert(
          getString('biometricAuthenticationFailedTitle'),
          getString('biometricAuthenticationFailedMessage'),
        )
        return
      }

      if (mode === 'setup') {
        await setStoredAuthState(STORED_AUTH_STATES.biometricUnlockRequired)
      }
      onAuthenticated()
    } catch {
      Alert.alert(
        getString('biometricUnexpectedErrorTitle'),
        getString('biometricUnexpectedErrorMessage'),
      )
    } finally {
      setIsProcessing(false)
    }
  }, [mode, onAuthenticated])

  const showContinueButton = mode !== 'checking'
  const instructionText =
    mode === 'setup'
      ? getString('enableBiometricDescription')
      : mode === 'unlock'
        ? getString('biometricUnlockRequiredDescription')
        : getString('biometricCheckingStatus')
  const buttonLabel =
    mode === 'setup'
      ? getString('enableBiometricToContinue')
      : getString('retryBiometricAuthentication')

  return {
    showContinueButton,
    buttonLabel,
    instructionText,
    isProcessing,
    handleEnableBiometric,
  }
}

async function isBiometricSupported(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync()
  const isEnrolled = await LocalAuthentication.isEnrolledAsync()
  return hasHardware && isEnrolled
}

async function tryBiometricAuthentication(): Promise<boolean> {
  const authenticationResult = await LocalAuthentication.authenticateAsync()
  return authenticationResult.success
}
