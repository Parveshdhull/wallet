# Iteration 12: Real Send Fee + Submit

## Status
Completed.

## Goal
Replace simulated fee estimation and submit behavior in Send with real WDK-backed ETH/USDT transaction execution.

## Scope Delivered
- Replaced timer-based fee simulation with real `estimateFee` calls for ETH and USDT.
- Replaced timer-based submit simulation with real `send` transaction submission for ETH and USDT.
- Kept existing Send UI structure and validation-first flow.
- Updated Send copy to remove simulation/deferred wording.

## Files
- `src/screens/SendScreen/index.tsx`
- `src/services/wallet.ts`
- `src/constants/strings.ts`

## Implementation Notes
- `SendScreen` now uses `useAccount` (`network: ethereum`, `accountIndex: 0`) and requires active wallet context plus unlocked state before estimate/submit.
- ETH and USDT asset requests are mapped to `BaseAsset` definitions aligned with existing WDK config (`wdkConfigs`).
- Fee estimation calls `account.estimateFee` and displays fee in ETH units (`formatWeiToEth`).
- Submit calls `account.send` with asset-specific payloads and tracks request IDs to avoid stale async state updates.
- Added `convertDecimalAmountToBaseUnits` in `wallet.ts` for focused decimal-to-base-unit conversion and validation-safe request amounts.

## Security Notes
- No sensitive transaction payloads, recipient details, fee payload internals, or secrets are logged.
- Send operations are gated by wallet context checks and existing recipient/amount validation.
- Fail-safe behavior returns generic, non-sensitive error messages for fee and submit failures.
- Request ID guards prevent stale async responses from updating state after draft changes.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
- Manual runtime checklist for ETH/USDT estimate+submit should be executed in app runtime:
  - valid recipient + amount returns fee estimate,
  - successful transaction sets success state,
  - failed transaction sets safe error state,
  - scan/manual recipient entry and validation guards remain intact.
