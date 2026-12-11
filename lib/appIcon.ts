import { Platform } from 'react-native';

import { themeOf, type ThemeId } from '@/constants/theme';

/**
 * Puts the launcher icon in the theme's colour. Android only, and loaded
 * lazily: builds without the native module (Expo Go) just keep their icon.
 */
export function syncAppIcon(themeId: ThemeId): void {
  if (Platform.OS !== 'android') return;
  try {
    const icons = require('expo-alternate-app-icons') as typeof import('expo-alternate-app-icons');
    const wanted = themeOf(themeId).appIcon;
    if (icons.getAppIconName() === wanted) return;
    void icons.setAlternateAppIcon(wanted).catch(() => {});
  } catch {}
}
