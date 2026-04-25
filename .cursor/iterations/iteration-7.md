# Iteration 7: Wallet Home Multi-Balance (ETH + USDT)

## Status
Completed.

## Goal
Upgrade Wallet Home balance display from ETH-only to ETH + USDT with a polished side-by-side layout while keeping activity behavior unchanged.

## Scope
- Replace single-asset balance fetching with a two-asset fetch path.
- Show ETH and USDT balances on Wallet Home.
- Keep Sepolia-only assumptions and current wallet/account flow.
- Preserve existing loading/error safety for balance and activity sections.
- Keep transaction history integration unchanged.

## Files
- `src/screens/WalletHomeScreen/useWalletHomeData.ts`
- `src/screens/WalletHomeScreen/components/WalletBody.tsx`
- `src/screens/WalletHomeScreen/index.tsx`
- `src/screens/WalletHomeScreen/styles.ts`
- `src/constants/strings.ts`

## Implementation
- Switched from `useBalance` to `useBalancesForWallet` in `useWalletHomeData`.
- Added ETH and USDT `BaseAsset` definitions for home balances:
  - ETH native asset (`isNative: true`, 18 decimals)
  - USDT ERC-20 asset (`isNative: false`, 6 decimals), using Sepolia USDT address from `wdkConfigs.networks.ethereum.config.paymasterToken.address`.
- Added `WalletAssetBalance` view model and returned `balances` array for UI rendering.
- Replaced ETH-only props and rendering in Wallet Home with multi-balance props.
- Updated balance section UI to show two tiles in one row (ETH left, USDT right) with improved typography and spacing.
- Normalized strings to generic section labels (`Balances`, `Transaction history`) for cleaner UX.

## Security Notes
- No seed phrase/private key handling changes.
- No signing, transfer, or transaction mutation behavior changed.
- No new sensitive logging added.
- Address and balances continue to come from existing WDK hook flows.

## Done Criteria Check
- Wallet Home shows ETH and USDT balances: yes.
- ETH and USDT rendered in one row with polished styling: yes.
- Loading/error states remain safe and user-friendly: yes.
- Activity fetch/render flow remains unchanged: yes.

## Verification
- `npm run lint` (pass)
- `ReadLints` on edited files (pass)
- Manual visual polish pass on Wallet Home balance card (applied and refined).
