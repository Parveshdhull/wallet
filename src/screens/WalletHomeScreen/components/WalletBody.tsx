import { ScrollView, Text, View } from 'react-native'
import { TransactionList } from '@tetherto/wdk-uikit-react-native'
import type { Transaction } from '@tetherto/wdk-uikit-react-native'
import type { AppColors } from '../../../constants/colors'
import { getString } from '../../../constants/strings'
import { walletHomeStyles as styles } from '../styles'

type WalletSummaryCardProps = {
  addressLabel: string
  hasBalance: boolean
  isBalanceLoading: boolean
  balanceError: unknown
  formattedEthBalance: string
  colors: AppColors
}

function WalletSummaryCard({
  addressLabel,
  hasBalance,
  isBalanceLoading,
  balanceError,
  formattedEthBalance,
  colors,
}: WalletSummaryCardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceBackground, borderColor: colors.borderSubtle },
      ]}
    >
      <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
        {getString('address')}
      </Text>
      <View
        style={[
          styles.addressContainer,
          { backgroundColor: colors.infoBackground, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.addressValue, { color: colors.primaryText }]} numberOfLines={1}>
          {addressLabel}
        </Text>
      </View>

      <Text style={[styles.cardLabel, { color: colors.secondaryText }]}>
        {getString('ethBalance')}
      </Text>
      {isBalanceLoading || (!hasBalance && !balanceError) ? (
        <Text style={[styles.helperText, { color: colors.secondaryText }]}>
          {getString('loadingBalance')}
        </Text>
      ) : balanceError ? (
        <Text style={[styles.helperText, { color: colors.destructiveText }]}>
          {getString('balanceUnavailableMessage')}
        </Text>
      ) : (
        <View style={styles.balanceRow}>
          <Text style={[styles.balanceValue, { color: colors.primaryText }]}>
            {formattedEthBalance}
          </Text>
          <Text style={[styles.balanceSymbol, { color: colors.secondaryText }]}>ETH</Text>
        </View>
      )}
    </View>
  )
}

type ActivityCardProps = {
  isActivityLoading: boolean
  activityError: string | null
  transactions: Transaction[]
  colors: AppColors
}

function ActivityCard({ isActivityLoading, activityError, transactions, colors }: ActivityCardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceBackground, borderColor: colors.borderSubtle },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>
        {getString('transactionHistory')}
      </Text>
      {isActivityLoading ? (
        <Text style={[styles.helperText, { color: colors.secondaryText }]}>
          {getString('loadingActivity')}
        </Text>
      ) : activityError ? (
        <Text style={[styles.helperText, { color: colors.destructiveText }]}>{activityError}</Text>
      ) : transactions.length === 0 ? (
        <Text style={[styles.helperText, { color: colors.secondaryText }]}>
          {getString('noTransactionsFoundMessage')}
        </Text>
      ) : (
        <TransactionList transactions={transactions} />
      )}
    </View>
  )
}

export function MissingWalletCard({ colors }: { colors: AppColors }) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceBackground, borderColor: colors.borderSubtle },
      ]}
    >
      <Text style={[styles.helperText, { color: colors.destructiveText }]}>
        {getString('walletUnavailableMessage')}
      </Text>
    </View>
  )
}

type WalletDetailsContentProps = {
  addressLabel: string
  hasBalance: boolean
  isBalanceLoading: boolean
  balanceError: unknown
  formattedEthBalance: string
  isActivityLoading: boolean
  activityError: string | null
  transactions: Transaction[]
  colors: AppColors
}

export function WalletDetailsContent({
  addressLabel,
  hasBalance,
  isBalanceLoading,
  balanceError,
  formattedEthBalance,
  isActivityLoading,
  activityError,
  transactions,
  colors,
}: WalletDetailsContentProps) {
  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <WalletSummaryCard
        addressLabel={addressLabel}
        hasBalance={hasBalance}
        isBalanceLoading={isBalanceLoading}
        balanceError={balanceError}
        formattedEthBalance={formattedEthBalance}
        colors={colors}
      />

      <Text
        style={[
          styles.supportNote,
          { color: colors.secondaryText, backgroundColor: colors.infoBackground },
        ]}
      >
        {getString('sepoliaSupportNote')}
      </Text>

      <ActivityCard
        isActivityLoading={isActivityLoading}
        activityError={activityError}
        transactions={transactions}
        colors={colors}
      />
    </ScrollView>
  )
}
