import { WdkAppProvider } from '@tetherto/wdk-react-native-core'
import { Stack } from 'expo-router'

const bundle = require('../.wdk-bundle/wdk-worklet.bundle.js') as string
import { wdkConfigs } from '../src/config/wdk'

export default function RootLayout() {
  return (
    <WdkAppProvider bundle={{ bundle }} wdkConfigs={wdkConfigs}>
      <Stack />
    </WdkAppProvider>
  )
}
