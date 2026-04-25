# Iteration 8: Send Flow UI Only

## Status
Completed.

## Goal
Implement a secure, UI-only Send flow from Wallet Home with recipient address entry, QR scan entry point, and ETH/USDT asset selection.

## Scope
- Keep this iteration focused on Send UI only.
- Replace Send stub behavior with a working modal flow.
- Accept recipient input via text field and provide a QR scan entry point.
- Limit send asset selection to ETH and USDT.
- Defer fee estimation and submit execution to a later iteration.
- Keep hidden modal sheets lazy-mounted to minimize Wallet Home render cost.

## Files
- `src/screens/WalletHomeScreen/index.tsx`
- `src/screens/WalletHomeScreen/styles.ts`
- `src/screens/WalletHomeScreen/components/SendFlowModal.tsx`
- `src/screens/WalletHomeScreen/components/SendQrScanEntryModal.tsx`
- `src/constants/strings.ts`

## Implementation
- Updated `WalletHomeScreen` to:
  - wire Send action to open a Send bottom sheet,
  - hold send draft state locally (`asset`, `recipientAddress`, `amount`),
  - reset draft state on close,
  - open and close a scan-entry placeholder sheet from Send UI.
- Added lazy mounting for all modal sheets (Receive, Send, Send Scan) so closed sheets are not rendered.
- Added `SendFlowModal` component with:
  - ETH/USDT selector,
  - recipient address input,
  - scan QR entry button,
  - amount input,
  - disabled Continue CTA for UI-only scope.
- Added `SendQrScanEntryModal` as a secure placeholder:
  - no camera permission handling,
  - no QR parsing logic,
  - clear user message that scanning is deferred.
- Added centralized strings for Send labels, placeholders, and deferred capability messaging.
- Added styles for Send modal layout, form controls, and placeholder scan sheet actions.

## Security Notes
- No signing, transaction submission, or fee estimation logic was introduced.
- No camera access or QR payload parsing was introduced in this iteration.
- No recipient or amount draft values are logged.
- Send drafts remain in ephemeral local component state and are cleared on modal close.

## Done Criteria Check
- Pressing `Send` opens a send bottom sheet UI: yes.
- Send flow supports recipient text input: yes.
- Send flow provides scan QR entry point UI: yes.
- Asset selection is constrained to ETH/USDT: yes.
- Fee estimation and submit are clearly deferred: yes.
- Hidden sheets are lazy-mounted while closed: yes.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
