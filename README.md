# Tether Wallet

React Native + TypeScript wallet with Tether WDK.

## Dev

Tmux + nix shell helper:

```bash
./dev/scripts/tx
```

Start Metro:

```bash
npx expo start
```

Run Android:

```bash
npx expo run:android
```

Clean prebuild:

```bash
npx expo prebuild --clean
```

## EAS (Android)

```bash
npx eas login
npx eas build:configure
npx eas build -p android --profile preview
eas build --platform android --profile preview --local
```

## Emulator Fingerprint

```bash
adb -e emu finger touch 1
```