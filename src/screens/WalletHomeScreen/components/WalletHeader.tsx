import { Pressable, Text, View } from 'react-native'
import type { AppColors } from '../../../constants/colors'
import { getString } from '../../../constants/strings'
import { walletHomeStyles as styles } from '../styles'

type WalletHeaderProps = {
  walletName: string
  colors: AppColors
  onClose: () => void
}

export function WalletHeader({ walletName, colors, onClose }: WalletHeaderProps) {
  return (
    <View style={styles.header}>
      <Text style={[styles.walletName, { color: colors.primaryText }]}>{walletName}</Text>
      <Pressable onPress={onClose} hitSlop={10}>
        <Text style={[styles.closeText, { color: colors.secondaryText }]}>
          {getString('closeAction')}
        </Text>
      </Pressable>
    </View>
  )
}
