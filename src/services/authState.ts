import * as SecureStore from 'expo-secure-store'

const AUTH_STATE_KEY = 'auth_state'
const LEGACY_BIOMETRIC_ENABLED_KEY = 'biometric_enabled'

export const STORED_AUTH_STATES = {
  biometricSetupRequired: 'biometric_setup_required',
  biometricUnlockRequired: 'biometric_unlock_required',
} as const

export type StoredAuthState =
  (typeof STORED_AUTH_STATES)[keyof typeof STORED_AUTH_STATES]

export async function getStoredAuthState(): Promise<StoredAuthState> {
  const storedValue = await SecureStore.getItemAsync(AUTH_STATE_KEY)
  if (storedValue === STORED_AUTH_STATES.biometricUnlockRequired) {
    return STORED_AUTH_STATES.biometricUnlockRequired
  }
  if (storedValue === STORED_AUTH_STATES.biometricSetupRequired) {
    return STORED_AUTH_STATES.biometricSetupRequired
  }

  const legacyBiometricFlag = await SecureStore.getItemAsync(LEGACY_BIOMETRIC_ENABLED_KEY)
  if (legacyBiometricFlag === 'true') {
    await setStoredAuthState(STORED_AUTH_STATES.biometricUnlockRequired)
    return STORED_AUTH_STATES.biometricUnlockRequired
  }

  return STORED_AUTH_STATES.biometricSetupRequired
}

export async function setStoredAuthState(state: StoredAuthState): Promise<void> {
  await SecureStore.setItemAsync(AUTH_STATE_KEY, state)
}
