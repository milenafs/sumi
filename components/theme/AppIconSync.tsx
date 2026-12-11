import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncAppIcon } from '@/lib/appIcon';
import { useSubjects } from '@/store/subjects';

/**
 * Swaps the launcher icon when the student leaves the app, not the moment they
 * pick a colour: some Android launchers close an app whose icon changes while
 * it is on screen, and nobody can see the icon until then anyway.
 */
export function AppIconSync() {
  const { ready, settings } = useSubjects();

  useEffect(() => {
    if (!ready) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') syncAppIcon(settings.theme);
    });
    return () => subscription.remove();
  }, [ready, settings.theme]);

  return null;
}
