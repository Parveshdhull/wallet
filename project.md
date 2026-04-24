# Project Foundation

## Purpose
Build a secure, production-grade React Native wallet with TypeScript using Tether WDK.

## Non-Negotiables
- Security is the top priority in every decision.
- Keep implementations minimal, readable, and testable.
- Prefer the smallest correct change over broad abstractions.
- Do not add unnecessary files, functions, comments, or complexity.

## Technical Scope
- Platform: React Native
- Language: TypeScript
- Network scope: Ethereum only
- Account model: EOA (seed phrase import/create)

## Security Baseline
- Treat keys, secrets, and signing operations as highly sensitive.
- Store sensitive material only in secure platform storage.
- Enforce least privilege and explicit validation on wallet actions.
- Fail safe on uncertain states and surface clear user-facing errors.

## Code Style Baseline
- Use descriptive names; code should explain intent.
- Favor pure, composable logic and small focused modules.
- Keep folder structure clear under `src` (for example: `components`, `screens`, `constants`, `services`).
- Keep comments rare and only for non-obvious reasoning.
- Centralize user-facing text in `src/constants/strings.ts` and access values via typed helpers (for example: `getString('walletName')`) instead of hardcoded literals.
- Centralize theme tokens in `src/constants/colors.ts` using semantic names (for example: `screenBackground`, `primaryText`).
- Use shared theme helpers/hooks for color scheme mapping to avoid repeated `useColorScheme` logic in screens.
- Keep component styles in a co-located `*.styles.ts` file when styling is non-trivial.

## UI/UX Baseline
- Keep screens polished, uncluttered, and focused on primary user actions.
- Maintain consistent spacing, typography, and component behavior across flows.
- Keep critical paths low-friction (unlock, send, receive, switch wallet).
- Provide clear loading, empty, success, and error states with actionable messaging.
- Enforce accessibility basics: readable text sizes, sufficient contrast, and comfortable touch targets.

## Working Method
- Use iterative development and focus on one task at a time.
- Keep iteration documents concise and action-oriented.
- Ask clarifying questions before implementation when requirements are ambiguous.
- Include a UI polish pass before marking any user-facing feature as complete.
