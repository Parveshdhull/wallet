# Iteration 11: Send Validation Guards

## Status
Completed.

## Goal
Implement clear, demo-friendly Send draft validation before fee estimation or submit continuation for ETH and USDT.

## Scope Delivered
- Added strict recipient validation (Ethereum address hex format).
- Added strict amount validation (decimal format, positive value, and asset precision).
- Kept validation logic simple and readable for demo use.
- Kept real fee estimation and real submit work deferred (Iteration 10A remains pending).

## Files
- `src/services/wallet.ts`
- `src/screens/WalletHomeScreen/useWalletHomeData.ts`
- `src/screens/SendScreen/index.tsx`
- `src/constants/strings.ts`

## Implementation Notes
- `SendScreen` now:
  - applies direct validation checks inline (recipient regex, decimal format, >0, precision),
  - maps validation failures to explicit user-facing error states,
  - keeps estimate/continue disabled until draft is valid.
- Kept the asset and balance setup in Wallet Home straightforward (no extra shared-asset abstraction file).
- Added explicit guard messages in `strings.ts` for recipient, amount format, zero amount, and precision.

## Security Notes
- Validation still blocks invalid recipient and invalid amount drafts.
- Estimate/continue remain disabled unless checks pass.
- No sensitive send payloads or secrets are logged.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
- Manual runtime checklist for ETH/USDT guard states should be exercised on device/simulator:
  - invalid recipient blocked,
  - invalid decimal/scientific notation blocked,
  - precision overflow blocked per asset,
  - non-positive amounts blocked,
  - valid draft enables estimate/continue.

## Deferred
- Real WDK fee estimation and transaction submission from Iteration 10A.
