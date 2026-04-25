# Iteration 10: Send QR Scan Integration

## Status
Completed.

## Goal
Add a secure, real QR scan flow for Send so users can scan recipient codes and autofill only supported Ethereum recipient address formats.

## Scope
- Add dedicated `send-scan` route for camera lifecycle isolation.
- Request and handle camera permission states (prompt, granted, denied).
- Parse and validate QR payloads with an explicit allow-list.
- Autofill recipient field on Send screen without auto-submitting.
- Keep existing fee estimate and submit lifecycle behavior unchanged.

## Files
- `app/send-scan.tsx`
- `app/_layout.tsx`
- `app.json`
- `package.json`
- `package-lock.json`
- `src/screens/SendScanScreen/index.tsx`
- `src/screens/SendScanScreen/styles.ts`
- `src/screens/SendScanScreen/parseRecipientQr.ts`
- `src/screens/SendScreen/index.tsx`
- `src/services/sendScanBridge.ts`
- `src/constants/strings.ts`

## Implementation
- Added `expo-camera` and configured explicit camera permission copy in app config.
- Registered a new modal route `send-scan` and added route entry file.
- Implemented `SendScanScreen` with:
  - permission UX for undetermined/denied states,
  - `CameraView` QR scanning when permission is granted,
  - invalid payload lock-and-reset behavior to avoid scan spam.
- Implemented strict parser in `parseRecipientQr.ts`:
  - accepts raw Ethereum addresses (`0x` + 40 hex chars),
  - accepts `ethereum:<address>` and `ethereum://<address>` forms,
  - allows optional `@<chainId>` in URI target,
  - rejects malformed/unsupported payloads.
- Added in-memory send scan bridge to pass sanitized address back without exposing payloads in route params.
- Updated `SendScreen` to:
  - open scanner from the existing Scan QR button,
  - consume scanned recipient on focus and update only recipient draft state.
- Replaced placeholder scan copy with active scanner guidance and permission/error messaging.

## Security Notes
- Scanner accepts only allow-listed payload formats and rejects unknown content.
- No raw QR payload is logged or surfaced to UI.
- Successful scan only fills recipient address; it does not trigger fee submit or send execution.
- Permission denied flow keeps manual entry as the fallback path.

## Done Criteria Check
- Dedicated scanner route with camera lifecycle separation: yes.
- Valid supported QR payload autofills recipient in Send: yes.
- Unsupported payload is safely rejected with non-sensitive messaging: yes.
- Send draft remains in-memory and is not auto-submitted by scan: yes.

## Verification
- `npm run lint` (pass)
- `npx tsc --noEmit` (pass)
- Manual runtime checks (permission grant/deny and live camera scan) require device/simulator interaction and should be executed in app runtime.
