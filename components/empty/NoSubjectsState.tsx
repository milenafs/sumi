import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AnimatedGhost } from '@/components/empty/AnimatedGhost';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Palette, Spacing } from '@/constants/theme';

/** Home, before any subject exists: a curious ghost and the way forward. */
export function NoSubjectsState({ onAdd }: { onAdd: () => void }) {
  return (
    <Animated.View entering={FadeIn.duration(450)} style={styles.wrapper}>
      <AnimatedGhost mood="curious" />

      <View style={styles.text}>
        <AppText weight="semibold" style={styles.title}>
          Nenhuma matéria cadastrada
        </AppText>
        <AppText style={styles.message}>
          Cadastre suas matérias e o horário das aulas para começar a acompanhar as faltas.
        </AppText>
      </View>

      <Button label="Adicionar matéria" onPress={onAdd} style={styles.button} />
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
  button: {
    alignSelf: 'stretch',
    marginTop: Spacing.sm,
  },
});
