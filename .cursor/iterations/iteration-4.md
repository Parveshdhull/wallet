# Iteration 4: Wallet Creation and Import Logic

## Status
Completed.

## Goal
Implement secure, production-ready wallet creation and seed import flows and connect them to a live wallets list in the main Wallets screen.

## Scope
- Replace static wallets UI with real wallet state from WDK.
- Implement create wallet flow with validation and safe error handling.
- Implement import seed flow with normalization, mnemonic validation, and safe error handling.
- Keep mnemonic handling ephemeral and avoid any plaintext persistence.
- Apply UIKit selectively (`SeedPhrase`) for import UX clarity.
- Keep routes and overall UX structure unchanged.

## Files
- `app/_layout.tsx`
- `src/screens/WalletsScreen/index.tsx`
- `src/screens/WalletsScreen/styles.ts`
- `src/screens/CreateWalletModalScreen/index.tsx`
- `src/screens/CreateWalletModalScreen/styles.ts`
- `src/screens/ImportSeedModalScreen/index.tsx`
- `src/screens/ImportSeedModalScreen/styles.ts`
- `src/services/wallet.ts`
- `src/constants/strings.ts`
- `src/constants/colors.ts`

## Implementation
- Wired `WalletsScreen` to `useWalletManager` (`wallets`, `activeWalletId`, `status`, `setActiveWalletId`) to render real wallet data instead of static placeholders.
- Added loading, error, and empty states for wallet list rendering and active wallet indicator styling.
- Implemented create wallet submit logic in create modal:
  - controlled wallet name input
  - trimmed validation
  - async submit state
  - guarded failure alert messaging without leaking internals
- Implemented import wallet submit logic in import modal:
  - normalized seed phrase input
  - mnemonic validation
  - async submit state
  - guarded failure alert messaging without leaking internals
- Added focused wallet form helpers in `src/services/wallet.ts` (`normalizeWalletName`, `isWalletNameValid`, `normalizeSeedPhrase`, `isSeedPhraseValid`) to keep screen components UI-focused.
- Added `SeedPhrase` preview from `@tetherto/wdk-uikit-react-native` when users enter mnemonic words.
- Added centralized strings and semantic color token updates for validation, loading, and error states.
- Ran lint and diagnostics checks to ensure changes are clean.

## Security Notes
- Wallet lifecycle operations are handled through `useWalletManager` from `@tetherto/wdk-react-native-core`.
- Seed phrase input is normalized and validated in-memory only and is not stored in app-level storage.
- Error messaging is user-safe and avoids exposing internal exception details.
- `@tetherto/wdk-secret-manager` direct app-layer integration is intentionally deferred to a future iteration that includes explicit user passkey/backup UX to avoid unsafe partial crypto flows.

## Done Criteria Check
- Create wallet flow works from modal and returns to Wallets screen.
- Import seed phrase flow works from modal with mnemonic validation.
- Wallets list is sourced from WDK wallet state, not hardcoded data.
- Active wallet can be switched from Wallets screen.
- Input validation and async states are clear and user-friendly.
- Lint check passes.
