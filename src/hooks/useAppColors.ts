import { useColorScheme } from 'react-native'
import { COLORS, type ColorScheme } from '../constants/colors'

export function useAppColors() {
  const colorScheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light'

  return {
    colorScheme,
    colors: COLORS[colorScheme],
  }
}
