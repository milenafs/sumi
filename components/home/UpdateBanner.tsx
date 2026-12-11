import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, Radius, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { checkForUpdate, type Release } from '@/lib/appUpdate';

/**
 * Tells the student a newer build exists. Store updates are automatic for most
 * people, but not immediate — and someone who sideloaded the APK gets no
 * notice at all. Dismissing hides it until the app is opened again.
 */
export function UpdateBanner() {
  const [release, setRelease] = useState<Release | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    void checkForUpdate().then((result) => {
      if (result.status === 'available') setRelease(result.release);
    });
  }, []);

  if (!release || dismissed) return null;

  return (
    <View style={[styles.banner, { backgroundColor: withAlpha(theme.brand, 0.12) }]}>
      <IconSymbol name="arrow.down.circle" size={18} color={theme.brandDeep} />
      <Pressable
        accessibilityRole="button"
        style={styles.text}
        onPress={() => {
          void Linking.openURL(release.url);
        }}>
        <AppText weight="semibold" style={[styles.title, { color: theme.brandDeep }]}>
          {`Versão ${release.version} disponível`}
        </AppText>
        <AppText numberOfLines={2} style={styles.subtitle}>
          {release.notes ?? 'Toque para atualizar.'}
        </AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dispensar aviso"
        hitSlop={10}
        onPress={() => setDismissed(true)}>
        <AppText style={styles.dismiss}>Agora não</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    marginBottom: 16,
    borderRadius: Radius.cardLg,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: 12,
  },
  subtitle: {
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textMuted,
  },
  dismiss: {
    fontSize: 11,
    color: Palette.textMuted,
  },
});
