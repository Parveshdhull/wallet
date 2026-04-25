import { WdkAppProvider } from '@tetherto/wdk-react-native-core'
import { ThemeProvider } from '@tetherto/wdk-uikit-react-native'
import { Stack } from 'expo-router'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { wdkConfigs } from '../src/config/wdk'

const bundle = require('../.wdk-bundle/wdk-worklet.bundle.js') as string

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <WdkAppProvider bundle={{ bundle }} wdkConfigs={wdkConfigs}>
        <ThemeProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="create-wallet" options={{ presentation: 'modal' }} />
            <Stack.Screen name="import-seed" options={{ presentation: 'modal' }} />
            <Stack.Screen name="wallet-home" options={{ presentation: 'modal' }} />
            <Stack.Screen name="send" options={{ presentation: 'modal' }} />
            <Stack.Screen name="send-scan" options={{ presentation: 'modal' }} />
          </Stack>
        </ThemeProvider>
      </WdkAppProvider>
    </SafeAreaProvider>
  )
}
