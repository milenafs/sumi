import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AnimatedGhost } from '@/components/empty/AnimatedGhost';
import { AppText } from '@/components/ui/AppText';
import { Palette, Spacing, Type } from '@/constants/theme';

export type NoClassesTodayProps = {
  /** The empty day is today, rather than one the student tapped on. */
  isToday: boolean;
  /** "na segunda", "no sábado" — how the day reads in a sentence. */
  dayPhrase: string;
};

/** An agenda day with nothing in it: a sleeping ghost and a short title. */
export function NoClassesToday({ isToday, dayPhrase }: NoClassesTodayProps) {
  return (
    <Animated.View entering={FadeIn.duration(450)} style={styles.wrapper}>
      <AnimatedGhost mood="sleeping" />

      <View style={styles.text}>
        <AppText weight="semibold" style={styles.title}>
          {isToday ? 'Dia livre por aqui' : `Sem aulas ${dayPhrase}`}
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Fills what is left between the header and the tab bar and centres the
  // content in it.
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  text: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Type.titleMedium,
    color: Palette.text,
  },
});
