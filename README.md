# Tether Wallet

- React Native + TypeScript wallet with Tether WDK.

## 1. Testing

Tip: Use Dark mode when testing, light mode is hard on the eyes.

### i) Testing account

(Test wallet with USDT and ETH on Sepolia)

- `already climb marine under essence slot arm belt client gown trumpet rug`

### ii) APK File

- Download from Expo - [expo-link](https://expo.dev/accounts/parvesh.dhull/projects/wallet/builds/13e11635-613a-43c1-869d-b6e710cc5639) or
- Download from Google Drive - [drive-link](https://drive.google.com/file/d/1tHIHYqpiepThGZuu4oOCQ6DoAtGrptm2/view?usp=sharing)

## 2. Review

Note: Take-home assessment notes are in [tether-take-home-assessment/](./tether-take-home-assessment/) folder

### Documentation and rules

- `[.cursor/rules/project-core.mdc](.cursor/rules/project-core.mdc)` — project conventions and core guidance.
- `[.cursor/iterations/](.cursor/iterations/)` — iteration notes (`iteration-1.md` … `iteration-12.md`).

## 3. Dev

```bash
# Tmux + nix shell helper
./dev/scripts/tx

# Start Metro
npx expo start

# Run Android
npx expo run:android

# Clean prebuild
npx expo prebuild --clean

# EAS (Android): login, configure, preview build (cloud or local)
npx eas login
npx eas build:configure
npx eas build -p android --profile preview
eas build --platform android --profile preview --local

# Emulator: simulate fingerprint tap
adb -e emu finger touch 1
```
