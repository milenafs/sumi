// The app's entry: expo-router as before, plus the task Android runs to draw
// the home-screen widget while the app is closed.
import 'expo-router/entry';

import { registerWidget } from '@/widget';

registerWidget();
