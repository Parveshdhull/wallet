import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useWalletManager } from '@tetherto/wdk-react-native-core'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { isWalletNameValid, normalizeWalletName } from '../../services/wallet'
import { createWalletModalStyles as styles } from './styles'

export function CreateWalletModalScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const { createWallet } = useWalletManager()
  const [walletName, setWalletName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleCreateWallet = async () => {
    const normalizedWalletName = normalizeWalletName(walletName)

    if (!isWalletNameValid(walletName)) {
      setValidationError(getString('walletNameRequiredMessage'))
      return
    }

    setValidationError(null)
    setIsSubmitting(true)

    try {
      await createWallet(normalizedWalletName)
      setWalletName('')
      router.back()
    } catch {
      Alert.alert(getString('createWalletFailedTitle'), getString('createWalletFailedMessage'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.primaryText }]}>{getString('createWalletTitle')}</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.closeText, { color: colors.secondaryText }]}>{getString('closeModal')}</Text>
        </Pressable>
      </View>

      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.primaryText }]}>{getString('walletNameLabel')}</Text>
        <TextInput
          value={walletName}
          onChangeText={(text) => {
            setWalletName(text)
            if (validationError) {
              setValidationError(null)
            }
          }}
          style={[styles.input, { color: colors.primaryText, borderColor: colors.inputBorder, backgroundColor: colors.inputBackground }]}
          placeholder={getString('walletNamePlaceholder')}
          placeholderTextColor={colors.secondaryText}
          autoCapitalize="words"
          autoCorrect={false}
          editable={!isSubmitting}
        />
        {validationError ? (
          <Text style={[styles.errorText, { color: colors.destructiveText }]}>{validationError}</Text>
        ) : null}
      </View>

      <Pressable
        style={[
          styles.submitButton,
          { backgroundColor: colors.primaryButtonBackground },
          isSubmitting ? styles.submitButtonDisabled : null,
        ]}
        onPress={() => {
          void handleCreateWallet()
        }}
        disabled={isSubmitting}
      >
        <Text style={[styles.submitButtonText, { color: colors.primaryButtonText }]}>
          {isSubmitting ? getString('creatingWalletInProgress') : getString('submitCreateWallet')}
        </Text>
      </Pressable>
    </SafeAreaView>
  )
}
