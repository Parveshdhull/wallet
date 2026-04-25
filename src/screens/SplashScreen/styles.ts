import { StyleSheet } from 'react-native'

export const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 48,
    paddingBottom: 28,
  },
  title: {
    marginTop: 12,
    fontSize: 45,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  bottomSection: {
    marginTop: 'auto',
    width: '100%',
    alignItems: 'center',
  },
  instructionText: {
    marginTop: 18,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 340,
  },
  continueButton: {
    marginTop: 14,
    minHeight: 52,
    width: '100%',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
})
