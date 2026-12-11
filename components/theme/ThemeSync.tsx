import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncAppIcon } from '@/lib/appIcon';
import { setSplashTheme } from '@/lib/splash';
import { useSubjects } from '@/store/subjects';

// Stays up until the saved colour is loaded, so the app never opens in the
// default one and then changes.
void SplashScreen.preventAutoHideAsync();

/**
 * Keeps what lives outside the screens in the theme's colour: the splash screen
 * and the launcher icon.
 */
export function ThemeSync() {
  const { ready, settings } = useSubjects();

  useEffect(() => {
    if (!ready) return;
    setSplashTheme(settings.theme);
    void SplashScreen.hideAsync();

    // The icon waits until the student leaves the app: some Android launchers
    // close an app whose icon changes while it is on screen, and nobody can
    // see the icon until then anyway.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') syncAppIcon(settings.theme);
    });
    return () => subscription.remove();
  }, [ready, settings.theme]);

  return null;
}
