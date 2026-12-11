import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { NotificationBridge } from '@/components/notifications/NotificationBridge';
import { AppIconSync } from '@/components/theme/AppIconSync';
import { Palette } from '@/constants/theme';
import { bootCatalog } from '@/lib/catalogUpdate';
import { SubjectsProvider } from '@/store/subjects';

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: Palette.background },
};

export default function RootLayout() {
  // Loads the newest catalogue the phone has and, once a day, looks for a
  // newer one. Silent either way: the app works on what it already has.
  useEffect(() => {
    void bootCatalog();
  }, []);

  const [loaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SubjectsProvider>
        <NotificationBridge />
        <AppIconSync />
        <ThemeProvider value={navigationTheme}>
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', animationDuration: 260 }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="subject/new" />
            <Stack.Screen name="subject/[id]/index" />
            <Stack.Screen name="subject/[id]/edit" />
            <Stack.Screen name="semester/end" />
            <Stack.Screen name="semester/recap" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="light" />
        </ThemeProvider>
      </SubjectsProvider>
    </GestureHandlerRootView>
  );
}
