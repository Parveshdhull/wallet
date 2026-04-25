# Iteration 3: Wallets Main + Modal Forms

## Status
Completed.

## Goal
Replace the post-auth placeholder main route with a Wallets-focused UI entry point and scaffold create/import wallet forms as modal screens.

## Scope
- Rename the main screen title to `Wallets`.
- Show two actions on main: `Create new wallet` and `Import seed phrase`.
- Show a static list of stored wallet names (UI-only, no persistence).
- Implement create/import flows as modal routes:
  - Create: wallet name input
  - Import: seed phrase input + wallet name input
- Do not implement actual wallet creation/import logic in this iteration.
- Add UIKit baseline guidance to project rules.

## Files
- `app/main.tsx`
- `app/_layout.tsx`
- `app/create-wallet.tsx`
- `app/import-seed.tsx`
- `src/screens/WalletsScreen.tsx`
- `src/screens/WalletsScreen.styles.ts`
- `src/screens/CreateWalletModalScreen.tsx`
- `src/screens/CreateWalletModalScreen.styles.ts`
- `src/screens/ImportSeedModalScreen.tsx`
- `src/screens/ImportSeedModalScreen.styles.ts`
- `src/constants/strings.ts`
- `src/constants/colors.ts`
- `.cursor/rules/project-core.mdc`

## Implementation
- Replaced `main` placeholder route with `WalletsScreen`.
- Added two modal routes (`/create-wallet`, `/import-seed`) and registered modal presentation in root stack layout.
- Added Wallets UI with two action buttons and a static wallet name list.
- Implemented create wallet modal with wallet-name-only form field and iteration-safe no-op submit behavior.
- Implemented import seed modal with seed phrase input, wallet name input, and UIKit `SeedPhrase` preview integration.
- Added centralized strings and semantic color tokens required by the new screens.
- Added `UIKit Baseline` section to project-core rule to standardize UIKit-first UI decisions.

## Done Criteria Check
- Biometric gate still routes authenticated users to `/main`.
- `/main` now renders `Wallets` title, both actions, and stored wallet list UI.
- `Create new wallet` opens modal with wallet name input.
- `Import seed phrase` opens modal with seed phrase and wallet name inputs.
- No real creation/import logic is executed yet.
- New/updated user-facing copy and color usage are centralized.
