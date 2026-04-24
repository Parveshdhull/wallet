# Iteration 1: Splash Screen

## Status
Completed.

## Goal
Ship a polished splash-only startup screen for the wallet app.

## Scope
- Remove placeholder startup UI from `app/index.tsx` (wallet state switch, create/unlock actions, address text, empty transaction list).
- Show only a clean splash screen with the wallet name.
- Support both light and dark themes.
- Centralize app strings and colors in dedicated constants files.

## Files
- `app/_layout.tsx`
- `app/index.tsx`
- `src/screens/SplashScreen.tsx`
- `src/screens/SplashScreen.styles.ts`
- `src/constants/colors.ts`
- `src/constants/strings.ts`
- `src/hooks/useAppColors.ts`

## Implementation
- Create `src/screens/SplashScreen.tsx` with a simple centered splash layout.
- Keep splash styles in `src/screens/SplashScreen.styles.ts`.
- Keep `app/index.tsx` minimal and render `SplashScreen`.
- Hide default route header and wrap app with `SafeAreaProvider` in `app/_layout.tsx`.
- Read theme mode through `src/hooks/useAppColors.ts` and apply colors from `src/constants/colors.ts`.
- Read app display name from `src/constants/strings.ts` (structured to support future translations).
- Use `react-native-safe-area-context` and a theme-aware status bar.

## Done Criteria
- Startup shows splash screen only.
- No placeholder wallet actions appear.
- Light and dark themes both render correctly.
- App strings and colors are not hardcoded in screen components.
- Default `index` stack header is hidden.
- Status bar is visible and theme-aware.
