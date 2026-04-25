import { CameraView, type BarcodeScanningResult, useCameraPermissions } from 'expo-camera'
import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { setPendingScannedRecipientAddress } from '../../services/sendScanBridge'
import { parseRecipientAddressFromQrPayload } from './parseRecipientQr'
import { sendScanScreenStyles as styles } from './styles'

const INVALID_SCAN_RESET_DELAY_MS = 1400

export function SendScanScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const [cameraPermission, requestCameraPermission] = useCameraPermissions()
  const [isScanLocked, setIsScanLocked] = useState(false)
  const [invalidScanMessage, setInvalidScanMessage] = useState<string | null>(null)
  const scanLockRef = useRef(false)
  const invalidScanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (invalidScanTimerRef.current) {
        clearTimeout(invalidScanTimerRef.current)
        invalidScanTimerRef.current = null
      }
    }
  }, [])

  const clearInvalidScanTimer = () => {
    if (invalidScanTimerRef.current) {
      clearTimeout(invalidScanTimerRef.current)
      invalidScanTimerRef.current = null
    }
  }

  const resetScanLockAfterInvalidPayload = () => {
    clearInvalidScanTimer()
    invalidScanTimerRef.current = setTimeout(() => {
      scanLockRef.current = false
      setIsScanLocked(false)
      invalidScanTimerRef.current = null
    }, INVALID_SCAN_RESET_DELAY_MS)
  }

  const handleInvalidPayload = () => {
    setInvalidScanMessage(getString('sendScanInvalidPayloadMessage'))
    scanLockRef.current = true
    setIsScanLocked(true)
    resetScanLockAfterInvalidPayload()
  }

  const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (scanLockRef.current || isScanLocked) {
      return
    }
    scanLockRef.current = true
    setIsScanLocked(true)

    const parsedAddress = parseRecipientAddressFromQrPayload(data)
    if (!parsedAddress) {
      handleInvalidPayload()
      return
    }

    clearInvalidScanTimer()
    setInvalidScanMessage(null)
    setPendingScannedRecipientAddress(parsedAddress)
    router.back()
  }

  const permissionStatus = cameraPermission?.status
  const canShowScanner = permissionStatus === 'granted'
  const isPermissionDenied = permissionStatus === 'denied'
  const isPermissionUndetermined = permissionStatus === 'undetermined' || !cameraPermission

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primaryText }]}>{getString('sendScanTitle')}</Text>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Text style={[styles.closeText, { color: colors.secondaryText }]}>
              {getString('closeAction')}
            </Text>
          </Pressable>
        </View>

        {canShowScanner ? (
          <>
            <View
              style={[
                styles.cameraContainer,
                { backgroundColor: colors.inputBackground, borderColor: colors.borderSubtle },
              ]}
            >
              <CameraView
                style={styles.camera}
                facing="back"
                onBarcodeScanned={handleBarcodeScanned}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              />
            </View>
            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.inputBackground, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.infoTitle, { color: colors.primaryText }]}>
                {getString('sendScanHintTitle')}
              </Text>
              <Text style={[styles.infoText, { color: colors.secondaryText }]}>
                {getString('sendScanHintDescription')}
              </Text>
              <Text
                style={[
                  styles.infoText,
                  { color: invalidScanMessage ? colors.destructiveText : colors.secondaryText },
                ]}
              >
                {invalidScanMessage ?? getString('sendScanWaitingMessage')}
              </Text>
            </View>
          </>
        ) : (
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.inputBackground, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.infoTitle, { color: colors.primaryText }]}>
              {getString('sendScanPermissionTitle')}
            </Text>
            <Text
              style={[
                styles.infoText,
                { color: isPermissionDenied ? colors.destructiveText : colors.secondaryText },
              ]}
            >
              {isPermissionDenied
                ? getString('sendScanPermissionDeniedMessage')
                : getString('sendScanPermissionPromptMessage')}
            </Text>
            <Pressable
              style={[
                styles.actionButton,
                {
                  backgroundColor: colors.primaryButtonBackground,
                  borderColor: colors.primaryButtonBackground,
                },
              ]}
              onPress={() => {
                void requestCameraPermission()
              }}
            >
              <Text style={[styles.actionButtonText, { color: colors.primaryButtonText }]}>
                {isPermissionUndetermined
                  ? getString('sendScanPermissionRequestAction')
                  : getString('sendScanPermissionRetryAction')}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  )
}
