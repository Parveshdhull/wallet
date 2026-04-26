# Process And AI Tools Used

This project was built as a security-first React Native wallet using Tether WDK, with a minimal-change approach guided by `.cursor/rules/project-core.mdc` and iterartions stored in `.cursor/iterations` folder

## How I approached the challenge

- Broke the work into small iterations and completed one feature slice at a time.
- Followed this order: splash and biometric wall, wallet create/import, wallet list and switching, wallet home balances/history, receive flow, send flow, QR scan, send validation, then real fee estimation and submit.
- Kept each iteration scoped and production-minded: explicit validation, safe error messaging, and no plaintext secret persistence.
- Ran a polish pass after feature completion to check UI consistency, readability, loading/error states, and minimal UX friction.

## Tools used

- **Cursor IDE Agent** for implementation, refactoring, and focused code audits.
- **Static verification via commands** (`npm run lint`, `npx tsc --noEmit`) plus runtime checks in Expo for flow validation.

## Result

The final app covers the requested wallet flows with an emphasis on best practices, UI clarity, and secure defaults, while keeping the implementation intentionally minimal and readable.

## Challenges faced

- USDT balance was always 0
  - Problem: Wrong or Outdated contract address on - [https://docs.wdk.tether.io/start-building/react-native-quickstart#step-4-configure-wdk-settings](https://docs.wdk.tether.io/start-building/react-native-quickstart#step-4-configure-wdk-settings)
  - Solution: Used latest from Etherscan -[https://sepolia.etherscan.io/token/0xd077a400968890eacc75cdc901f0356c943e4fdb](https://sepolia.etherscan.io/token/0xd077a400968890eacc75cdc901f0356c943e4fdb)
- Tried to use `unlock` from walletManager itself for biometric. Not sure If I did some wrong integration but it didn't always prompted biometric check.
- Tried to show Eth in Transcation history, but it didn't supported that
- Some nice to haves, if time allowed
  - Instead of hard coding indexer api key, pass using env or read from .age encrypted file
  - Introduce some test for guardrail functions for wallet inputs
  - Prompt biometric before submitting send flow
  - Also, thoroughly review the last few commits for tighter integration. It’s good that the foundation from the early commits was strong; with the help of @project-core.mdc, the AI prompt outputs are acceptable and working.

## WDK Feedback

- Good
  - Nice smooth intergation, worked well with AI Integration
  - Clean readable documentation
- Small Issues
  - Outdated things like usdt contract address on Sepolia and
  - [Wdk provider](https://docs.wdk.tether.io/start-building/react-native-quickstart#step-5-add-wdkappprovider) bundle needs to imports differently
    - Suggested `import { wdkConfigs } from '../config/wdk'` and `wdkConfigs={wdkConfigs}`
    - Worked `const bundle = require('../.wdk-bundle/wdk-worklet.bundle.js') as string` and `wdkConfigs={wdkConfigs}`
