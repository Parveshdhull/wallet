# Iteration 9: Send Fee + Submit UI Scaffold

## Status
Completed.

## Goal
Extend the Send flow with fee-estimation and submit lifecycle UI states while keeping transaction execution and camera scan integration out of scope.

## Scope
- Add local fee estimate UI states: idle, loading, ready, error.
- Add local submit UI states: idle, submitting, success, error.
- Preserve existing ETH/USDT asset selection and recipient/amount draft fields.
- Keep all new state ephemeral and local to Send screen state.
- Keep all send execution paths non-functional in this iteration.
- Move Send flow from Wallet Home modal to a dedicated screen with explicit close control.

## Files
- `app/_layout.tsx`
- `app/send.tsx`
- `src/screens/SendScreen/index.tsx`
- `src/screens/SendScreen/styles.ts`
- `src/screens/WalletHomeScreen/index.tsx`
- `src/constants/strings.ts`

## Implementation
- Added dedicated Send route and screen:
  - registered `send` route in app layout stack,
  - added `app/send.tsx` route entry,
  - implemented `SendScreen` with explicit header close action.
- Implemented send UI lifecycle state in `SendScreen`:
  - fee estimate state (`idle | loading | ready | error`) and derived display value,
  - submit state (`idle | submitting | success | error`),
  - `canContinue` gating based on wallet context, recipient format, amount validity, and fee readiness.
- Added simulated local fee estimation behavior with timer-based transitions:
  - valid draft triggers loading then ready fee text,
  - oversized amount transitions to error for fail-safe preview handling.
- Added simulated submit transition behavior:
  - continue action transitions to `submitting` then `success`,
  - deterministic error simulation for `0.13` amount to validate error UI handling.
- Ensured lifecycle reset behavior:
  - editing recipient/amount/asset resets submit state,
  - leaving the screen disposes timers and prevents stale updates.
- Updated Send screen UI to render:
  - fee estimate status card,
  - dynamic helper/status copy for submit lifecycle,
  - continue button with disabled/loading/ready state handling,
  - flat, scroll-safe layout without bottom-sheet overflow.
- Updated Wallet Home send action to navigate to `/send`.
- Removed obsolete modal-based send components from Wallet Home.

## Security Notes
- No WDK signing, sending, fee API, or network side effects were added.
- No transaction payload is built or submitted.
- No recipient or amount logging was introduced.
- All send-related state remains ephemeral in component memory.

## Done Criteria Check
- Fee area transitions through idle/loading/ready/error states: yes.
- Submit UI transitions through idle/submitting/success/error states: yes.
- Editing recipient/amount/asset resets send lifecycle state as expected: yes.
- Send flow has explicit close action and no sheet overflow path: yes.
- No transaction execution or camera integration introduced: yes.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
