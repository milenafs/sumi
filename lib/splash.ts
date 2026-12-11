import { requireOptionalNativeModule } from 'expo';

import { themeOf, type ThemeId } from '@/constants/theme';

/** modules/sumi-splash. Android only, and absent from Expo Go. */
const native = requireOptionalNativeModule<{ setTheme(name: string | null): void }>('SumiSplash');

/** Makes the next launches open on the theme's colour (Android 13 and newer). */
export function setSplashTheme(themeId: ThemeId): void {
  native?.setTheme(themeOf(themeId).appIcon);
}
