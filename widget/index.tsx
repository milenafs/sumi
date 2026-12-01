import { Platform } from 'react-native';

import { loadData } from '@/lib/storage';
import type { AppData } from '@/lib/types';

/**
 * Glue between the app and the home-screen widget. Android only: the module
 * is loaded lazily so web and iOS never touch the native side.
 */
const widgets = () =>
  Platform.OS === 'android'
    ? (require('react-native-android-widget') as typeof import('react-native-android-widget'))
    : null;

/** Called once from the entry file: lets Android draw the widget while the app is closed. */
export function registerWidget(): void {
  const lib = widgets();
  if (!lib) return;
  const { FaultsWidget } = require('./FaultsWidget') as typeof import('./FaultsWidget');

  lib.registerWidgetTaskHandler(async ({ widgetAction, renderWidget }) => {
    if (widgetAction === 'WIDGET_DELETED' || widgetAction === 'WIDGET_CLICK') return;
    // Read straight from storage: the app may not be running.
    renderWidget(<FaultsWidget data={await loadData()} />);
  });
}

/** Redraws any widgets on the home screen after the student's data changes. */
export function refreshWidget(data: AppData): void {
  const lib = widgets();
  if (!lib) return;
  const { FaultsWidget, FAULTS_WIDGET } = require('./FaultsWidget') as typeof import('./FaultsWidget');

  // No widget on the home screen, or a build without the native side (Expo
  // Go): nothing to redraw, and nothing the student needs to hear about.
  try {
    void lib
      .requestWidgetUpdate({
        widgetName: FAULTS_WIDGET,
        renderWidget: () => <FaultsWidget data={data} />,
      })
      .catch(() => {});
  } catch {}
}
