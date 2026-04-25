import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useWalletManager } from '@tetherto/wdk-react-native-core'
import { SeedPhrase } from '@tetherto/wdk-uikit-react-native'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import {
  isSeedPhraseValid,
  isWalletNameValid,
  normalizeSeedPhrase,
  normalizeWalletName,
} from '../../services/wallet'
import { importSeedModalStyles as styles } from './styles'

export function ImportSeedModalScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const { restoreWallet } = useWalletManager()
  const [seedPhrase, setSeedPhrase] = useState('')
  const [walletName, setWalletName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const seedWords = normalizeSeedPhrase(seedPhrase).split(' ').filter(Boolean)

  const handleImportWallet = async () => {
    const normalizedWalletName = normalizeWalletName(walletName)
    const normalizedSeedPhrase = normalizeSeedPhrase(seedPhrase)

    if (!isWalletNameValid(walletName)) {
      setValidationError(getString('walletNameRequiredMessage'))
      return
    }

    if (!isSeedPhraseValid(seedPhrase)) {
      setValidationError(getString('seedPhraseInvalidMessage'))
      return
    }

    setValidationError(null)
    setIsSubmitting(true)

    try {
      await restoreWallet(normalizedSeedPhrase, normalizedWalletName)
      setSeedPhrase('')
      setWalletName('')
      router.back()
    } catch {
      Alert.alert(getString('importSeedFailedTitle'), getString('importSeedFailedMessage'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBackground }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.primaryText }]}>{getString('importSeedTitle')}</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.closeText, { color: colors.secondaryText }]}>{getString('closeModal')}</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: colors.primaryText }]}>{getString('walletNameLabel')}</Text>
          <TextInput
            value={walletName}
            onChangeText={setWalletName}
            style={[styles.input, { color: colors.primaryText, borderColor: colors.inputBorder, backgroundColor: colors.inputBackground }]}
            placeholder={getString('walletNamePlaceholder')}
            placeholderTextColor={colors.secondaryText}
            autoCapitalize="words"
            autoCorrect={false}
            editable={!isSubmitting}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: colors.primaryText }]}>{getString('seedPhraseLabel')}</Text>
          <TextInput
            value={seedPhrase}
            onChangeText={setSeedPhrase}
            style={[
              styles.multilineInput,
              { color: colors.primaryText, borderColor: colors.inputBorder, backgroundColor: colors.inputBackground },
            ]}
            placeholder={getString('seedPhrasePlaceholder')}
            placeholderTextColor={colors.secondaryText}
            autoCapitalize="none"
            autoCorrect={false}
            multiline
            editable={!isSubmitting}
          />
        </View>

        {seedWords.length > 0 ? (
          <View style={styles.seedPhrasePreview}>
            <Text style={[styles.label, { color: colors.primaryText }]}>{getString('seedPhrasePreviewLabel')}</Text>
            <SeedPhrase words={seedWords} />
          </View>
        ) : null}

      </ScrollView>

      <View style={styles.footer}>
        {validationError ? (
          <Text style={[styles.errorText, { color: colors.destructiveText }]}>{validationError}</Text>
        ) : null}

        <Pressable
          style={[
            styles.submitButton,
            { backgroundColor: colors.primaryButtonBackground },
            isSubmitting ? styles.submitButtonDisabled : null,
          ]}
          onPress={() => {
            void handleImportWallet()
          }}
          disabled={isSubmitting}
        >
          <Text style={[styles.submitButtonText, { color: colors.primaryButtonText }]}>
            {isSubmitting ? getString('importingWalletInProgress') : getString('submitImportWallet')}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}
