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

## Working Method
- Use iterative development and focus on one task at a time.
- Keep iteration documents concise and action-oriented.
- Ask clarifying questions before implementation when requirements are ambiguous.
