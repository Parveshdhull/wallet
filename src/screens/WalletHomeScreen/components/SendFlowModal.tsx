import { Modal, Pressable, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { AppColors } from '../../../constants/colors'
import { getString } from '../../../constants/strings'
import { walletHomeStyles as styles } from '../styles'

export type SendAsset = 'ETH' | 'USDT'

type SendFlowModalProps = {
  visible: boolean
  colors: AppColors
  selectedAsset: SendAsset
  recipientAddress: string
  amount: string
  onSelectAsset: (asset: SendAsset) => void
  onRecipientAddressChange: (value: string) => void
  onAmountChange: (value: string) => void
  onOpenScan: () => void
  onClose: () => void
}

const SEND_ASSETS: SendAsset[] = ['ETH', 'USDT']

export function SendFlowModal({
  visible,
  colors,
  selectedAsset,
  recipientAddress,
  amount,
  onSelectAsset,
  onRecipientAddressChange,
  onAmountChange,
  onOpenScan,
  onClose,
}: SendFlowModalProps) {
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
            {getString('sendFundsTitle')}
          </Text>

          <View style={styles.sendFieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendAssetLabel')}
            </Text>
            <View style={styles.sendAssetSelector}>
              {SEND_ASSETS.map((asset) => {
                const isSelected = asset === selectedAsset
                return (
                  <Pressable
                    key={asset}
                    style={[
                      styles.sendAssetButton,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryButtonBackground
                          : colors.inputBackground,
                        borderColor: isSelected ? colors.primaryButtonBackground : colors.borderSubtle,
                      },
                    ]}
                    onPress={() => onSelectAsset(asset)}
                  >
                    <Text
                      style={[
                        styles.sendAssetButtonText,
                        { color: isSelected ? colors.primaryButtonText : colors.primaryText },
                      ]}
                    >
                      {asset}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={styles.sendFieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendRecipientAddressLabel')}
            </Text>
            <TextInput
              value={recipientAddress}
              onChangeText={onRecipientAddressChange}
              placeholder={getString('sendRecipientAddressPlaceholder')}
              placeholderTextColor={colors.secondaryText}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={[
                styles.sendInput,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                  color: colors.primaryText,
                },
              ]}
            />
            <Pressable
              style={[
                styles.sendSecondaryButton,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                },
              ]}
              onPress={onOpenScan}
            >
              <Text style={[styles.sendSecondaryButtonText, { color: colors.primaryText }]}>
                {getString('sendScanQrAction')}
              </Text>
            </Pressable>
          </View>

          <View style={styles.sendFieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendAmountLabel')}
            </Text>
            <TextInput
              value={amount}
              onChangeText={onAmountChange}
              placeholder={getString('sendAmountPlaceholder')}
              placeholderTextColor={colors.secondaryText}
              keyboardType="decimal-pad"
              style={[
                styles.sendInput,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                  color: colors.primaryText,
                },
              ]}
            />
          </View>

          <Text style={[styles.sendInfoText, { color: colors.secondaryText }]}>
            {getString('sendDeferredNote')}
          </Text>

          <Pressable
            disabled
            style={[
              styles.sendPrimaryButton,
              {
                backgroundColor: colors.primaryButtonBackground,
                borderColor: colors.primaryButtonBackground,
                opacity: 0.65,
              },
            ]}
          >
            <Text style={[styles.actionButtonText, { color: colors.primaryButtonText }]}>
              {getString('continueAction')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}
