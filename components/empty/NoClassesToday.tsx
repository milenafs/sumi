import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AnimatedGhost } from '@/components/empty/AnimatedGhost';
import { AppText } from '@/components/ui/AppText';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing, Type } from '@/constants/theme';

export type NoClassesTodayProps = {
  /** The empty day is today, rather than one the student tapped on. */
  isToday: boolean;
  /** "na segunda", "no sábado" — how the day reads in a sentence. */
  dayPhrase: string;
  /** The next class, so a day off still points at where the classes are. */
  next?: {
    text: string;
    /** Jump to that day, when it is one of the days on the strip. */
    goLabel?: string;
    onGo?: () => void;
  };
};

/** An agenda day with nothing in it: a sleeping ghost, and where to look next. */
export function NoClassesToday({ isToday, dayPhrase, next }: NoClassesTodayProps) {
  return (
    <Animated.View entering={FadeIn.duration(450)} style={styles.wrapper}>
      <AnimatedGhost mood="sleeping" />

      <View style={styles.text}>
        <AppText weight="semibold" style={styles.title}>
          {isToday ? 'Dia livre por aqui' : `Sem aulas ${dayPhrase}`}
        </AppText>
        <AppText style={styles.message}>
          {isToday
            ? 'Nenhuma das suas matérias tem aula hoje. Aproveite para descansar!'
            : 'Nenhuma das suas matérias tem aula nesse dia.'}
        </AppText>
      </View>

      {next ? (
        <View style={styles.next}>
          <AppText style={styles.nextText}>{next.text}</AppText>
          {next.onGo && next.goLabel ? (
            <TextButton label={next.goLabel} icon="chevron.right" onPress={next.onGo} />
          ) : null}
        </View>
      ) : null}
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
    ...Type.titleMedium,
    color: Palette.text,
  },
  message: {
    ...Type.bodyMedium,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  next: {
    alignItems: 'center',
    gap: 2,
  },
  nextText: {
    ...Type.bodySmall,
    textAlign: 'center',
    color: Palette.textMuted,
  },
});
