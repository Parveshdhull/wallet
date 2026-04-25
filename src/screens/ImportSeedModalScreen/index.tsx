import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { importSeedModalStyles as styles } from './styles'

export function ImportSeedModalScreen() {
  const router = useRouter()
  const { colors } = useAppColors()
  const [seedPhrase, setSeedPhrase] = useState('')
  const [walletName, setWalletName] = useState('')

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
          />
        </View>
      </ScrollView>

      <Pressable
        style={[styles.submitButton, { backgroundColor: colors.primaryButtonBackground }]}
        onPress={() => Alert.alert(getString('importSeedTitle'), getString('notImplementedNotice'))}
      >
        <Text style={[styles.submitButtonText, { color: colors.primaryButtonText }]}>{getString('submitImportWallet')}</Text>
      </Pressable>
    </SafeAreaView>
  )
}
