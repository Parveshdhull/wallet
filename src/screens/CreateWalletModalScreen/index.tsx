import { useRouter } from 'expo-router'
import { Alert, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getString } from '../../constants/strings'
import { useAppColors } from '../../hooks/useAppColors'
import { createWalletModalStyles as styles } from './styles'

export function CreateWalletModalScreen() {
  const router = useRouter()
  const { colors } = useAppColors()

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
          style={[styles.input, { color: colors.primaryText, borderColor: colors.inputBorder, backgroundColor: colors.inputBackground }]}
          placeholder={getString('walletNamePlaceholder')}
          placeholderTextColor={colors.secondaryText}
          autoCapitalize="words"
          autoCorrect={false}
        />
      </View>

      <Pressable
        style={[styles.submitButton, { backgroundColor: colors.primaryButtonBackground }]}
        onPress={() => Alert.alert(getString('createWalletTitle'), getString('notImplementedNotice'))}
      >
        <Text style={[styles.submitButtonText, { color: colors.primaryButtonText }]}>{getString('submitCreateWallet')}</Text>
      </Pressable>
    </SafeAreaView>
  )
}
