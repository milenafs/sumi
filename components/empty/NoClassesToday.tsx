import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AnimatedGhost } from '@/components/empty/AnimatedGhost';
import { AppText } from '@/components/ui/AppText';
import { Palette, Spacing } from '@/constants/theme';

/** Home, on a day with no classes: a sleeping ghost. Nothing to do. */
export function NoClassesToday() {
  return (
    <Animated.View entering={FadeIn.duration(450)} style={styles.wrapper}>
      <AnimatedGhost mood="sleeping" />

      <View style={styles.text}>
        <AppText weight="semibold" style={styles.title}>
          Dia livre por aqui
        </AppText>
        <AppText style={styles.message}>
          Nenhuma das suas matérias tem aula hoje. Aproveite para descansar!
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Fills what is left under the header and centres the content in it, so the
  // ghost never crowds the top — the bottom padding offsets the tab bar.
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingBottom: 48,
    paddingHorizontal: Spacing.lg,
  },
  text: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: 18,
    color: Palette.text,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    color: Palette.textMuted,
  },
});
