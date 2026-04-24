export const STRINGS = {
  en: {
    walletName: 'Luma Wallet',
  },
} as const

export const DEFAULT_LOCALE = 'en' as const

export type SupportedLocale = keyof typeof STRINGS

type DefaultLocaleStrings = (typeof STRINGS)[typeof DEFAULT_LOCALE]

export type StringKey = keyof DefaultLocaleStrings

export function getString(
  key: StringKey,
  locale: SupportedLocale = DEFAULT_LOCALE,
): string {
  return STRINGS[locale][key]
}
