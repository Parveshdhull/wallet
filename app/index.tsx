import { Text, Button, View } from "react-native";
import { useWdkApp, useWalletManager, useAccount } from '@tetherto/wdk-react-native-core'
import { ThemeProvider, TransactionList } from '@tetherto/wdk-uikit-react-native'

function WalletScreen() {
  const { state } = useWdkApp()
  const { createWallet, unlock } = useWalletManager()
  const { address } = useAccount({ network: 'ethereum', accountIndex: 0 })

  switch (state.status) {
    case 'INITIALIZING':
      return <Text>Loading...</Text>
    case 'NO_WALLET':
      return <Button title="Create Wallet" onPress={() => createWallet('my-wallet')} />
    case 'LOCKED':
      return <Button title="Unlock" onPress={() => unlock()} />
    case 'READY':
      return <Text>Address: {address}</Text>
    case 'ERROR':
      return <Text>Error: {state.error.message}</Text>
  }
}

export default function Index() {
  return (
    <ThemeProvider defaultMode="light">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <WalletScreen />
        <TransactionList transactions={[]} />
      </View>
    </ThemeProvider>
  );
}
