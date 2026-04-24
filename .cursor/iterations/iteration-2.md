# Iteration 2: Biometric Gate on Splash

## Status
Completed.

## Goal
Require biometric authentication from the splash screen before entering the main app flow.

## Scope
- Add a startup biometric gate that decides setup vs unlock flow.
- Persist and read biometric auth state from secure storage.
- Show clear biometric status and retry actions on splash.
- Keep all user-facing strings and colors centralized.

## Files
- `src/screens/useSplashBiometricGate.ts`
- `src/services/authState.ts`
- `src/screens/SplashScreen.tsx`
- `src/screens/SplashScreen.styles.ts`
- `src/constants/strings.ts`
- `src/constants/colors.ts`
- `app/main.tsx`
- `package.json`

## Implementation
- Create `useSplashBiometricGate` to handle startup checks, biometric prompts, and guarded navigation.
- Store auth state with secure storage helpers in `authState`, including migration from legacy biometric flag.
- Update `SplashScreen` to use gate state for instruction text, action button label, and processing behavior.
- Add splash button and instruction styles for a clean, low-clutter biometric flow.
- Add biometric copy in `strings` and semantic button tokens in `colors`.
- Ensure post-auth navigation routes to `main` only after successful biometric verification.

## Done Criteria
- App no longer enters main flow before biometric verification.
- First-run setup and returning-user unlock flows both work from splash.
- Biometric failures show actionable retry/error messaging.
- Auth state is persisted in secure storage and legacy state is migrated.
- Splash UI remains minimal, readable, and theme-consistent.
