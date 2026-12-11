import { themeOf, type Theme } from '@/constants/theme';
import { useSubjects } from '@/store/subjects';

/**
 * The colours of the theme in use. They can change while the app runs, so they
 * go in the `style` prop, not in `StyleSheet.create`.
 */
export function useTheme(): Theme {
  return themeOf(useSubjects().settings.theme);
}
