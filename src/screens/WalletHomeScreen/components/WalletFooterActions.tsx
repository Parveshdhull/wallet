import { Pressable, Text, View } from 'react-native'
import type { AppColors } from '../../../constants/colors'
import { getString } from '../../../constants/strings'
import { walletHomeStyles as styles } from '../styles'

type WalletFooterActionsProps = {
  colors: AppColors
  onSend: () => void
  onReceive: () => void
}

export function WalletFooterActions({ colors, onSend, onReceive }: WalletFooterActionsProps) {
  return (
    <View style={styles.footer}>
      <Pressable
        style={[
          styles.actionButton,
          {
            backgroundColor: colors.surfaceBackground,
            borderColor: colors.borderSubtle,
          },
        ]}
        onPress={onSend}
      >
        <Text style={[styles.actionButtonText, { color: colors.primaryText }]}>
          {getString('send')}
        </Text>
      </Pressable>
      <Pressable
        style={[
          styles.actionButton,
          {
            backgroundColor: colors.primaryButtonBackground,
            borderColor: colors.primaryButtonBackground,
          },
        ]}
        onPress={onReceive}
      >
        <Text style={[styles.actionButtonText, { color: colors.primaryButtonText }]}>
          {getString('receive')}
        </Text>
      </Pressable>
    </View>
  )
}
