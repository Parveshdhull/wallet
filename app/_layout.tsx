import { WdkAppProvider } from '@tetherto/wdk-react-native-core'
import { Stack } from 'expo-router'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { wdkConfigs } from '../src/config/wdk'

const bundle = require('../.wdk-bundle/wdk-worklet.bundle.js') as string

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <WdkAppProvider bundle={{ bundle }} wdkConfigs={wdkConfigs}>
        <Stack screenOptions={{ headerShown: false }} />
      </WdkAppProvider>
    </SafeAreaProvider>
  )
}
