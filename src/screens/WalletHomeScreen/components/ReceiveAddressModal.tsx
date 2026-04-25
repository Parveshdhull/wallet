import * as Clipboard from 'expo-clipboard'
import { Alert, Modal, Platform, Pressable, Text, ToastAndroid, View } from 'react-native'
import { QRCode } from '@tetherto/wdk-uikit-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { AppColors } from '../../../constants/colors'
import { getString } from '../../../constants/strings'
import { walletHomeStyles as styles } from '../styles'

type ReceiveAddressModalProps = {
  visible: boolean
  address: string | null
  colors: AppColors
  onClose: () => void
}

export function ReceiveAddressModal({
  visible,
  address,
  colors,
  onClose,
}: ReceiveAddressModalProps) {
  const hasAddress = Boolean(address)
  const insets = useSafeAreaInsets()
  const handleCopyAddress = async () => {
    if (!address) {
      return
    }

    await Clipboard.setStringAsync(address)
    if (Platform.OS === 'android') {
      ToastAndroid.show(getString('addressCopiedMessage'), ToastAndroid.SHORT)
      return
    }
    Alert.alert(getString('addressCopiedMessage'))
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.receiveOverlay}>
        <Pressable style={styles.receiveBackdrop} onPress={onClose} />
        <View
          style={[
            styles.receiveSheet,
            {
              backgroundColor: colors.surfaceBackground,
              borderColor: colors.borderSubtle,
              paddingBottom: Math.max(insets.bottom, 12) + 16,
            },
          ]}
        >
          <Text style={[styles.receiveTitle, { color: colors.primaryText }]}>
            {getString('receiveAddressTitle')}
          </Text>

          {hasAddress ? (
            <View
              style={[
                styles.qrCard,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <QRCode
                value={address ?? ''}
                size={196}
                color={colors.primaryText}
                backgroundColor={colors.inputBackground}
              />
            </View>
          ) : (
            <Text style={[styles.helperText, { color: colors.secondaryText }]}>
              {getString('receiveAddressUnavailableMessage')}
            </Text>
          )}

          <Pressable
            onPress={handleCopyAddress}
            disabled={!hasAddress}
            style={({ pressed }) => [
              styles.receiveAddressCard,
              {
                backgroundColor: colors.inputBackground,
                borderColor: colors.borderSubtle,
                opacity: pressed && hasAddress ? 0.85 : 1,
              },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('address')}
            </Text>
            <Text
              selectable={hasAddress}
              style={[
                styles.receiveAddressValue,
                { color: hasAddress ? colors.primaryText : colors.secondaryText },
              ]}
            >
              {hasAddress ? address : getString('receiveAddressUnavailableMessage')}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.receiveCloseButton,
              {
                backgroundColor: colors.primaryButtonBackground,
                borderColor: colors.primaryButtonBackground,
              },
            ]}
            onPress={onClose}
          >
            <Text style={[styles.actionButtonText, { color: colors.primaryButtonText }]}>
              {getString('closeAction')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}
