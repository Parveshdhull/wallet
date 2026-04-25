# Iteration 5: Wallet Home + Activity

## Status
Completed.

## Goal
Open a dedicated Wallet Home screen from the stored wallets list and show wallet identity, Sepolia ETH balance, transaction history, and Send/Receive actions with secure defaults.

## Scope
- Open Wallet Home by tapping a wallet row in `Wallets`.
- Show wallet name, close action, active address, ETH balance, Sepolia support note, and transaction history.
- Show bottom `Send` and `Receive` actions.
- Use UIKit components where suitable (`Balance`, `TransactionList`).
- Keep sensitive flows fail-safe and avoid plaintext secret persistence.

## Files
- `app/_layout.tsx`
- `app/wallet-home.tsx`
- `src/screens/WalletsScreen/index.tsx`
- `src/screens/WalletHomeScreen/index.tsx`
- `src/screens/WalletHomeScreen/styles.ts`
- `src/services/indexer.ts`
- `src/services/wallet.ts`
- `src/constants/strings.ts`
- `src/constants/colors.ts`

## Implementation
- Added `wallet-home` modal route and registered it in the root stack.
- Updated wallet-row press behavior to:
  - keep active-wallet switching behavior,
  - open Wallet Home with selected wallet id.
- Implemented `WalletHomeScreen`:
  - header with wallet name and close button,
  - active address display from `useAccount({ accountIndex: 0, network: 'ethereum' })`,
  - ETH balance display from `useBalance` + UIKit `Balance`,
  - Sepolia-only support note,
  - transaction history section using UIKit `TransactionList`,
  - bottom `Send` and `Receive` actions.
- Added focused wallet helpers in `src/services/wallet.ts`:
  - `formatWeiToEth`
  - `toEthNumber`
  - `truncateAddress`
- Added `src/services/indexer.ts` to load activity from Indexer API:
  - endpoint: `GET /api/v1/ethereum/usdt/{address}/token-transfers`
  - header: `x-api-key` from `EXPO_PUBLIC_WDK_INDEXER_API_KEY`
  - guarded parsing and safe error mapping for UI.
- Centralized new user-facing strings and added `infoBackground` semantic color token.

## Security Notes
- No mnemonic/private key/plaintext secret storage was added.
- Wallet and account operations continue through WDK hooks (`useWalletManager`, `useAccount`, `useBalance`).
- Indexer API failures are handled with user-safe messages; raw backend/internal errors are not exposed.
- Activity loading requires `EXPO_PUBLIC_WDK_INDEXER_API_KEY`; missing key is surfaced as a clear non-sensitive UI state.

## Done Criteria Check
- Wallet row opens Wallet Home: yes.
- Wallet Home shows wallet name, close, ETH balance, tx history, send/receive actions: yes.
- Sepolia support note shown: yes.
- UIKit usage included where applicable: yes (`Balance`, `TransactionList`).
- Lint + type checks pass: yes.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
