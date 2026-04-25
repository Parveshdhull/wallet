import { useRouter } from 'expo-router'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { sendScreenStyles as styles } from './styles'
import { useSendFlow } from './useSendFlow'

export function SendScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const {
    sendAssets,
    sendAsset,
    recipientAddress,
    amount,
    hasWalletContext,
    feeMessage,
    feeMessageTone,
    submitInfoMessage,
    submitInfoTone,
    canContinue,
    isSubmitting,
    applySendAsset,
    applyRecipientAddress,
    applyAmount,
    handleContinue,
  } = useSendFlow({
    onSuccessClose: () => router.back(),
  })

  const feeMessageColor =
    feeMessageTone === 'error'
      ? colors.destructiveText
      : feeMessageTone === 'success'
        ? colors.primaryText
        : colors.secondaryText

  const submitInfoColor =
    submitInfoTone === 'error'
      ? colors.destructiveText
      : submitInfoTone === 'success'
        ? colors.primaryText
        : colors.secondaryText

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primaryText }]}>{getString('sendFundsTitle')}</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={[styles.closeText, { color: colors.secondaryText }]}>
              {getString('closeAction')}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.fieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendAssetLabel')}
            </Text>
            <View style={styles.assetSelector}>
              {sendAssets.map((asset) => {
                const isSelected = asset === sendAsset
                return (
                  <Pressable
                    key={asset}
                    style={[
                      styles.assetButton,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryButtonBackground
                          : colors.inputBackground,
                        borderColor: isSelected ? colors.primaryButtonBackground : colors.borderSubtle,
                      },
                    ]}
                    onPress={() => applySendAsset(asset)}
                  >
                    <Text
                      style={[
                        styles.assetButtonText,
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

          <View style={styles.fieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendRecipientAddressLabel')}
            </Text>
            <TextInput
              value={recipientAddress}
              onChangeText={applyRecipientAddress}
              placeholder={getString('sendRecipientAddressPlaceholder')}
              placeholderTextColor={colors.secondaryText}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                  color: colors.primaryText,
                },
              ]}
            />
            <Pressable
              onPress={() => router.push('/send-scan')}
              style={[
                styles.secondaryButton,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.primaryText }]}>
                {getString('sendScanQrAction')}
              </Text>
            </Pressable>
            <Text style={[styles.infoText, { color: colors.secondaryText }]}>
              {getString('sendScanPlaceholderDescription')}
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendAmountLabel')}
            </Text>
            <TextInput
              value={amount}
              onChangeText={applyAmount}
              placeholder={getString('sendAmountPlaceholder')}
              placeholderTextColor={colors.secondaryText}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.borderSubtle,
                  color: colors.primaryText,
                },
              ]}
            />
          </View>

          <View
            style={[
              styles.feeCard,
              { backgroundColor: colors.inputBackground, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
              {getString('sendFeeEstimateLabel')}
            </Text>
            <Text style={[styles.feeValue, { color: feeMessageColor }]}>{feeMessage}</Text>
          </View>

          {!hasWalletContext ? (
            <Text style={[styles.infoText, { color: colors.destructiveText }]}>
              {getString('walletUnavailableMessage')}
            </Text>
          ) : null}

          <Text style={[styles.infoText, { color: submitInfoColor }]}>{submitInfoMessage}</Text>
          <Text style={[styles.infoText, { color: colors.secondaryText }]}>
            {getString('sendDeferredNote')}
          </Text>

          <Pressable
            disabled={!canContinue}
            onPress={handleContinue}
            style={[
              styles.primaryButton,
              {
                backgroundColor: colors.primaryButtonBackground,
                borderColor: colors.primaryButtonBackground,
                opacity: canContinue ? 1 : 0.65,
              },
            ]}
          >
            <Text style={[styles.actionButtonText, { color: colors.primaryButtonText }]}>
              {isSubmitting
                ? getString('sendSubmittingAction')
                : getString('continueAction')}
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}
