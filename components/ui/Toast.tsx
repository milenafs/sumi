import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, StatusPalette } from '@/constants/theme';

export type ToastMessage = { text: string; tone: 'success' | 'error' };

/** How long a toast stays up before it fades. */
const DURATION_MS = 2500;

/**
 * Holds the toast on screen and takes it down after a moment. Showing a new
 * one while another is up replaces it and restarts the clock.
 */
export function useToast() {
  const [toast, setToast] = useState<(ToastMessage & { key: number }) | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return {
    toast,
    show: (message: ToastMessage) => setToast({ ...message, key: Date.now() }),
  };
}

/**
 * A short message that slides up, says what happened and goes away by itself:
 * "Imagem salva", or what went wrong. Place it inside a positioned parent;
 * it ignores touches so it never blocks the buttons under it.
 */
export function Toast({
  toast,
  style,
}: {
  toast: (ToastMessage & { key: number }) | null;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View pointerEvents="none" style={[styles.anchor, style]}>
      {toast ? (
        <Animated.View
          key={toast.key}
          entering={FadeInDown.duration(220)}
          exiting={FadeOutDown.duration(180)}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          style={styles.toast}>
          <IconSymbol
            name={toast.tone === 'success' ? 'checkmark' : 'exclamationmark.bubble'}
            size={18}
            color={toast.tone === 'success' ? StatusPalette.green : Palette.danger}
          />
          <AppText weight="medium" style={styles.text}>
            {toast.text}
          </AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 340,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: '#1e1e1e',
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  text: {
    flexShrink: 1,
    fontSize: 13,
    color: Palette.onBrand,
  },
});
