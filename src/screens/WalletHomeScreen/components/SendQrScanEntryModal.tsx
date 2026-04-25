import { Modal, Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { AppColors } from '../../../constants/colors'
import { getString } from '../../../constants/strings'
import { walletHomeStyles as styles } from '../styles'

type SendQrScanEntryModalProps = {
  visible: boolean
  colors: AppColors
  onClose: () => void
}

export function SendQrScanEntryModal({ visible, colors, onClose }: SendQrScanEntryModalProps) {
  const insets = useSafeAreaInsets()

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.sendOverlay}>
        <Pressable style={styles.sendBackdrop} onPress={onClose} />
        <View
          style={[
            styles.sendSheet,
            {
              backgroundColor: colors.surfaceBackground,
              borderColor: colors.borderSubtle,
              paddingBottom: Math.max(insets.bottom, 12) + 16,
            },
          ]}
        >
          <Text style={[styles.sendTitle, { color: colors.primaryText }]}>
            {getString('sendScanTitle')}
          </Text>
          <Text style={[styles.helperText, { color: colors.secondaryText }]}>
            {getString('sendScanPlaceholderDescription')}
          </Text>
          <Pressable
            style={[
              styles.sendPrimaryButton,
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
