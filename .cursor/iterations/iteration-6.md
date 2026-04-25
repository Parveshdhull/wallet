# Iteration 6: Receive Flow (QR + Full Address)

## Status
Completed.

## Goal
Implement a secure Receive flow from Wallet Home so tapping `Receive` opens a modal-style bottom sheet with the active wallet address as a QR code and full plaintext address.

## Scope
- Keep Iteration 6 focused on Receive flow only.
- Replace Receive stub behavior with a working modal.
- Show QR using `@tetherto/wdk-uikit-react-native`.
- Show full address with safe loading/unavailable fallback.
- Fix bottom action overlap with Android navigation area.

## Files
- `src/screens/WalletHomeScreen/index.tsx`
- `src/screens/WalletHomeScreen/useWalletHomeData.ts`
- `src/screens/WalletHomeScreen/components/ReceiveAddressModal.tsx`
- `src/screens/WalletHomeScreen/styles.ts`
- `src/constants/strings.ts`

## Implementation
- Updated `WalletHomeScreen` to manage Receive modal visibility state and open the modal from `onReceive`.
- Extended `useWalletHomeData` to return `fullAddress` while preserving truncated address display for Wallet Home summary UI.
- Added `ReceiveAddressModal` component:
  - bottom-sheet style modal container,
  - QR rendering via UIKit `QRCode`,
  - full address display with monospace styling,
  - close via backdrop tap, Android back action, and explicit close button,
  - fallback message when address is unavailable.
- Added iteration-specific strings:
  - `receiveAddressTitle`
  - `receiveAddressUnavailableMessage`
- Added styles for receive overlay, sheet, QR container, address card, and close button.
- Applied safe-area aware bottom padding in modal so the close button is not overlapped by Android bottom navigation.

## Security Notes
- No secret manager material, mnemonic, or private key storage was added.
- No new logging of sensitive wallet data was introduced.
- Receive UI only displays the active account address sourced from existing WDK hooks.
- Error/fallback states remain user-safe and do not expose internal details.

## Done Criteria Check
- Pressing `Receive` opens a modal/bottom-sheet style panel: yes.
- QR code shown for active wallet address: yes (UIKit `QRCode`).
- Full address shown in receive UI: yes.
- Fallback state handled safely when address is unavailable: yes.
- Bottom close action remains usable above device nav bar: yes.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
- Manual runtime validation:
  - Opened Wallet Home and triggered Receive flow.
  - Confirmed receive modal behavior and close actions.
  - Fixed and revalidated close button overlap with bottom navigation via safe-area bottom inset handling.
